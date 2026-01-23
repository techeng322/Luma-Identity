# Script to prioritize SSH and Remote Desktop processes on Windows VPS
# This ensures admin access remains responsive during high load
# Run this script as Administrator

Write-Host "Setting high priority for admin tools..." -ForegroundColor Green

# Function to set process priority
function Set-ProcessPriority {
    param(
        [string]$ProcessName,
        [string]$Priority = "High"
    )
    
    $processes = Get-Process -Name $ProcessName -ErrorAction SilentlyContinue
    if ($processes) {
        foreach ($proc in $processes) {
            try {
                $proc.PriorityClass = $Priority
                Write-Host "  Set $ProcessName (PID: $($proc.Id)) to $Priority priority" -ForegroundColor Cyan
            }
            catch {
                Write-Host "  Failed to set priority for $ProcessName (PID: $($proc.Id)): $_" -ForegroundColor Yellow
            }
        }
    }
    else {
        Write-Host "  $ProcessName not running" -ForegroundColor Gray
    }
}

# Set HIGH priority for admin tools
Write-Host ""
Write-Host "Prioritizing SSH and Remote Desktop processes..." -ForegroundColor Yellow

# SSH Server (OpenSSH)
Set-ProcessPriority -ProcessName "sshd" -Priority "High"
Set-ProcessPriority -ProcessName "sshd.exe" -Priority "High"

# Remote Desktop
Set-ProcessPriority -ProcessName "mstsc" -Priority "High"
Set-ProcessPriority -ProcessName "mstsc.exe" -Priority "High"
Set-ProcessPriority -ProcessName "rdpclip" -Priority "High"
Set-ProcessPriority -ProcessName "rdpclip.exe" -Priority "High"
Set-ProcessPriority -ProcessName "TermService" -Priority "High"

# PowerShell and CMD (for admin access)
Set-ProcessPriority -ProcessName "powershell" -Priority "AboveNormal"
Set-ProcessPriority -ProcessName "powershell.exe" -Priority "AboveNormal"
Set-ProcessPriority -ProcessName "pwsh" -Priority "AboveNormal"
Set-ProcessPriority -ProcessName "pwsh.exe" -Priority "AboveNormal"
Set-ProcessPriority -ProcessName "cmd" -Priority "AboveNormal"
Set-ProcessPriority -ProcessName "cmd.exe" -Priority "AboveNormal"

# Keep website processes at NORMAL priority (don't limit them)
Write-Host ""
Write-Host "Keeping website processes at Normal priority..." -ForegroundColor Yellow
Set-ProcessPriority -ProcessName "node" -Priority "Normal"
Set-ProcessPriority -ProcessName "node.exe" -Priority "Normal"
Set-ProcessPriority -ProcessName "python" -Priority "Normal"
Set-ProcessPriority -ProcessName "python.exe" -Priority "Normal"
Set-ProcessPriority -ProcessName "nginx" -Priority "Normal"
Set-ProcessPriority -ProcessName "nginx.exe" -Priority "Normal"

Write-Host ""
Write-Host "Priority settings applied!" -ForegroundColor Green
Write-Host ""
Write-Host "Note: These settings apply to currently running processes." -ForegroundColor Gray
Write-Host "Run this script periodically or set up a scheduled task to maintain priorities." -ForegroundColor Gray
