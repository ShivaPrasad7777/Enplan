# Start EnPlan Services (Auto-Detecting Version + Interactive Menu)
# Adds options: Start ALL, Restart ONE running service, Start ONE service, Open Swagger

Write-Host "Starting EnPlan Services (Auto-Detecting)..." -ForegroundColor Cyan

# Set Java 21 environment
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

Write-Host "Java 21 environment set" -ForegroundColor Green

# ---------------------------
# Utility helpers
# ---------------------------

function Read-Choice {
    param(
        [string]$Prompt,
        [string[]]$Choices
    )
    Write-Host ""
    Write-Host $Prompt -ForegroundColor Cyan
    for ($i=0; $i -lt $Choices.Count; $i++) {
        Write-Host "[$($i+1)] $($Choices[$i])" -ForegroundColor White
    }
    do {
        $sel = Read-Host "Enter choice (1-$($Choices.Count))"
    } while (-not ($sel -match '^\d+$') -or [int]$sel -lt 1 -or [int]$sel -gt $Choices.Count)
    return [int]$sel
}

function Get-OwningProcessIdByPort {
    param([int]$Port)

    # Try native cmdlet first
    try {
        $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction Stop | Select-Object -First 1
        if ($conn -and $conn.OwningProcess) {
            return [int]$conn.OwningProcess
        }
    } catch {
        # Fall back to netstat parsing
        try {
            $net = netstat -ano | Select-String ":$Port\s" | Select-Object -First 1
            if ($net) {
                $parts = ($net.ToString() -split '\s+') | Where-Object { $_ -ne "" }
                # PID is last column
                $procId = [int]$parts[-1]
                return $procId
            }
        } catch {
            return $null
        }
    }
    return $null
}

function Stop-ProcessByPort {
    param([int]$Port)
    $procId = Get-OwningProcessIdByPort -Port $Port
    if ($procId) {
        Write-Host ("Stopping PID {0} on port {1}..." -f $procId, $Port) -ForegroundColor Yellow
        try {
            Stop-Process -Id $procId -Force -ErrorAction Stop
            Start-Sleep -Seconds 2
            return $true
        } catch {
            Write-Host ("Failed to stop PID {0} for port {1}: {2}" -f $procId, $Port, $_.Exception.Message) -ForegroundColor Red
            return $false
        }
    } else {
        Write-Host ("No owning process found for port {0} (already stopped?)" -f $Port) -ForegroundColor Yellow
        return $false
    }
}

function Invoke-UrlOk {
    param([string]$Url)
    try {
        $resp = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        return ($resp.StatusCode -eq 200)
    } catch {
        return $false
    }
}

# Function to check if a service is healthy (actuator first, then swagger)
function Test-ServiceHealth {
    param(
        [string]$ServiceUrl,
        [bool]$HasSwagger = $false
    )
    $healthUrl   = "$ServiceUrl/actuator/health"
    if (Invoke-UrlOk -Url $healthUrl) { return $true }

    if ($HasSwagger) {
        $swaggerUrl = "$ServiceUrl/swagger-ui.html"
        if (Invoke-UrlOk -Url $swaggerUrl) { return $true }
    }
    return $false
}

# A service is “running” if something listens on its port OR health endpoint returns 200
function Test-ServiceRunning {
    param(
        [int]$Port,
        [string]$ServiceUrl,
        [bool]$HasSwagger = $false
    )
    # Port check
    $procId = Get-OwningProcessIdByPort -Port $Port
    if ($procId) { return $true }

    # Health check
    return (Test-ServiceHealth -ServiceUrl $ServiceUrl -HasSwagger $HasSwagger)
}

# ---------------------------
# Auto-detect services
# ---------------------------

