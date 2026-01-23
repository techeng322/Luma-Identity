# VPS Scaling Guide for 700 Concurrent Users

## Current Setup
- **CPU**: 4 cores @ 2.2GHz
- **RAM**: 8GB
- **Network**: 1 Gbps
- **Applications**: Next.js + Flask + PostgreSQL + Nginx

## How to Monitor

### 1. Run Monitoring Script
```powershell
.\monitor-vps-resources.ps1
```

### 2. Continuous Monitoring (Every 30 seconds)
```powershell
while ($true) {
    Clear-Host
    .\monitor-vps-resources.ps1
    Start-Sleep -Seconds 30
}
```

### 3. Windows Task Manager
- Press `Ctrl+Shift+Esc`
- Check CPU, Memory, and Network tabs
- Monitor during peak usage

## When to Scale

### Scale RAM if:
- Memory usage consistently > 85%
- Available RAM < 1GB during peak
- System starts swapping to disk
- **Upgrade to**: 16GB RAM

### Scale CPU if:
- CPU usage consistently > 80%
- Response times slow during peak
- Processes queuing
- **Upgrade to**: 6-8 cores or higher frequency

### Scale Both if:
- Both CPU and RAM hitting limits
- Website becomes unresponsive
- **Upgrade to**: 8 cores + 16GB RAM

## Optimization Before Scaling

### 1. Check Current Optimizations
- ✅ PM2 cluster mode (using all CPUs)
- ✅ Nginx connection pooling
- ✅ Database connection pooling (50 connections)
- ✅ Rate limiting configured

### 2. Additional Optimizations

**Reduce Memory Usage:**
```javascript
// In next.config.js - already optimized
output: 'standalone'
```

**Optimize Database:**
- Check PostgreSQL `max_connections` (should be 100+)
- Enable query caching if possible

**Nginx Optimizations:**
- Already configured with connection limits
- Consider increasing `worker_processes` if more CPUs available

## Monitoring During Token Launch

### Before Launch:
1. Run monitoring script
2. Note baseline CPU/RAM usage
3. Test with load testing tool (k6)

### During Launch:
1. Monitor every 5-10 minutes
2. Watch for:
   - CPU spikes > 90%
   - Memory usage > 90%
   - Response time increases
   - Error rates

### After Launch:
1. Review peak usage
2. Determine if scaling needed
3. Plan for next launch

## Quick Scaling Options

### Cloudzy (Your Provider)
1. **Upgrade RAM**: 8GB → 16GB (usually instant)
2. **Upgrade CPU**: Add 2-4 more cores
3. **Vertical Scaling**: Upgrade entire plan

### Cost Considerations
- Monitor first - you might not need to scale
- Scale only if consistently hitting limits
- Consider auto-scaling if available

## Emergency Actions

### If Website Becomes Slow:
1. **Check resources**: Run monitoring script
2. **Restart services**: `pm2 restart all`
3. **Clear caches**: If using Redis/caching
4. **Scale immediately**: If resources maxed out

### If VPS Becomes Unresponsive:
1. **Use RDP** (should still work with priority script)
2. **Restart VPS** (last resort)
3. **Contact support** for immediate scaling

## Expected Resource Usage (700 Users)

### Normal Operation:
- **CPU**: 40-60% (should be fine)
- **RAM**: 5-7GB (8GB should handle)
- **Network**: 200-500 Mbps (1 Gbps is plenty)

### Peak Load:
- **CPU**: 70-85% (concerning if sustained)
- **RAM**: 7-8GB (critical if > 8GB)
- **Network**: 500-800 Mbps (still OK)

## Decision Matrix

| CPU Usage | RAM Usage | Action |
|-----------|-----------|--------|
| < 60% | < 70% | ✅ No scaling needed |
| 60-80% | 70-85% | ⚠️ Monitor closely |
| > 80% | > 85% | 🔴 Scale immediately |

## Summary

1. **Monitor first** - Use the script to check actual usage
2. **Test with load** - Run k6 tests before launch
3. **Scale if needed** - Only if consistently hitting limits
4. **Optimize first** - Make sure all optimizations are in place

Your current setup (4 CPU, 8GB RAM) should handle 700 users, but monitor closely during the token launch to see if scaling is needed.

