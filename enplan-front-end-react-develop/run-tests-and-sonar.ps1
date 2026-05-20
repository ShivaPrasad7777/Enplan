# PowerShell script to run selected Jest tests (optionally in parallel) and/or SonarQube analysis
# Compatible with Windows PowerShell 5.x
# Run from repository root (where app folders and fix-lcov-paths.js are located)

# ---------------------------
# Resolve repo root
# ---------------------------
$RepoRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }

# ---------------------------
# Config: module directories (relative to repo root)
# ---------------------------
$Modules = @(
    'admin-app',
    'home-app',
    'common-app',
    'budgeting-app',
    'dataManagement-app',
    'entitySetup-app',
    'userManagement-app',
    "settingsAndConfig-app",
    'login-app'
)

Write-Host "Starting test execution and SonarQube analysis..." -ForegroundColor Green
Write-Host "Repo root: $RepoRoot" -ForegroundColor DarkGray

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
        if ($WorkingDirectory) { Push-Location -LiteralPath $WorkingDirectory }
        & cmd /c $Command
        $exitCode = $LASTEXITCODE
        if ($WorkingDirectory) { Pop-Location }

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
        if ($WorkingDirectory) { Pop-Location }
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
    <#
        Returns:
          "JestAndSonar"  -> run Jest for selected modules, then fix-lcov, then sonar
          "SonarOnly"     -> run only sonar-scanner from repo root
    #>
    Write-Host "`nChoose run mode:" -ForegroundColor Yellow
    Write-Host "1. Run Jest (selected modules) + Sonar" -ForegroundColor White
    Write-Host "2. Run Sonar only (skip Jest)" -ForegroundColor White
    Write-Host "(Enter = 1)" -ForegroundColor DarkGray

    while ($true) {
        $choice = Read-Host "Your choice"
        if ([string]::IsNullOrWhiteSpace($choice)) { return "JestAndSonar" }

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
# Interactive module selection (0 = All, Enter = All)
# ---------------------------
function Get-SelectedModules {
    param(
        [string[]]$AllModules
    )

    Write-Host "`nSelect modules to run Jest for:" -ForegroundColor Yellow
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
            if (-not [int]::TryParse($c, [ref]$tmp)) { $valid = $false; break }
            $n = $tmp
            if ($n -lt 1 -or $n -gt $AllModules.Count) { $valid = $false; break }
            $indices += ($n - 1)
        }

        if (-not $valid) {
            Write-Host "Invalid selection. Please enter numbers from the list (or 0 for All)." -ForegroundColor Red
            continue
        }

        return $AllModules[$indices]
    }
}

