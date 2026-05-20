param(
    [ValidateSet("Apps", "Files", "Modified")]
    [string]$Mode = "Apps",

    [string]$Apps = "",

    [string]$Files = "",

    [string]$SonarProperties = "sonar-project.properties"
)

# PowerShell script to run selected Jest tests and/or SonarQube analysis
# Compatible with Windows PowerShell 5.x
# Run from repository root where app folders and fix-lcov-paths.js are located

# ---------------------------
# Resolve repo root
# ---------------------------
$RepoRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }

# ---------------------------
# Config: module directories relative to repo root
# ---------------------------
$Modules = @(
    'admin-app',
    'home-app',
    'common-app',
    'budgeting-app',
    'dataManagement-app',
    'entitySetup-app',
    'userManagement-app',
    'settingsAndConfig-app',
    'login-app',
    'master-app'
)

Write-Host "Starting test execution and SonarQube analysis..." -ForegroundColor Green
Write-Host "Repo root: $RepoRoot" -ForegroundColor DarkGray
Write-Host "Sonar properties file: $SonarProperties" -ForegroundColor DarkGray

# ---------------------------
# Utility: robust command runner
# ---------------------------
function Run-Command {
    param(
        [Parameter(Mandatory)]
        [string]$Command,

        [string]$Description,

        [string]$WorkingDirectory = $null,

        [bool]$ContinueOnError = $false
    )

    Write-Host "`n$Description" -ForegroundColor Yellow
    Write-Host "Executing: $Command" -ForegroundColor Cyan

    try {
        if ($WorkingDirectory) {
            Push-Location -LiteralPath $WorkingDirectory
        }

        & cmd /c $Command
        $exitCode = $LASTEXITCODE

        if ($WorkingDirectory) {
            Pop-Location
        }

        if ($exitCode -ne 0) {
            if ($ContinueOnError) {
                Write-Host "Warning: Command failed with exit code $exitCode but continuing..." -ForegroundColor Yellow
            } else {
                Write-Host "Error: Command failed with exit code $exitCode" -ForegroundColor Red
                exit $exitCode
            }
        } else {
            Write-Host "Command completed successfully" -ForegroundColor Green
        }
    }
    catch {
        if ($WorkingDirectory) {
            Pop-Location
        }

        if ($ContinueOnError) {
            Write-Host "Warning: Error executing command: $($_.Exception.Message) but continuing..." -ForegroundColor Yellow
        } else {
            Write-Host "Error executing command: $($_.Exception.Message)" -ForegroundColor Red
            exit 1
        }
    }
}

# ---------------------------
# Top-level run mode selection
# ---------------------------
function Get-RunMode {
    Write-Host "`nChoose run mode:" -ForegroundColor Yellow
    Write-Host "1. Run Jest selected modules + Sonar" -ForegroundColor White
    Write-Host "2. Run Sonar only skip Jest" -ForegroundColor White
    Write-Host "(Enter = 1)" -ForegroundColor DarkGray

    while ($true) {
        $choice = Read-Host "Your choice"

        if ([string]::IsNullOrWhiteSpace($choice)) {
            return "JestAndSonar"
        }

        $tmp = 0

        if (-not [int]::TryParse($choice, [ref]$tmp)) {
            Write-Host "Invalid input. Enter 1 or 2." -ForegroundColor Red
            continue
        }

        switch ($tmp) {
            1 { return "JestAndSonar" }
            2 { return "SonarOnly" }
            default {
                Write-Host "Invalid selection. Enter 1 or 2." -ForegroundColor Red
            }
        }
    }
}