function Get-Services {
    Write-Host "Auto-detecting services..." -ForegroundColor Yellow
    
    $services = @()
    $serviceDirectories = Get-ChildItem -Directory | Where-Object { 
        Test-Path "$($_.Name)\build.gradle" -PathType Leaf -ErrorAction SilentlyContinue
    }
    
    foreach ($dir in $serviceDirectories) {
        $serviceName = $dir.Name
        $applicationYmlPath = "$serviceName\src\main\resources\application.yml"
        
        if (Test-Path $applicationYmlPath -PathType Leaf) {
            try {
                # Read application.yml to get port and service name
                $ymlContent = Get-Content $applicationYmlPath -Raw
                
                # Extract port number (fallback 8080)
                $portMatch = [regex]::Match($ymlContent, 'port:\s*(\d+)')
                $port = if ($portMatch.Success) { [int]$portMatch.Groups[1].Value } else { 8080 }
                
                # Extract Spring application name (fallback dir name)
                $nameMatch = [regex]::Match($ymlContent, 'name:\s*([^\r\n]+)')
                $springName = if ($nameMatch.Success) { $nameMatch.Groups[1].Value.Trim() } else { $serviceName }
                
                # Check if service has Swagger configuration hints
                $hasSwagger = $ymlContent -match 'springdoc|swagger'
                
                $service = [PSCustomObject]@{
                    name       = $springName
                    directory  = $serviceName
                    port       = $port
                    url        = "http://localhost:$port"
                    swagger    = [bool]$hasSwagger
                    swaggerUrl = if ($hasSwagger) { "http://localhost:$port/swagger-ui.html" } else { $null }
                }
                
                $services += $service
                Write-Host "  Detected: $springName (Port: $port, Swagger: $hasSwagger)" -ForegroundColor Green
            }
            catch {
                Write-Host "  WARNING: Failed to parse $applicationYmlPath" -ForegroundColor Yellow
            }
        }
        else {
            Write-Host "  WARNING: No application.yml found in $serviceName" -ForegroundColor Yellow
        }
    }
    
    # Sort services - Eureka Server first, then others
    $sortedServices = @()
    $eurekaService = $services | Where-Object { $_.name -like "*eureka*" -or $_.directory -like "*eureka*" }
    if ($eurekaService) {
        $sortedServices += $eurekaService
        $services = $services | Where-Object { $_.name -notlike "*eureka*" -and $_.directory -notlike "*eureka*" }
    }
    $sortedServices += $services
    
    return $sortedServices
}

$services = Get-Services

if ($services.Count -eq 0) {
    Write-Host "No services detected! Make sure you're in the correct directory." -ForegroundColor Red
    exit 1
}

Write-Host "`nDetected $($services.Count) services:" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
foreach ($service in $services) {
    $swaggerInfo = if ($service.swagger) { "Swagger" } else { "No Swagger" }
    Write-Host "$($service.name.PadRight(25)) | Port: $($service.port.ToString().PadRight(5)) | $swaggerInfo" -ForegroundColor White
}

# ---------------------------
# Actions
# ---------------------------

function Start-Services-All {
    param([object[]]$Services)

    Write-Host "`nStarting EnPlan microservices with SSL configuration..." -ForegroundColor Cyan

    # Stop any existing Gradle daemons
    Write-Host "Stopping existing Gradle daemons..." -ForegroundColor Yellow
    & .\gradlew --stop 2>$null

    $script:processes = @{ }
    $successCount = 0

    Write-Host "`nStarting services..." -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan

    foreach ($service in $Services) {
        Write-Host "Starting $($service.name) on port $($service.port)..." -ForegroundColor Yellow

        $command = "`$env:SERVER_SSL_ENABLED='true'; `$env:SERVER_SSL_KEY_STORE='file:C:\nginx\ssl\keystore.p12'; `$env:SERVER_SSL_KEY_STORE_PASSWORD='YourKeystorePass'; .\gradlew.bat :$($service.directory):bootRun --args='--spring.profiles.active=local'"

        try {
            $process = Start-Process -FilePath "powershell" -ArgumentList "-NoProfile", "-Command", $command -PassThru -WindowStyle Hidden
            $script:processes[$service.name] = $process
            $successCount++
            Write-Host "$($service.name) process started (PID: $($process.Id))" -ForegroundColor Green
            Start-Sleep -Seconds 3
        } catch {
            Write-Host ("Failed to start {0}: {1}" -f $service.name, $_.Exception.Message) -ForegroundColor Red
        }
    }

    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host "Started $successCount out of $($Services.Count) services" -ForegroundColor Green

    # Wait for services to be ready
    Write-Host "Waiting for services to be ready..." -ForegroundColor Yellow
    Start-Sleep -Seconds 20

    Show-And-Open-Swagger -Services $Services
}