# ---------------------------
# Parallel Jest execution with progress + live logs
# ---------------------------
function Invoke-JestParallel {
    param(
        [string[]]$SelectedModules,
        [string]$RootPath,
        [bool]$ContinueOnError = $true
    )

    Write-Host "`nStarting Jest (coverage) in parallel for selected modules..." -ForegroundColor Yellow

    $jobs = @()
    foreach ($m in $SelectedModules) {
        $moduleFullPath = Join-Path -Path $RootPath -ChildPath $m

        if (-not (Test-Path -LiteralPath $moduleFullPath -PathType Container)) {
            Write-Host "Warning: Module directory not found: $moduleFullPath (skipping)" -ForegroundColor Yellow
            continue
        }

        $jobs += Start-Job -Name "jest_$m" -ScriptBlock {
            param($modulePath)
            try {
                Push-Location -LiteralPath $modulePath
                $cmd = 'npm test -- --coverage'
                Write-Host "[$modulePath] Executing: $cmd" -ForegroundColor Cyan
                & cmd /c $cmd
                $code = $LASTEXITCODE
                Pop-Location

                [PSCustomObject]@{
                    Module   = $modulePath
                    ExitCode = $code
                }
            }
            catch {
                try { Pop-Location } catch {}
                [PSCustomObject]@{
                    Module   = $modulePath
                    ExitCode = 1
                }
            }
        } -ArgumentList $moduleFullPath
    }

    if (-not $jobs -or $jobs.Count -eq 0) {
        Write-Host "No Jest jobs started (check selected modules and paths)." -ForegroundColor Yellow
        return @()
    }

    # ---- Progress monitoring loop ----
    $total = $jobs.Count
    $completed = 0
    $lastHeartbeat = Get-Date
    $jobNameMap = @{}
    foreach ($j in $jobs) { $jobNameMap[$j.Id] = $j.Name }

    while ($true) {
        $running  = ($jobs | Where-Object { $_.State -eq 'Running' })
        $finished = ($jobs | Where-Object { $_.State -match 'Completed|Failed|Stopped' })
        $completed = $finished.Count

        $percent = [math]::Round((($completed / $total) * 100), 0)
        $status  = "$completed / $total completed; $(($running | Measure-Object).Count) running"
        Write-Progress -Activity "Running Jest (coverage)" -Status $status -PercentComplete $percent

        foreach ($j in $jobs) {
            $lines = Receive-Job -Job $j -Keep 2>$null
            if ($lines) {
                $tag = $jobNameMap[$j.Id]
                foreach ($line in $lines) {
                    Write-Host "[$tag] $line"
                }
            }
        }

        if ((Get-Date) - $lastHeartbeat -gt (New-TimeSpan -Seconds 5)) {
            Write-Host ("Heartbeat: {0} running, {1} completed..." -f ($running.Count), $completed) -ForegroundColor DarkGray
            $lastHeartbeat = Get-Date
        }

        if ($completed -ge $total) { break }

        Start-Sleep -Seconds 1
        # Refresh job objects to keep state current
        $jobs = Get-Job | Where-Object { $_.Name -like 'jest_*' }
    }

    # Gather final structured results
    $results = @()
    foreach ($j in $jobs) {
        $r = Receive-Job -Job $j -Keep
        if ($r) { $results += $r }
        Remove-Job -Job $j -Force | Out-Null
    }

    Write-Host "`nJest execution summary:" -ForegroundColor Yellow
    if ($results.Count -gt 0) {
        $results | Sort-Object Module | Format-Table -AutoSize
    } else {
        Write-Host "(No results captured; check logs above.)" -ForegroundColor Yellow
    }

    $failCount = ($results | Where-Object { $_.ExitCode -ne 0 }).Count
    if ($failCount -gt 0) {
        Write-Host "One or more module tests failed (exit code != 0). Continuing per configuration..." -ForegroundColor Yellow
    } elseif ($results.Count -gt 0) {
        Write-Host "All selected module tests completed successfully." -ForegroundColor Green
    }

    return $results
}

# ---------------------------
# Main flow
# ---------------------------
# 0) Choose run mode
$runMode = Get-RunMode

switch ($runMode) {
    'SonarOnly' {
        Write-Host "`nRunning SonarQube scanner only (skipping Jest and fix-lcov-paths)..." -ForegroundColor Yellow
        Run-Command "npx sonar-scanner" "Running SonarQube scanner" $RepoRoot
        Write-Host "`nSonar-only execution completed." -ForegroundColor Green
    }

    'JestAndSonar' {
        # 1) Interactive module selection
        $selected = Get-SelectedModules -AllModules $Modules

        # 2) Run Jest for selected modules (parallel, absolute paths)
        $jestResults = Invoke-JestParallel -SelectedModules $selected -RootPath $RepoRoot -ContinueOnError $true

        # 3) Run fix-lcov-paths.js (from repo root) - CRITICAL, must succeed
        Run-Command "node fix-lcov-paths.js" "Running fix-lcov-paths.js script" $RepoRoot

        # 4) Run SonarQube scanner (from repo root) - CRITICAL, must succeed
        Run-Command "npx sonar-scanner" "Running SonarQube scanner" $RepoRoot

        Write-Host "`nJest+Sonar execution completed." -ForegroundColor Green
    }
} # <-- closing brace for switch