# ---------------------------
# Interactive module selection
# ---------------------------
function Get-SelectedModules {
    param(
        [string[]]$AllModules
    )

    Write-Host "`nSelect modules to run Jest/Sonar for:" -ForegroundColor Yellow

    for ($i = 0; $i -lt $AllModules.Count; $i++) {
        "{0}. {1}" -f ($i + 1), $AllModules[$i] | Write-Host
    }

    Write-Host "0. All" -ForegroundColor Cyan
    Write-Host "(Enter = All; choose multiple by comma, e.g., 1,3,5)" -ForegroundColor DarkGray

    while ($true) {
        $inputRaw = Read-Host "Your choice"

        if ([string]::IsNullOrWhiteSpace($inputRaw)) {
            return $AllModules
        }

        $choices = $inputRaw -split '\s*,\s*' | Where-Object { $_ -ne '' }

        if ($choices.Count -eq 1 -and $choices[0] -eq '0') {
            return $AllModules
        }

        $valid = $true
        $indices = @()

        foreach ($c in $choices) {
            $tmp = 0

            if (-not [int]::TryParse($c, [ref]$tmp)) {
                $valid = $false
                break
            }

            $n = $tmp

            if ($n -lt 1 -or $n -gt $AllModules.Count) {
                $valid = $false
                break
            }

            $indices += ($n - 1)
        }

        if (-not $valid) {
            Write-Host "Invalid selection. Please enter numbers from the list or 0 for All." -ForegroundColor Red
            continue
        }

        return $AllModules[$indices]
    }
}

