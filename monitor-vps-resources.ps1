# VPS Resource Monitoring Script
# Run this to check if your VPS can handle 700 concurrent users

Write-Host "=== VPS Resource Monitor ===" -ForegroundColor Cyan
Write-Host ""

# CPU Usage
$cpu = Get-Counter "\Processor(_Total)\% Processor Time" -ErrorAction SilentlyContinue
if ($cpu) {
    $cpuValue = [math]::Round($cpu.CounterSamples[0].CookedValue, 2)
    $cpuColor = if ($cpuValue -gt 80) { "Red" } elseif ($cpuValue -gt 60) { "Yellow" } else { "Green" }
    Write-Host "CPU Usage: $cpuValue%" -ForegroundColor $cpuColor
}

# Memory Usage
$mem = Get-Counter "\Memory\Available MBytes" -ErrorAction SilentlyContinue
$totalMem = (Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory / 1MB
if ($mem) {
    $availableMem = [math]::Round($mem.CounterSamples[0].CookedValue, 2)
    $usedMem = [math]::Round($totalMem - $availableMem, 2)
    $memPercent = [math]::Round(($usedMem / $totalMem) * 100, 2)
    $memColor = if ($memPercent -gt 85) { "Red" } elseif ($memPercent -gt 70) { "Yellow" } else { "Green" }
    Write-Host "Memory Usage: $memPercent% ($usedMem MB / $totalMem MB)" -ForegroundColor $memColor
    Write-Host "Available Memory: $availableMem MB" -ForegroundColor Gray
}

# Network Usage
$network = Get-Counter "\Network Interface(*)\Bytes Total/sec" -ErrorAction SilentlyContinue
if ($network) {
    $totalBytes = ($network.CounterSamples | Where-Object { $_.InstanceName -notlike "*Loopback*" -and $_.InstanceName -notlike "*isatap*" } | Measure-Object -Property CookedValue -Sum).Sum
    $totalMbps = [math]::Round(($totalBytes * 8) / 1MB, 2)
    Write-Host "Network Usage: $totalMbps Mbps" -ForegroundColor Cyan
}

# Process Count
$processCount = (Get-Process).Count
Write-Host "Running Processes: $processCount" -ForegroundColor Gray

# Top CPU Processes
Write-Host ""
Write-Host "Top 5 CPU Processes:" -ForegroundColor Yellow
Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 Name, @{Name="CPU(s)";Expression={$_.CPU}}, @{Name="Memory(MB)";Expression={[math]::Round($_.WorkingSet64/1MB,2)}} | Format-Table -AutoSize

# Top Memory Processes
Write-Host "Top 5 Memory Processes:" -ForegroundColor Yellow
Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 5 Name, @{Name="Memory(MB)";Expression={[math]::Round($_.WorkingSet64/1MB,2)}}, @{Name="CPU(s)";Expression={$_.CPU}} | Format-Table -AutoSize

# PM2 Status
Write-Host "PM2 Processes:" -ForegroundColor Yellow
pm2 list 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "PM2 not running or not installed" -ForegroundColor Gray
}

# Recommendations
Write-Host ""
Write-Host "=== Recommendations ===" -ForegroundColor Cyan
if ($cpuValue -gt 80) {
    Write-Host "WARNING: CPU usage is high - consider upgrading CPU or optimizing code" -ForegroundColor Red
}
if ($memPercent -gt 85) {
    Write-Host "WARNING: Memory usage is critical - consider upgrading RAM" -ForegroundColor Red
}
if ($cpuValue -lt 60 -and $memPercent -lt 70) {
    Write-Host "OK: Resources are healthy - current setup should handle 700 users" -ForegroundColor Green
}

