param(
  # Optional overrides; if not supplied, values are read from sonar-project.properties
  [string]$SonarToken = $env:SONAR_TOKEN,
  [string]$SonarHost  = $env:SONAR_HOST
)

# Strict mode AFTER param
Set-StrictMode -Version Latest

# ─────────────────────────────────────────────────────────────────────────────
# Resolve repo root
# ─────────────────────────────────────────────────────────────────────────────
$RepoRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
Write-Host "Repo root: $RepoRoot" -ForegroundColor DarkGray

# ─────────────────────────────────────────────────────────────────────────────
# Utilities
# ─────────────────────────────────────────────────────────────────────────────
function Parse-PropertiesFile {
  param([string]$Path)
  $h = @{}
  if (-not (Test-Path -LiteralPath $Path)) { return $h }
  try { $lines = Get-Content -LiteralPath $Path -ErrorAction Stop } catch { return $h }
  foreach ($l in $lines) {
    $trim = $l.Trim()
    if ($trim -eq '' -or $trim.StartsWith('#') -or $trim.StartsWith('!')) { continue }
    $parts = $trim -split '=', 2
    if ($parts.Count -lt 2) { continue }
    $k = $parts[0].Trim()
    $v = $parts[1].Trim()
    if (-not $h.ContainsKey($k)) { $h[$k] = $v }
  }
  return $h
}

# Run external command; print output; return only exit code
function Run-Command {
  param(
    [Parameter(Mandatory)][string]$Command,
    [string]$Description = '',
    [string]$WorkingDirectory = $null,
    [bool]$ContinueOnError = $false
  )
  if ($Description) { Write-Host "`n$Description" -ForegroundColor Yellow }
  Write-Host "Executing: $Command" -ForegroundColor Cyan
  try {
    if ($WorkingDirectory) { Push-Location -LiteralPath $WorkingDirectory }
    $output = & cmd /c $Command 2>&1
    if ($output) { $output | ForEach-Object { Write-Host $_ } }
    $code = [int]$LASTEXITCODE
    if ($WorkingDirectory) { Pop-Location }
    if ($code -ne 0) {
      Write-Host "Warning: exit code $code" -ForegroundColor Yellow
      if (-not $ContinueOnError) { return $code }
    } else {
      Write-Host "Command completed successfully" -ForegroundColor Green
    }
    return $code
  } catch {
    if ($WorkingDirectory) { Pop-Location }
    Write-Host "Error executing command: $($_.Exception.Message)" -ForegroundColor Red
    return 1
  }
}