# ---------------------------
# Resolve selected apps/files for Sonar
# ---------------------------
function Resolve-SonarScope {
    Write-Host "`n=== RESOLVING SCOPE FOR SONAR ANALYSIS ===" -ForegroundColor Cyan

    $selectedApps = @()
    $includedFiles = @()

    # Supported files for issue scanning
    # JS/TS -> issues + coverage
    # CSS/SCSS/SASS -> issues only
    $supportedFileRegex = "^[^/]+/src/.+\.(ts|tsx|js|jsx|css|scss|sass)$"

    switch ($Mode) {
        "Apps" {
            if ($Apps) {
                $selectedApps = $Apps.Split(",") |
                    ForEach-Object { $_.Trim() } |
                    Where-Object { $_ }
            } else {
                $selectedApps = Get-SelectedModules -AllModules $Modules
            }
        }

        "Files" {
            if (-not $Files) {
                throw "Mode=Files requires -Files parameter."
            }

            $includedFiles = $Files.Split(",") |
                ForEach-Object { $_.Trim().Replace("\", "/") } |
                Where-Object { $_ }

            $includedFiles = @($includedFiles | Where-Object {
                $_ -match $supportedFileRegex
            })

            if ($includedFiles.Count -eq 0) {
                throw "No valid source files found. Files must be under app/src and end with .ts, .tsx, .js, .jsx, .css, .scss, or .sass."
            }

            foreach ($file in $includedFiles) {
                foreach ($module in $Modules) {
                    if ($file -like "$module/src/*") {
                        $selectedApps += $module
                    }
                }
            }

            $selectedApps = @($selectedApps | Sort-Object -Unique)
        }

        "Modified" {
            Write-Host "Detecting committed, staged, unstaged and untracked frontend source changes..." -ForegroundColor Yellow

            $committedFiles = git diff --name-only origin/develop...HEAD
            $stagedFiles = git diff --cached --name-only
            $unstagedFiles = git diff --name-only
            $untrackedFiles = git ls-files --others --exclude-standard

            $includedFiles = @(
                $committedFiles
                $stagedFiles
                $unstagedFiles
                $untrackedFiles
            ) |
                ForEach-Object { $_.Trim().Replace("\", "/") } |
                Where-Object { $_ } |
                Where-Object {
                    $_ -match $supportedFileRegex
                } |
                Sort-Object -Unique

            $includedFiles = @($includedFiles)

            if ($includedFiles.Count -eq 0) {
                throw "No modified frontend source files found. Checked .ts, .tsx, .js, .jsx, .css, .scss and .sass files."
            }

            foreach ($file in $includedFiles) {
                foreach ($module in $Modules) {
                    if ($file -like "$module/src/*") {
                        $selectedApps += $module
                    }
                }
            }

            $selectedApps = @($selectedApps | Sort-Object -Unique)
        }
    }

    foreach ($app in $selectedApps) {
        if ($Modules -notcontains $app) {
            throw "Invalid app '$app'. Allowed apps: $($Modules -join ', ')"
        }
    }

    if ($selectedApps.Count -eq 0) {
        throw "No valid apps selected for Sonar analysis."
    }

    Write-Host "Selected Apps: $($selectedApps -join ',')" -ForegroundColor Green

    if ($includedFiles.Count -gt 0) {
        Write-Host "Included Files:" -ForegroundColor Green
        $includedFiles | ForEach-Object { Write-Host " - $_" }
    }

    return [PSCustomObject]@{
        SelectedApps = $selectedApps
        IncludedFiles = $includedFiles
    }
}

# ---------------------------
# Parallel Jest execution
# ---------------------------
function Invoke-JestParallel {
    param(
        [string[]]$SelectedModules,

        [string]$RootPath,

        [bool]$ContinueOnError = $true
    )

    Write-Host "`nStarting Jest coverage in parallel for selected modules..." -ForegroundColor Yellow

    $jobs = @()

    foreach ($module in $SelectedModules) {
        $moduleFullPath = Join-Path -Path $RootPath -ChildPath $module

        if (-not (Test-Path -LiteralPath $moduleFullPath -PathType Container)) {
            Write-Host "Warning: Module directory not found: $moduleFullPath. Skipping." -ForegroundColor Yellow
            continue
        }

        $jobs += Start-Job -Name "jest_$module" -ScriptBlock {
            param($modulePath)

            try {
                Push-Location -LiteralPath $modulePath

                $cmd = 'npm test -- --coverage'
                Write-Host "[$modulePath] Executing: $cmd" -ForegroundColor Cyan

                & cmd /c $cmd
                $code = $LASTEXITCODE

                Pop-Location

                [PSCustomObject]@{
                    Module = $modulePath
                    ExitCode = $code
                }
            }
            catch {
                try { Pop-Location } catch {}

                [PSCustomObject]@{
                    Module = $modulePath
                    ExitCode = 1
                }
            }
        } -ArgumentList $moduleFullPath
    }

    if (-not $jobs -or $jobs.Count -eq 0) {
        Write-Host "No Jest jobs started. Check selected modules and paths." -ForegroundColor Yellow
        return @()
    }

    $total = $jobs.Count
    $lastHeartbeat = Get-Date
    $jobNameMap = @{}

    foreach ($job in $jobs) {
        $jobNameMap[$job.Id] = $job.Name
    }

    while ($true) {
        $jobs = Get-Job | Where-Object { $_.Name -like 'jest_*' }

        $running = @($jobs | Where-Object { $_.State -eq 'Running' })
        $finished = @($jobs | Where-Object { $_.State -match 'Completed|Failed|Stopped' })

        $completed = $finished.Count
        $percent = [math]::Round((($completed / $total) * 100), 0)
        $status = "$completed / $total completed; $($running.Count) running"

        Write-Progress -Activity "Running Jest coverage" -Status $status -PercentComplete $percent

        foreach ($job in $jobs) {
            $lines = Receive-Job -Job $job -Keep 2>$null

            if ($lines) {
                $tag = $jobNameMap[$job.Id]

                foreach ($line in $lines) {
                    Write-Host "[$tag] $line"
                }
            }
        }

        if ((Get-Date) - $lastHeartbeat -gt (New-TimeSpan -Seconds 5)) {
            Write-Host "Heartbeat: $($running.Count) running, $completed completed..." -ForegroundColor DarkGray
            $lastHeartbeat = Get-Date
        }

        if ($completed -ge $total) {
            break
        }

        Start-Sleep -Seconds 1
    }

    $results = @()

    foreach ($job in $jobs) {
        $result = Receive-Job -Job $job -Keep

        if ($result) {
            $results += $result
        }

        Remove-Job -Job $job -Force | Out-Null
    }

    Write-Host "`nJest execution summary:" -ForegroundColor Yellow

    if ($results.Count -gt 0) {
        $results | Sort-Object Module | Format-Table -AutoSize
    } else {
        Write-Host "No results captured. Check logs above." -ForegroundColor Yellow
    }

    $failCount = @($results | Where-Object { $_.ExitCode -ne 0 }).Count

    if ($failCount -gt 0) {
        Write-Host "One or more module tests failed. Continuing per configuration..." -ForegroundColor Yellow
    } elseif ($results.Count -gt 0) {
        Write-Host "All selected module tests completed successfully." -ForegroundColor Green
    }

    return $results
}

# ---------------------------
# Build and run Sonar command
# Project key, project name, host URL and token are read from sonar properties file.
# This script only passes dynamic scan scope.
# ---------------------------
function Invoke-SonarAnalysis {
    param(
        [string[]]$SelectedApps,

        [string[]]$IncludedFiles
    )

    $sonarPropertiesPath = Join-Path -Path $RepoRoot -ChildPath $SonarProperties

    if (-not (Test-Path -LiteralPath $sonarPropertiesPath -PathType Leaf)) {
        throw "Sonar properties file not found: $sonarPropertiesPath"
    }

    $sources = ($SelectedApps | ForEach-Object { "$_/src" }) -join ","
    $coverage = ($SelectedApps | ForEach-Object { "$_/coverage/lcov.info" }) -join ","
    $tsconfig = ($SelectedApps | ForEach-Object { "$_/tsconfig.json" }) -join ","

    $sonarArgs = @(
        "-Dproject.settings=$SonarProperties",
        "-Dsonar.sources=$sources",
        "-Dsonar.javascript.lcov.reportPaths=$coverage",
        "-Dsonar.javascript.tsconfigPath=$tsconfig"
    )

    if ($IncludedFiles -and $IncludedFiles.Count -gt 0) {
        $inclusions = ($IncludedFiles | Select-Object -Unique) -join ","
        $sonarArgs += "-Dsonar.inclusions=$inclusions"
    }

    Write-Host "`n=== PREPARING SONAR ARGUMENTS ===" -ForegroundColor Cyan
    Write-Host "Sonar properties: $SonarProperties" -ForegroundColor DarkGray
    Write-Host "Sources: $sources" -ForegroundColor DarkGray
    Write-Host "Coverage: $coverage" -ForegroundColor DarkGray
    Write-Host "TSConfig: $tsconfig" -ForegroundColor DarkGray

    if ($IncludedFiles -and $IncludedFiles.Count -gt 0) {
        Write-Host "Inclusions: $inclusions" -ForegroundColor DarkGray
    }

    Run-Command "npx sonar-scanner $($sonarArgs -join ' ')" "Running Sonar analysis" $RepoRoot
}

# ---------------------------
# Main flow
# ---------------------------
$scope = Resolve-SonarScope

$SelectedApps = $scope.SelectedApps
$IncludedFiles = $scope.IncludedFiles

$runMode = Get-RunMode

switch ($runMode) {
    "SonarOnly" {
        Write-Host "`nRunning SonarQube scanner only. Skipping Jest and fix-lcov-paths." -ForegroundColor Yellow

        Invoke-SonarAnalysis -SelectedApps $SelectedApps -IncludedFiles $IncludedFiles

        Write-Host "`nSonar-only execution completed." -ForegroundColor Green
    }

    "JestAndSonar" {
    foreach ($app in $SelectedApps) {
        $coveragePath = Join-Path -Path $RepoRoot -ChildPath "$app\coverage"

        if (Test-Path -LiteralPath $coveragePath) {
            Write-Host "Clearing old coverage for $app at $coveragePath" -ForegroundColor Yellow
            Remove-Item -LiteralPath $coveragePath -Recurse -Force
        }
    }

    Invoke-JestParallel -SelectedModules $SelectedApps -RootPath $RepoRoot -ContinueOnError $true

    Run-Command "node fix-lcov-paths.js" "Running fix-lcov-paths.js script" $RepoRoot

    Invoke-SonarAnalysis -SelectedApps $SelectedApps -IncludedFiles $IncludedFiles

    Write-Host "`nJest + Sonar execution completed." -ForegroundColor Green
}
}