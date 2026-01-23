# Continuous script to maintain process priorities
# Run this in the background to keep admin tools prioritized

while ($true) {
    # Set priorities every 30 seconds
    $adminProcesses = @(
        "sshd", "sshd.exe",
        "mstsc", "mstsc.exe",
        "rdpclip", "rdpclip.exe",
        "TermService"
    )
    
    foreach ($procName in $adminProcesses) {
        $procs = Get-Process -Name $procName -ErrorAction SilentlyContinue
        foreach ($proc in $procs) {
            try {
                if ($proc.PriorityClass -ne "High") {
                    $proc.PriorityClass = "High"
                    Write-Host "$(Get-Date -Format 'HH:mm:ss') - Set $procName (PID: $($proc.Id)) to High" -ForegroundColor Green
                }
            } catch {
                # Process may have exited, ignore
            }
        }
    }
    
    Start-Sleep -Seconds 30
}