function Start-One-Service {
    param([object[]]$Services)

    $choices = $Services | ForEach-Object { "$($_.name) (Port: $($_.port))" }
    $sel = Read-Choice -Prompt "Select a service to START" -Choices $choices
    $service = $Services[$sel-1]

    Write-Host "Starting $($service.name)..." -ForegroundColor Yellow
    try {
        $proc = Start-Process -FilePath ".\gradlew" -ArgumentList "bootRun" -WorkingDirectory $service.directory -PassThru -WindowStyle Hidden
        Write-Host "$($service.name) started (PID: $($proc.Id))" -ForegroundColor Green
        Write-Host "Waiting for readiness..." -ForegroundColor Yellow
        Start-Sleep -Seconds 10

        $healthy = Test-ServiceHealth -ServiceUrl $service.url -HasSwagger $service.swagger
        $status = if ($healthy) { "Running and Healthy" } else { "Running (Health Check Failed)" }
        $color  = if ($healthy) { "Green" } else { "Yellow" }
        Write-Host "$($service.name.PadRight(25)) | $status" -ForegroundColor $color

        if ($service.swagger -and $healthy) {
            Write-Host "Opening Swagger for $($service.name)..." -ForegroundColor Green
            Start-Process $service.swaggerUrl | Out-Null
        }
    } catch {
        Write-Host ("Failed to start {0}: {1}" -f $service.name, $_.Exception.Message) -ForegroundColor Red
    }
}

function Restart-One-Service {
    param([object[]]$Services)

    # Determine currently running services
    $running = @()
    foreach ($s in $Services) {
        if (Test-ServiceRunning -Port $s.port -ServiceUrl $s.url -HasSwagger $s.swagger) {
            $running += $s
        }
    }

    if ($running.Count -eq 0) {
        Write-Host "No running services detected. Start services first." -ForegroundColor Yellow
        return
    }

    $choices = $running | ForEach-Object { "$($_.name) (Port: $($_.port))" }
    $sel = Read-Choice -Prompt "Select a running service to RESTART" -Choices $choices
    $service = $running[$sel-1]

    Write-Host ("Restarting {0} on port {1}..." -f $service.name, $service.port) -ForegroundColor Yellow

    # Stop process bound to service port
    $stopped = Stop-ProcessByPort -Port $service.port
    if (-not $stopped) {
        Write-Host "Proceeding to start regardless of stop result..." -ForegroundColor Yellow
    }

    # Start service
    try {
        $proc = Start-Process -FilePath ".\gradlew" -ArgumentList "bootRun" -WorkingDirectory $service.directory -PassThru -WindowStyle Hidden
        Write-Host ("{0} restarted (PID: {1})" -f $service.name, $proc.Id) -ForegroundColor Green

        Write-Host "Waiting for readiness..." -ForegroundColor Yellow
        $maxWait = 90
        $elapsed = 0
        $ready = $false
        while ($elapsed -lt $maxWait) {
            if (Test-ServiceHealth -ServiceUrl $service.url -HasSwagger $service.swagger) {
                $ready = $true
                break
            }
            Start-Sleep -Seconds 5
            $elapsed += 5
            Write-Host ("Still waiting for {0}..." -f $service.name) -ForegroundColor Yellow
        }

        if ($ready) {
            Write-Host ("{0} is ready!" -f $service.name) -ForegroundColor Green
            if ($service.swagger) {
                Write-Host ("Opening Swagger: {0}" -f $service.swaggerUrl) -ForegroundColor Green
                Start-Process $service.swaggerUrl | Out-Null
            }
        } else {
            Write-Host ("WARNING: {0} not healthy after {1} seconds" -f $service.name, $maxWait) -ForegroundColor Yellow
        }
    } catch {
        Write-Host ("Failed to restart {0}: {1}" -f $service.name, $_.Exception.Message) -ForegroundColor Red
    }
}

