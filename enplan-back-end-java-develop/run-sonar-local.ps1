param(
    [ValidateSet("Services", "Files", "Modified")]
    [string]$Mode = "Services",

    [string]$Services = "",

    [string]$Files = "",

    [string]$SonarProperties = "sonar-project.local.properties"
)

# Run from backend repo root

$RepoRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }

$AllServices = @(
    "eurekaServer",
    "commons",
    "admin",
    "home",
    "authentication",
    "gateway",
    "entity-setup",
    "userManagement",
    "settings-and-configuration"
)

Write-Host "Starting backend Sonar analysis..." -ForegroundColor Green
Write-Host "Repo root: $RepoRoot" -ForegroundColor DarkGray
Write-Host "Sonar properties file: $SonarProperties" -ForegroundColor DarkGray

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

function Get-RunMode {
    Write-Host "`nChoose run mode:" -ForegroundColor Yellow
    Write-Host "1. Run tests + Jacoco + Sonar" -ForegroundColor White
    Write-Host "2. Run Sonar only skip tests/Jacoco" -ForegroundColor White
    Write-Host "(Enter = 1)" -ForegroundColor DarkGray

    while ($true) {
        $choice = Read-Host "Your choice"

        if ([string]::IsNullOrWhiteSpace($choice)) {
            return "CoverageAndSonar"
        }

        $tmp = 0

        if (-not [int]::TryParse($choice, [ref]$tmp)) {
            Write-Host "Invalid input. Enter 1 or 2." -ForegroundColor Red
            continue
        }

        switch ($tmp) {
            1 { return "CoverageAndSonar" }
            2 { return "SonarOnly" }
            default {
                Write-Host "Invalid selection. Enter 1 or 2." -ForegroundColor Red
            }
        }
    }
}

function Get-SelectedServices {
    param(
        [string[]]$AllServices
    )

    Write-Host "`nSelect backend services:" -ForegroundColor Yellow

    for ($i = 0; $i -lt $AllServices.Count; $i++) {
        "{0}. {1}" -f ($i + 1), $AllServices[$i] | Write-Host
    }

    Write-Host "0. All" -ForegroundColor Cyan
    Write-Host "(Enter = All; choose multiple by comma, e.g., 1,3,5)" -ForegroundColor DarkGray

    while ($true) {
        $inputRaw = Read-Host "Your choice"

        if ([string]::IsNullOrWhiteSpace($inputRaw)) {
            return $AllServices
        }

        $choices = $inputRaw -split '\s*,\s*' | Where-Object { $_ -ne '' }

        if ($choices.Count -eq 1 -and $choices[0] -eq '0') {
            return $AllServices
        }

        $valid = $true
        $indices = @()

        foreach ($c in $choices) {
            $tmp = 0

            if (-not [int]::TryParse($c, [ref]$tmp)) {
                $valid = $false
                break
            }

            if ($tmp -lt 1 -or $tmp -gt $AllServices.Count) {
                $valid = $false
                break
            }

            $indices += ($tmp - 1)
        }

        if (-not $valid) {
            Write-Host "Invalid selection. Please enter numbers from the list or 0 for All." -ForegroundColor Red
            continue
        }

        return $AllServices[$indices]
    }
}

function Resolve-SonarScope {
    Write-Host "`n=== RESOLVING BACKEND SONAR SCOPE ===" -ForegroundColor Cyan

    $selectedServices = @()
    $includedFiles = @()

    $supportedFileRegex = "^[^/]+/src/main/java/.+\.java$"

    switch ($Mode) {
        "Services" {
            if ($Services) {
                $selectedServices = $Services.Split(",") |
                    ForEach-Object { $_.Trim() } |
                    Where-Object { $_ }
            } else {
                $selectedServices = Get-SelectedServices -AllServices $AllServices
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
                throw "No valid Java files found. Files must be under service/src/main/java and end with .java."
            }

            foreach ($file in $includedFiles) {
                foreach ($svc in $AllServices) {
                    if ($file -like "$svc/src/main/java/*") {
                        $selectedServices += $svc
                    }
                }
            }

            $selectedServices = @($selectedServices | Sort-Object -Unique)
        }

        "Modified" {
            Write-Host "Detecting committed, staged, unstaged and untracked Java changes..." -ForegroundColor Yellow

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
                throw "No modified backend Java files found."
            }

            foreach ($file in $includedFiles) {
                foreach ($svc in $AllServices) {
                    if ($file -like "$svc/src/main/java/*") {
                        $selectedServices += $svc
                    }
                }
            }

            $selectedServices = @($selectedServices | Sort-Object -Unique)
        }
    }

    foreach ($svc in $selectedServices) {
        if ($AllServices -notcontains $svc) {
            throw "Invalid service '$svc'. Allowed services: $($AllServices -join ', ')"
        }
    }

    if ($selectedServices.Count -eq 0) {
        throw "No valid services selected for Sonar analysis."
    }

    Write-Host "Selected services: $($selectedServices -join ',')" -ForegroundColor Green

    if ($includedFiles.Count -gt 0) {
        Write-Host "Included files:" -ForegroundColor Green
        $includedFiles | ForEach-Object { Write-Host " - $_" }
    }

    return [PSCustomObject]@{
        SelectedServices = $selectedServices
        IncludedFiles = $includedFiles
    }
}

