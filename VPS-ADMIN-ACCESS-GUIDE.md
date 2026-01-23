# VPS Admin Access During High Load - Guide

## Understanding the Problem

When 700+ users are using your website simultaneously, the VPS can become resource-constrained. This can make SSH (PuTTY) and Remote Desktop (RDP) slow or unresponsive.

## Solution: Process Priority (NOT Resource Limits)

**Important:** We're NOT limiting website resources - that would hurt your users! Instead, we're giving admin tools **priority access** to CPU when the system is busy.

### How It Works

- **Admin tools (SSH/RDP)**: Set to **HIGH priority** - get CPU first when system is busy
- **Website processes (Node/Python/Nginx)**: Stay at **NORMAL priority** - still get resources, just after admin tools

This means:
- ✅ Website still gets full resources when available
- ✅ Admin tools get priority when CPU is maxed out
- ✅ No artificial limits on website performance

## Setup Instructions

### 1. Run Priority Script (One-time setup)

Open PowerShell as **Administrator** on your VPS:

```powershell
cd D:\Github\goTech007\Luma-Identity
.\prioritize-admin-tools.ps1
```

### 2. Set Up Scheduled Task (Recommended)

Create a scheduled task to run the priority script every 5 minutes:

```powershell
# Run as Administrator
$action = New-ScheduledTaskAction -Execute "PowerShell.exe" -Argument "-File D:\Github\goTech007\Luma-Identity\prioritize-admin-tools.ps1"
$trigger = New-ScheduledTaskTrigger -RepetitionInterval (New-TimeSpan -Minutes 5) -RepetitionDuration (New-TimeSpan -Days 365) -At (Get-Date)
$principal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
Register-ScheduledTask -TaskName "MaintainAdminToolPriorities" -Action $action -Trigger $trigger -Principal $principal -Description "Keeps SSH and RDP processes at high priority"
```

### 3. Alternative: Background Script (For Testing)

For immediate testing, run the maintain script in background:

```powershell
Start-Process powershell -ArgumentList "-File D:\Github\goTech007\Luma-Identity\maintain-priorities.ps1" -WindowStyle Hidden
```

## What Gets Prioritized

### High Priority (Admin Access)
- `sshd.exe` - SSH Server
- `mstsc.exe` - Remote Desktop Client
- `rdpclip.exe` - RDP Clipboard
- `TermService` - Terminal Services

### Above Normal (Admin Tools)
- `powershell.exe` - PowerShell
- `cmd.exe` - Command Prompt

### Normal Priority (Website - No Limits)
- `node.exe` - Next.js/Node.js
- `python.exe` - Flask backend
- `nginx.exe` - Nginx web server

## Monitoring

Check if priorities are set correctly:

```powershell
Get-Process sshd, mstsc, node, python | Select-Object Name, Id, PriorityClass | Format-Table
```

You should see:
- `sshd`, `mstsc`: **High**
- `node`, `python`: **Normal**

## Important Notes

1. **No Resource Limits**: Website processes are NOT limited - they still get full CPU/RAM when available
2. **Priority Only**: This only affects CPU scheduling when system is at 100% usage
3. **Temporary**: Process priorities reset when processes restart - that's why we use scheduled tasks
4. **Windows Feature**: This uses Windows' built-in process priority system

## Troubleshooting

### If SSH is still slow:

1. **Check if script is running:**
   ```powershell
   Get-ScheduledTask -TaskName "MaintainAdminToolPriorities"
   ```

2. **Manually set priority:**
   ```powershell
   Get-Process sshd | ForEach-Object { $_.PriorityClass = "High" }
   ```

3. **Check system resources:**
   ```powershell
   Get-Counter "\Processor(_Total)\% Processor Time"
   Get-Counter "\Memory\Available MBytes"
   ```

### If website becomes slow:

- Check if you accidentally limited resources (you shouldn't have)
- Verify website processes are at Normal priority (not BelowNormal or Low)
- Check actual resource usage with Task Manager

## Best Practices

1. **Run scheduled task** - Keeps priorities maintained automatically
2. **Monitor during high load** - Test with 700 users and verify SSH works
3. **Don't set website processes to Low** - Keep them at Normal
4. **Use RDP as backup** - If SSH fails, RDP should still work

## Summary

✅ **What we're doing**: Giving admin tools priority access to CPU  
❌ **What we're NOT doing**: Limiting website resources  
✅ **Result**: SSH/RDP stay responsive, website performance unaffected