function Show-And-Open-Swagger {
    param([object[]]$Services)

    # Get services that have Swagger
    $swaggerServices = $Services | Where-Object { $_.swagger -eq $true }

    # Wait for Swagger services to be healthy
    Write-Host "Waiting for Swagger services to be ready..." -ForegroundColor Yellow
    $maxWaitTime = 600 # seconds
    $elapsed = 0
    $swaggerServicesReady = @{}

    foreach ($service in $swaggerServices) {
        $swaggerServicesReady[$service.name] = $false
    }

    while ($elapsed -lt $maxWaitTime) {
        $allSwaggerReady = $true
        
        foreach ($service in $swaggerServices) {
            if (-not $swaggerServicesReady[$service.name]) {
                if (Test-ServiceHealth -ServiceUrl $service.url -HasSwagger $service.swagger) {
                    $swaggerServicesReady[$service.name] = $true
                    Write-Host ("{0} is ready!" -f $service.name) -ForegroundColor Green
                }
                else {
                    $allSwaggerReady = $false
                    Write-Host ("Still waiting for {0}..." -f $service.name) -ForegroundColor Yellow
                }
            }
        }
        
        if ($allSwaggerReady) {
            Write-Host "All Swagger services are ready!" -ForegroundColor Green
            break
        }
        
        Start-Sleep -Seconds 5
        $elapsed += 5
    }

    # Final check - if some services still aren't ready, show status
    $notReadyServices = $swaggerServices | Where-Object { -not $swaggerServicesReady[$_.name] }
    if ($notReadyServices.Count -gt 0) {
        Write-Host ("`nWARNING: Some Swagger services are not ready after {0} seconds:" -f $maxWaitTime) -ForegroundColor Yellow
        foreach ($service in $notReadyServices) {
            Write-Host ("  - {0} - will be skipped" -f $service.name) -ForegroundColor Yellow
        }
    }

    # Show service status
    Write-Host "`nService Status:" -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan

    foreach ($service in $Services) {
        $healthy = Test-ServiceHealth -ServiceUrl $service.url -HasSwagger $service.swagger
        $running = Test-ServiceRunning -Port $service.port -ServiceUrl $service.url -HasSwagger $service.swagger

        $status = if ($running) {
            if ($healthy) { "Running and Healthy" } else { "Running (Health Check Failed)" }
        } else { "Not Running" }

        $color = switch ($status) {
            "Running and Healthy" { "Green" }
            "Running (Health Check Failed)" { "Yellow" }
            default { "Red" }
        }
        
        Write-Host ($service.name.PadRight(25) + " | " + $status) -ForegroundColor $color
        Write-Host ("  Port: {0} | URL: {1}" -f $service.port, $service.url) -ForegroundColor Gray
    }

    # Open Swagger pages for ready services
    Write-Host "`nOpening Swagger Documentation..." -ForegroundColor Cyan

    $openedSwagger = 0
    $swaggerProcesses = @()

    foreach ($service in $swaggerServices) {
        if ($swaggerServicesReady[$service.name]) {
            Write-Host ("Opening Swagger for {0}..." -f $service.name) -ForegroundColor Green
            try {
                $process = Start-Process $service.swaggerUrl -PassThru
                $swaggerProcesses += $process
                Start-Sleep -Seconds 2
                $openedSwagger++
            }
            catch {
                Write-Host ("Failed to open Swagger for {0}: {1}" -f $service.name, $_.Exception.Message) -ForegroundColor Red
            }
        }
        else {
            Write-Host ("Skipping Swagger for {0} - service not ready yet" -f $service.name) -ForegroundColor Yellow
        }
    }

    # Open Eureka Dashboard (if Eureka service exists)
    $eurekaService = $Services | Where-Object { $_.name -like "*eureka*" -or $_.directory -like "*eureka*" }
    if ($eurekaService) {
        Write-Host "Opening Eureka Dashboard..." -ForegroundColor Green
        try {
            $eurekaProcess = Start-Process "https://localhost:8761" -PassThru
            $swaggerProcesses += $eurekaProcess
            Start-Sleep -Seconds 2
        }
        catch {
            Write-Host ("Failed to open Eureka Dashboard: {0}" -f $_.Exception.Message) -ForegroundColor Red
        }
    }

    # Wait for all browser windows to fully load
    Write-Host "`nWaiting for all browser windows to load..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5

    # Verify that browser processes are still running
    $activeBrowsers = $swaggerProcesses | Where-Object { -not $_.HasExited }
    $eurekaCount = if ($eurekaService) { 1 } else { 0 }
    $totalExpected = $openedSwagger + $eurekaCount

    if ($activeBrowsers.Count -eq $totalExpected) {
        Write-Host "`nSUCCESS: All services started successfully!" -ForegroundColor Green
        Write-Host ("SUCCESS: {0} Swagger pages opened and loaded" -f $openedSwagger) -ForegroundColor Green
        if ($eurekaService) {
            Write-Host "SUCCESS: Eureka Dashboard opened and loaded" -ForegroundColor Green
        }
    }
    else {
        Write-Host "`nWARNING: Services started but some browser windows may not have loaded properly" -ForegroundColor Yellow
        Write-Host ("SUCCESS: {0} Swagger pages opened" -f $openedSwagger) -ForegroundColor Green
        if ($eurekaService) {
            Write-Host "SUCCESS: Eureka Dashboard opened" -ForegroundColor Green
        }
    }

    Write-Host "`nAvailable URLs:" -ForegroundColor Yellow
    if ($eurekaService) {
        Write-Host "Eureka Dashboard: https://localhost:8761" -ForegroundColor Cyan
    }
    foreach ($service in $swaggerServices) {
        if ($swaggerServicesReady[$service.name]) {
            Write-Host ("{0} Swagger: {1}" -f $service.name, $service.swaggerUrl) -ForegroundColor Green
        }
    }
}