function Clear-OldCoverage {
    param(
        [string[]]$SelectedServices
    )

    foreach ($svc in $SelectedServices) {
        $jacocoPath = Join-Path -Path $RepoRoot -ChildPath "$svc\build\reports\jacoco"
        $testResultsPath = Join-Path -Path $RepoRoot -ChildPath "$svc\build\test-results"

        if (Test-Path -LiteralPath $jacocoPath) {
            Write-Host "Clearing old Jacoco reports for $svc" -ForegroundColor Yellow
            Remove-Item -LiteralPath $jacocoPath -Recurse -Force
        }

        if (Test-Path -LiteralPath $testResultsPath) {
            Write-Host "Clearing old test results for $svc" -ForegroundColor Yellow
            Remove-Item -LiteralPath $testResultsPath -Recurse -Force
        }
    }
}

function Invoke-Coverage {
    param(
        [string[]]$SelectedServices
    )

    $gradlewBat = Join-Path -Path $RepoRoot -ChildPath "gradlew.bat"
    $gradlewNix = Join-Path -Path $RepoRoot -ChildPath "gradlew"

    if (Test-Path -LiteralPath $gradlewBat -PathType Leaf) {
        $gradleCmd = ".\gradlew.bat"
    }
    elseif (Test-Path -LiteralPath $gradlewNix -PathType Leaf) {
        $gradleCmd = "gradlew"
    }
    else {
        throw "Gradle wrapper not found. Expected gradlew.bat or gradlew in repo root."
    }

    foreach ($svc in $SelectedServices) {
        Write-Host "`nRunning tests and Jacoco for $svc" -ForegroundColor Yellow

        $cmd = "$gradleCmd :${svc}:test :${svc}:jacocoTestReport --continue"

        Run-Command `
            -Command $cmd `
            -Description "Generating backend coverage for $svc" `
            -WorkingDirectory $RepoRoot `
            -ContinueOnError $true
    }
}

function Invoke-SonarAnalysis {
    param(
        [string[]]$SelectedServices,

        [string[]]$IncludedFiles
    )

    $sonarPropertiesPath = Join-Path -Path $RepoRoot -ChildPath $SonarProperties

    if (-not (Test-Path -LiteralPath $sonarPropertiesPath -PathType Leaf)) {
        throw "Sonar properties file not found: $sonarPropertiesPath"
    }

    $sources = ($SelectedServices | ForEach-Object { "$_/src/main/java" }) -join ","
    $binaries = ($SelectedServices | ForEach-Object { "$_/build/classes/java/main" }) -join ","
    $junit = ($SelectedServices | ForEach-Object { "$_/build/test-results/test" }) -join ","
    $jacoco = ($SelectedServices | ForEach-Object { "$_/build/reports/jacoco/test/jacocoTestReport.xml" }) -join ","

    $sonarArgs = @(
        "-Dproject.settings=$SonarProperties",
        "-Dsonar.sources=$sources",
        "-Dsonar.java.binaries=$binaries",
        "-Dsonar.junit.reportPaths=$junit",
        "-Dsonar.coverage.jacoco.xmlReportPaths=$jacoco"
    )

    if ($IncludedFiles -and $IncludedFiles.Count -gt 0) {
        $inclusions = ($IncludedFiles | Select-Object -Unique) -join ","
        $sonarArgs += "-Dsonar.inclusions=$inclusions"
    }

    Write-Host "`n=== PREPARING SONAR ARGUMENTS ===" -ForegroundColor Cyan
    Write-Host "Sonar properties: $SonarProperties" -ForegroundColor DarkGray
    Write-Host "Sources: $sources" -ForegroundColor DarkGray
    Write-Host "Binaries: $binaries" -ForegroundColor DarkGray
    Write-Host "JUnit: $junit" -ForegroundColor DarkGray
    Write-Host "Jacoco: $jacoco" -ForegroundColor DarkGray

    if ($IncludedFiles -and $IncludedFiles.Count -gt 0) {
        Write-Host "Inclusions: $inclusions" -ForegroundColor DarkGray
    }

    Run-Command `
        -Command "npx sonar-scanner $($sonarArgs -join ' ')" `
        -Description "Running backend Sonar analysis" `
        -WorkingDirectory $RepoRoot
}

$scope = Resolve-SonarScope

$SelectedServices = $scope.SelectedServices
$IncludedFiles = $scope.IncludedFiles

$runMode = Get-RunMode

switch ($runMode) {
    "SonarOnly" {
        Write-Host "`nRunning Sonar only. Skipping tests and Jacoco." -ForegroundColor Yellow

        Invoke-SonarAnalysis `
            -SelectedServices $SelectedServices `
            -IncludedFiles $IncludedFiles

        Write-Host "`nBackend Sonar-only execution completed." -ForegroundColor Green
    }

    "CoverageAndSonar" {
        Clear-OldCoverage -SelectedServices $SelectedServices

        Invoke-Coverage -SelectedServices $SelectedServices

        Invoke-SonarAnalysis `
            -SelectedServices $SelectedServices `
            -IncludedFiles $IncludedFiles

        Write-Host "`nBackend tests + Jacoco + Sonar execution completed." -ForegroundColor Green
    }
}
