# Run this script FIRST to enable PowerShell script execution
# Right-click PowerShell and select "Run as Administrator"

# Check current execution policy
Write-Host "Current execution policy: $(Get-ExecutionPolicy)" -ForegroundColor Yellow

# Set execution policy to RemoteSigned (allows local scripts, requires signed scripts from internet)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope LocalMachine -Force

Write-Host "`n✓ Execution policy set to RemoteSigned" -ForegroundColor Green
Write-Host "You can now run prioritize-admin-tools.ps1" -ForegroundColor Green