function Open-Swagger-For-Running {
    param([object[]]$Services)

    $swaggerServices = $Services | Where-Object { $_.swagger -eq $true }
    $ready = @()
    foreach ($s in $swaggerServices) {
        if (Test-ServiceHealth -ServiceUrl $s.url -HasSwagger $s.swagger) {
            $ready += $s
        }
    }

    if ($ready.Count -eq 0) {
        Write-Host "No Swagger-enabled services are healthy right now." -ForegroundColor Yellow
        return
    }

    foreach ($s in $ready) {
        Write-Host ("Opening Swagger for {0}..." -f $s.name) -ForegroundColor Green
        Start-Process $s.swaggerUrl | Out-Null
    }
    Write-Host ("Opened {0} Swagger pages." -f $ready.Count) -ForegroundColor Green
}

# ---------------------------
# Interactive Menu
# ---------------------------

$mainChoices = @(
    "Start ALL services",
    "Restart ONE running service",
    "Start ONE service",
    "Open Swagger for running services",
    "Exit"
)
$mainSel = Read-Choice -Prompt "Select an action" -Choices $mainChoices

switch ($mainSel) {
    1 { Start-Services-All -Services $services }
    2 { Restart-One-Service -Services $services }
    3 { Start-One-Service -Services $services }
    4 { Open-Swagger-For-Running -Services $services }
    default {
        Write-Host "Exiting." -ForegroundColor Cyan
        exit 0
    }
}

Write-Host "`nPress any key to continue..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