function Split-CSV { 
  param([string]$Csv) 
  if (-not $Csv) { return @() } 
  return @($Csv -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' }) 
}

function Extract-ModulesFromSources { 
  param([string[]]$SourceEntries) 
  $modules = @() 
  foreach ($e in $SourceEntries) { 
    $idx = $e.IndexOf('/') 
    $m = if ($idx -ge 0) { $e.Substring(0,$idx) } else { $e } 
    if ($m -and ($modules -notcontains $m)) { $modules += $m } 
  } 
  return $modules 
}

function Select-FromMenu {
  param([string]$Prompt, [string[]]$AllEntries)
  Write-Host "`n$Prompt" -ForegroundColor Yellow
  for ($i=0; $i -lt $AllEntries.Count; $i++) {
    Write-Host ("{0}. {1}" -f ($i+1), $AllEntries[$i])
  }
  Write-Host '0. All' -ForegroundColor Cyan
  Write-Host '(Enter = All; choose multiple by comma, e.g., 1,3,5)' -ForegroundColor DarkGray
  while ($true) {
    $inputRaw = Read-Host 'Your choice'
    if ([string]::IsNullOrWhiteSpace($inputRaw)) { return $AllEntries }
    $choices = @($inputRaw -split '\s*,\s*' | Where-Object { $_ -ne '' })
    if ($choices.Count -eq 1 -and $choices[0] -eq '0') { return $AllEntries }
    $valid = $true; $indices = @()
    foreach ($c in $choices) {
      $tmp = 0
      if (-not [int]::TryParse($c, [ref]$tmp)) { $valid = $false; break }
      if ($tmp -lt 1 -or $tmp -gt $AllEntries.Count) { $valid = $false; break }
      $indices += ($tmp - 1)
    }
    if (-not $valid) {
      Write-Host 'Invalid selection. Please enter numbers from the list (or 0 for All).' -ForegroundColor Red
      continue
    }
    return $AllEntries[$indices]
  }
}

function Filter-EntriesForServices { 
  param([string[]]$Entries, [string[]]$Services) 
  $out=@() 
  foreach ($svc in $Services) { 
    foreach ($e in $Entries) { 
      if ($e -like "$svc/*" -or $e -eq $svc) { 
        if ($out -notcontains $e) { $out += $e } 
      } 
    } 
  } 
  return $out 
}

function Filter-ExistingPaths {
  param([string[]]$Entries, [ValidateSet('Dir','File')][string]$Kind='Dir', [string]$Label='')
  $ok=@(); $missing=@()
  foreach ($e in $Entries) {
    $full = Join-Path $RepoRoot $e
    if ($Kind -eq 'File') {
      if (Test-Path -LiteralPath $full -PathType Leaf) { $ok += $e } else { $missing += $e }
    } else {
      if (Test-Path -LiteralPath $full -PathType Container) { $ok += $e } else { $missing += $e }
    }
  }
  if ($missing.Count -gt 0 -and $Label) {
    Write-Host ("Skipping non-existent {0} entries: {1}" -f $Label, ($missing -join ', ')) -ForegroundColor DarkYellow
  }
  return $ok
}

function Get-RunMode {
  Write-Host "`nChoose run mode:" -ForegroundColor Yellow
  Write-Host '1. Generate coverage for selected modules + Sonar' -ForegroundColor White
  Write-Host '2. Sonar only (skip coverage)' -ForegroundColor White
  Write-Host '(Enter = 1)' -ForegroundColor DarkGray
  while ($true) {
    $choice = Read-Host 'Your choice'
    if ([string]::IsNullOrWhiteSpace($choice)) { return 'CoverageAndSonar' }
    $tmp = 0
    if (-not [int]::TryParse($choice, [ref]$tmp)) { Write-Host 'Invalid input. Enter 1 or 2.' -ForegroundColor Red; continue }
    if     ($tmp -eq 1) { return 'CoverageAndSonar' }
    elseif ($tmp -eq 2) { return 'SonarOnly' }
    else { Write-Host 'Invalid selection. Enter 1 or 2.' -ForegroundColor Red }
  }
}

# ─────────────────────────────────────────────────────────────────────────────
# Build tool detection + root wrapper fallback
# ─────────────────────────────────────────────────────────────────────────────
function Detect-BuildTool {
  param([string]$ModulePath)

  $gwBat  = Join-Path $ModulePath 'gradlew.bat'
  $gw     = Join-Path $ModulePath 'gradlew'
  $pom    = Join-Path $ModulePath 'pom.xml'
  $bgrad  = Join-Path $ModulePath 'build.gradle'
  $bgradk = Join-Path $ModulePath 'build.gradle.kts'

  if (Test-Path -LiteralPath $gwBat -PathType Leaf) { return 'GradleWrapperWin' }
  if (Test-Path -LiteralPath $gw    -PathType Leaf) { return 'GradleWrapperNix' }

  if (Test-Path -LiteralPath $pom -PathType Leaf) {
    $mvnwBat = Join-Path $ModulePath 'mvnw.cmd'
    $mvnw    = Join-Path $ModulePath 'mvnw'
    if (Test-Path -LiteralPath $mvnwBat -PathType Leaf) { return 'MavenWrapperWin' }
    if (Test-Path -LiteralPath $mvnw    -PathType Leaf) { return 'MavenWrapperNix' }
  }

  if ( (Test-Path -LiteralPath $bgrad  -PathType Leaf) -or
       (Test-Path -LiteralPath $bgradk -PathType Leaf) ) { return 'GradleSystem' }

  if (Test-Path -LiteralPath $pom -PathType Leaf) { return 'MavenSystem' }

  return 'None'
}

function Detect-RootWrappers {
  param([string]$RepoRoot)

  $result = @{
    GradleWrapperWin = $null
    GradleWrapperNix = $null
    MavenWrapperWin  = $null
    MavenWrapperNix  = $null
  }

  $path = Join-Path $RepoRoot 'gradlew.bat'
  if (Test-Path -LiteralPath $path -PathType Leaf) { $result.GradleWrapperWin = $path }

  $path = Join-Path $RepoRoot 'gradlew'
  if (Test-Path -LiteralPath $path -PathType Leaf) { $result.GradleWrapperNix = $path }

  $path = Join-Path $RepoRoot 'mvnw.cmd'
  if (Test-Path -LiteralPath $path -PathType Leaf) { $result.MavenWrapperWin = $path }

  $path = Join-Path $RepoRoot 'mvnw'
  if (Test-Path -LiteralPath $path -PathType Leaf) { $result.MavenWrapperNix = $path }

  return $result
}
$rootWrappers = Detect-RootWrappers -RepoRoot $RepoRoot

function Build-Module {
  param([string]$ModuleName, [string]$ModulePath, [string]$Tool)
  switch ($Tool) {
    'GradleWrapperWin' { return (Run-Command -Command "`"$ModulePath\gradlew.bat`" clean build -x test" -Description "Gradle wrapper build (no tests) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true) }
    'GradleWrapperNix' { return (Run-Command -Command "`"$ModulePath/gradlew`"     clean build -x test" -Description "Gradle wrapper build (no tests) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true) }

    'GradleSystem' {
      if ($rootWrappers.GradleWrapperWin) {
        return (Run-Command -Command "`"$($rootWrappers.GradleWrapperWin)`" -p `"$ModulePath`" clean build -x test" -Description "Root Gradle wrapper build (no tests) for $ModuleName" -WorkingDirectory $RepoRoot -ContinueOnError:$true)
      } elseif ($rootWrappers.GradleWrapperNix) {
        return (Run-Command -Command "`"$($rootWrappers.GradleWrapperNix)`" -p `"$ModulePath`" clean build -x test" -Description "Root Gradle wrapper build (no tests) for $ModuleName" -WorkingDirectory $RepoRoot -ContinueOnError:$true)
      } else {
        return (Run-Command -Command "gradle clean build -x test" -Description "Gradle system build (no tests) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true)
      }
    }

    'MavenWrapperWin'  { return (Run-Command -Command "`"$ModulePath\mvnw.cmd`" -DskipTests=true clean package" -Description "Maven wrapper build (skip tests) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true) }
    'MavenWrapperNix'  { return (Run-Command -Command "`"$ModulePath/mvnw`"     -DskipTests=true clean package" -Description "Maven wrapper build (skip tests) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true) }
    'MavenSystem'      { return (Run-Command -Command "mvn -DskipTests=true clean package" -Description "Maven system build (skip tests) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true) }

    default { Write-Host "No build tool found for $ModuleName — cannot build." -ForegroundColor Red; return 1 }
  }
}

function Coverage-Module {
  param([string]$ModuleName, [string]$ModulePath, [string]$Tool)
  switch ($Tool) {
    # Gradle: test --continue, then jacocoTestReport --continue (separate invocations)
    'GradleWrapperWin' {
      $e1 = Run-Command -Command "`"$ModulePath\gradlew.bat`" test --continue" -Description "Gradle tests (continue) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
      $e2 = Run-Command -Command "`"$ModulePath\gradlew.bat`" jacocoTestReport --continue" -Description "Gradle JaCoCo report for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
      return $e2
    }
    'GradleWrapperNix' {
      $e1 = Run-Command -Command "`"$ModulePath/gradlew`" test --continue" -Description "Gradle tests (continue) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
      $e2 = Run-Command -Command "`"$ModulePath/gradlew`" jacocoTestReport --continue" -Description "Gradle JaCoCo report for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
      return $e2
    }
    'GradleSystem' {
      if ($rootWrappers.GradleWrapperWin) {
        $e1 = Run-Command -Command "`"$($rootWrappers.GradleWrapperWin)`" -p `"$ModulePath`" test --continue" -Description "Root Gradle tests (continue) for $ModuleName" -WorkingDirectory $RepoRoot -ContinueOnError:$true
        $e2 = Run-Command -Command "`"$($rootWrappers.GradleWrapperWin)`" -p `"$ModulePath`" jacocoTestReport --continue" -Description "Root Gradle JaCoCo report for $ModuleName" -WorkingDirectory $RepoRoot -ContinueOnError:$true
        return $e2
      } elseif ($rootWrappers.GradleWrapperNix) {
        $e1 = Run-Command -Command "`"$($rootWrappers.GradleWrapperNix)`" -p `"$ModulePath`" test --continue" -Description "Root Gradle tests (continue) for $ModuleName" -WorkingDirectory $RepoRoot -ContinueOnError:$true
        $e2 = Run-Command -Command "`"$($rootWrappers.GradleWrapperNix)`" -p `"$ModulePath`" jacocoTestReport --continue" -Description "Root Gradle JaCoCo report for $ModuleName" -WorkingDirectory $RepoRoot -ContinueOnError:$true
        return $e2
      } else {
        $e1 = Run-Command -Command "gradle test --continue" -Description "Gradle tests (continue) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
        $e2 = Run-Command -Command "gradle jacocoTestReport --continue" -Description "Gradle JaCoCo report for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
        return $e2
      }
    }

    # Maven: ignore test failures; still produce JaCoCo XML
    'MavenWrapperWin' {
      $e = Run-Command -Command "`"$ModulePath\mvnw.cmd`" -DtestFailureIgnore=true -DskipTests=false test jacoco:report" -Description "Maven coverage (ignore failures) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
      return $e
    }
    'MavenWrapperNix' {
      $e = Run-Command -Command "`"$ModulePath/mvnw`" -DtestFailureIgnore=true -DskipTests=false test jacoco:report" -Description "Maven coverage (ignore failures) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
      return $e
    }
    'MavenSystem' {
      $e = Run-Command -Command "mvn -DtestFailureIgnore=true -DskipTests=false test jacoco:report" -Description "Maven coverage (ignore failures) for $ModuleName" -WorkingDirectory $ModulePath -ContinueOnError:$true
      return $e
    }

    default { Write-Host "No build tool found for $ModuleName — skipping coverage." -ForegroundColor Yellow; return 1 }
  }
}

function Ask-Rebuild-Modules {
  param([string[]]$SelectedModules)
  Write-Host "`nRebuild options for selected modules:" -ForegroundColor Yellow
  Write-Host '1. Rebuild ALL selected modules (recommended if CI/tooling changed)' -ForegroundColor White
  Write-Host '2. Choose specific modules to rebuild' -ForegroundColor White
  Write-Host '3. Do NOT rebuild (only build missing ones automatically)' -ForegroundColor White
  Write-Host '(Enter = 1)' -ForegroundColor DarkGray
  while ($true) {
    $choice = Read-Host 'Your choice'
    if ([string]::IsNullOrWhiteSpace($choice)) { return @{ Mode='All';  Modules=$SelectedModules } }
    switch ($choice) {
      '1' { return @{ Mode='All';  Modules=$SelectedModules } }
      '2' { $mods = Select-FromMenu -Prompt 'Select modules to rebuild:' -AllEntries $SelectedModules; return @{ Mode='Some'; Modules=$mods } }
      '3' { return @{ Mode='None'; Modules=@() } }
      default { Write-Host 'Invalid selection. Enter 1, 2, or 3.' -ForegroundColor Red }
    }
  }
}

# ─────────────────────────────────────────────────────────────────────────────
# Load root sonar-project.properties
# ─────────────────────────────────────────────────────────────────────────────
$propsPath = Join-Path $RepoRoot 'sonar-project.properties'
$props = Parse-PropertiesFile -Path $propsPath

# Auth and identity
$SQHostUrl     = if ($SonarHost) { $SonarHost } elseif ($props.ContainsKey('sonar.host.url')) { $props['sonar.host.url'] } else { '' }
$SQToken       = if ($SonarToken) { $SonarToken } elseif ($props.ContainsKey('sonar.token')) { $props['sonar.token'] } else { '' }
$SQProjectKey  = if ($props.ContainsKey('sonar.projectKey')) { $props['sonar.projectKey'] } else { '' }
$SQProjectName = if ($props.ContainsKey('sonar.projectName')) { $props['sonar.projectName'] } else { '' }

# Guard
if ([string]::IsNullOrWhiteSpace($SQHostUrl) -or [string]::IsNullOrWhiteSpace($SQToken)) {
  Write-Host "`nSonar auth not configured. Please set -SonarHost and -SonarToken or ensure sonar.host.url/sonar.token exist in $propsPath." -ForegroundColor Red
  exit 1
}
if ([string]::IsNullOrWhiteSpace($SQProjectKey)) {
  Write-Host "`nMissing sonar.projectKey in $propsPath. Add sonar.projectKey=YOUR_KEY" -ForegroundColor Red
  exit 1
}

# Aggregated lists from properties
$rootSources = Split-CSV -Csv ($props['sonar.sources'])
$rootBins    = Split-CSV -Csv ($props['sonar.java.binaries'])
$rootJUnit   = Split-CSV -Csv ($props['sonar.junit.reportPaths'])
$rootJacoco  = Split-CSV -Csv ($props['sonar.coverage.jacoco.xmlReportPaths'])

# Get modules from sources
$allModules = Extract-ModulesFromSources -SourceEntries $rootSources

# Optional: settings-and-configuration module detection
$settingsModule = 'settings-and-configuration'
$settingsPath = Join-Path $RepoRoot $settingsModule
if ((Test-Path -LiteralPath $settingsPath -PathType Container) -and ($allModules -notcontains $settingsModule)) {
  $allModules += $settingsModule
  Write-Host "Detected additional module: $settingsModule" -ForegroundColor Cyan
  Write-Host "Note: To include it in Sonar analysis, add it to sonar.sources / sonar.java.binaries / sonar.junit.reportPaths / sonar.coverage.jacoco.xmlReportPaths in $propsPath." -ForegroundColor DarkYellow
}

Write-Host "Starting backend Sonar..." -ForegroundColor Green

# ─────────────────────────────────────────────────────────────────────────────
# Run Mode
# ─────────────────────────────────────────────────────────────────────────────
$runMode = Get-RunMode

# ─────────────────────────────────────────────────────────────────────────────
# Coverage (if selected) + rebuild menu + root-wrapper fallback
# ─────────────────────────────────────────────────────────────────────────────
$builtModules   = @()
$coveredModules = @()
$skippedModules = @()

if ($runMode -eq 'CoverageAndSonar') {
  $coverageModules = Select-FromMenu -Prompt 'Select modules to generate coverage for:' -AllEntries $allModules

  # Ask whether to rebuild
  $rebuildPlan = Ask-Rebuild-Modules -SelectedModules $coverageModules
  $rebuildSet  = @($rebuildPlan.Modules)

  Write-Host "`nGenerating coverage for: $($coverageModules -join ', ')" -ForegroundColor Yellow

  foreach ($m in $coverageModules) {
    $modulePath = Join-Path $RepoRoot $m
    if (-not (Test-Path -LiteralPath $modulePath -PathType Container)) {
      Write-Host "Skipped (not found): $modulePath" -ForegroundColor Yellow
      $skippedModules += $m
      continue
    }

    $tool = Detect-BuildTool -ModulePath $modulePath

    # Rebuild if chosen explicitly OR if wrapper not present (auto-build fallback using root/system tools)
    $shouldRebuild  = ($rebuildPlan.Mode -eq 'All') -or (($rebuildPlan.Mode -eq 'Some') -and ($rebuildSet -contains $m))
    $needsAutoBuild = ($tool -eq 'GradleSystem' -or $tool -eq 'MavenSystem')

    if ($shouldRebuild -or $needsAutoBuild) {
      $buildExit = Build-Module -ModuleName $m -ModulePath $modulePath -Tool $tool
      if ($buildExit -ne 0) {
        Write-Host "Build FAILED for $m — will still attempt coverage." -ForegroundColor DarkYellow
      } else {
        $builtModules += $m
      }
    }

    # Coverage step (always try; configured to continue despite test failures)
    $covExit = Coverage-Module -ModuleName $m -ModulePath $modulePath -Tool $tool
    if ($covExit -eq 0) { 
      $coveredModules += $m 
    } else { 
      $skippedModules += $m 
    }
  }

  # Summary
  Write-Host "`n──────────────── Coverage Summary ────────────────" -ForegroundColor Yellow
  Write-Host ("Built modules:   {0}"   -f ($(if ($builtModules.Count)   { $builtModules   -join ', ' } else { 'None' }))) -ForegroundColor White
  Write-Host ("Covered modules: {0}"   -f ($(if ($coveredModules.Count) { $coveredModules -join ', ' } else { 'None' }))) -ForegroundColor White
  if ($skippedModules.Count -gt 0) {
    Write-Host ("Skipped modules: {0}" -f ($skippedModules -join ', ')) -ForegroundColor DarkYellow
  }
}

# ─────────────────────────────────────────────────────────────────────────────
# Sonar analysis (repo root; analyze ALL modules)
# Filter lists to only entries that **exist** to avoid scanner failure
# ─────────────────────────────────────────────────────────────────────────────
$analysisModules = $allModules

# Filter by module first (logical subset)
$selSources = Filter-EntriesForServices -Entries $rootSources -Services $analysisModules
$selBins    = Filter-EntriesForServices -Entries $rootBins    -Services $analysisModules
$selJUnit   = Filter-EntriesForServices -Entries $rootJUnit   -Services $analysisModules
$selJacoco  = Filter-EntriesForServices -Entries $rootJacoco  -Services $analysisModules

# Filter to **existing** paths to prevent scanner errors
$okSources = Filter-ExistingPaths -Entries $selSources -Kind 'Dir'  -Label 'sources'
$okBins    = Filter-ExistingPaths -Entries $selBins    -Kind 'Dir'  -Label 'java binaries'
$okJUnit   = Filter-ExistingPaths -Entries $selJUnit   -Kind 'Dir'  -Label 'junit report dirs'
$okJacoco  = Filter-ExistingPaths -Entries $selJacoco  -Kind 'File' -Label 'jacoco xml files'

# Build scanner command
$cliProps = @()
$cliProps += ('-Dsonar.host.url="'   + $SQHostUrl    + '"')
$cliProps += ('-Dsonar.token="'      + $SQToken      + '"')
$cliProps += ('-Dsonar.projectKey="' + $SQProjectKey + '"')
if (-not [string]::IsNullOrWhiteSpace($SQProjectName)) { $cliProps += ('-Dsonar.projectName="' + $SQProjectName + '"') }

# Override lists ONLY with existing paths
if ($okSources.Count -gt 0) { $cliProps += ("-Dsonar.sources=" + ($okSources -join ',')) }
if ($okBins.Count    -gt 0) { $cliProps += ("-Dsonar.java.binaries=" + ($okBins -join ',')) }
if ($okJUnit.Count   -gt 0) { $cliProps += ("-Dsonar.junit.reportPaths=" + ($okJUnit -join ',')) }
if ($okJacoco.Count  -gt 0) { $cliProps += ("-Dsonar.coverage.jacoco.xmlReportPaths=" + ($okJacoco -join ',')) }

$cmd = "npx sonar-scanner " + ($cliProps -join ' ')
if ($runMode -eq 'SonarOnly') {
  $desc = 'Running SonarQube scanner (Sonar only, repo root)'
} else {
  $desc = 'Running SonarQube scanner (Coverage+Sonar, repo root)'
}
Write-Host "`n$desc" -ForegroundColor Yellow
$exit = Run-Command -Command $cmd -Description $desc -WorkingDirectory $RepoRoot
if ($exit -ne 0) { exit $exit } else { Write-Host "`nSonar analysis completed." -ForegroundColor Green; exit 0 }
``