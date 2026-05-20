# EnPlan Microservices - Stop All Services
Write-Host "Stopping all EnPlan microservices..." -ForegroundColor Red
Write-Host "==================================================" -ForegroundColor Red

# Service configurations
$services = @(
    @{name="Eureka Server"; path="eurekaServer"; port=8761},
    @{name="Gateway Service"; path="gateway"; port=8085},
    @{name="Commons Service"; path="commons"; port=8082},
    @{name="Authentication Service"; path="authentication"; port=8084},
    @{name="Admin Service"; path="admin"; port=8086},
    @{name="Home Service"; path="home"; port=8083},
    @{name="Entity Setup Service"; path="entity-setup"; port=8888},
    @{name="Settings & Configuration Service"; path="settings-and-configuration"; port=8099}
)

# Find and stop Java processes related to our services
Write-Host "Finding running service processes..." -ForegroundColor Yellow

$javaProcesses = Get-Process -Name "java" -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like "*enplan*" -or 
    $_.CommandLine -like "*eureka*" -or 
    $_.CommandLine -like "*gateway*" -or 
    $_.CommandLine -like "*commons*" -or 
    $_.CommandLine -like "*authentication*" -or 
    $_.CommandLine -like "*admin*" -or 
    $_.CommandLine -like "*home*" -or 
    $_.CommandLine -like "*entity-setup*" -or 
    $_.CommandLine -like "*settings-and-configuration*" -or
    $_.CommandLine -like "*settings*" -or
    $_.CommandLine -like "*configuration*" -or
    $_.CommandLine -like "*gradlew*"
}

if ($javaProcesses) {
    Write-Host "Found $($javaProcesses.Count) Java processes to stop" -ForegroundColor Yellow
    
    foreach ($process in $javaProcesses) {
        try {
            Write-Host "Stopping process: $($process.ProcessName) (PID: $($process.Id))" -ForegroundColor Yellow
            $process.Kill()
            $process.WaitForExit(5000)
            Write-Host "Process stopped successfully" -ForegroundColor Green
        }
        catch {
            Write-Host "Failed to stop process: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}
else {
    Write-Host "No Java processes found" -ForegroundColor Yellow
}

# Stop any remaining Gradle processes
Write-Host "Stopping Gradle processes..." -ForegroundColor Yellow
$gradleProcesses = Get-Process -Name "gradle*" -ErrorAction SilentlyContinue
if ($gradleProcesses) {
    foreach ($process in $gradleProcesses) {
        try {
            Write-Host "Stopping Gradle process: $($process.ProcessName) (PID: $($process.Id))" -ForegroundColor Yellow
            $process.Kill()
            $process.WaitForExit(5000)
            Write-Host "Gradle process stopped" -ForegroundColor Green
        }
        catch {
            Write-Host "Failed to stop Gradle process: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

# Stop Gradle daemons
Write-Host "Stopping Gradle daemons..." -ForegroundColor Yellow
try {
    & .\gradlew --stop 2>$null
    Write-Host "Gradle daemons stopped" -ForegroundColor Green
}
catch {
    Write-Host "Gradle daemons already stopped or not running" -ForegroundColor Yellow
}

# Check if any services are still running
Write-Host "Checking for remaining services..." -ForegroundColor Yellow
$stillRunning = @()

foreach ($service in $services) {
    try {
        $healthUrl = "http://localhost:$($service.port)/actuator/health"
        $response = Invoke-WebRequest -Uri $healthUrl -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            $stillRunning += $service.name
        }
    }
    catch {
        # Service is not running, which is what we want
    }
}

if ($stillRunning.Count -gt 0) {
    Write-Host "The following services are still running:" -ForegroundColor Yellow
    foreach ($service in $stillRunning) {
        Write-Host "  • $service" -ForegroundColor Yellow
    }
    Write-Host "You may need to manually stop these services" -ForegroundColor Cyan
}
else {
    Write-Host "All services have been stopped successfully" -ForegroundColor Green
}

Write-Host "==================================================" -ForegroundColor Red
Write-Host "Service shutdown completed!" -ForegroundColor Green
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "• Java processes: Stopped" -ForegroundColor Green
Write-Host "• Gradle processes: Stopped" -ForegroundColor Green
Write-Host "• Gradle daemons: Stopped" -ForegroundColor Green
Write-Host "• Service health checks: Completed" -ForegroundColor Green





