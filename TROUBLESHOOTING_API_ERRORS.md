# Troubleshooting API Errors

## Issue: ERR_EMPTY_RESPONSE on /api/v1/calls

### Symptoms

- Console shows: `Failed to load resource: net::ERR_EMPTY_RESPONSE :3002/api/v1/calls`
- `[API Error] GET /api/v1/calls?page=1&pageSize=20`
- Calls Library fails to load

### Root Causes

1. **BFF Not Running**

   - BFF service on port 3002 is not started
   - Check: `docker-compose ps` or verify BFF process

2. **BFF Crashed or Unhealthy**

   - BFF started but crashed
   - Check BFF logs for errors

3. **Port Conflict**

   - Another service using port 3002
   - BFF can't bind to port

4. **Network Issue**
   - Frontend can't reach BFF
   - CORS or firewall blocking

### Solutions

#### Solution 1: Verify BFF is Running

```bash
# Check if BFF container is running
docker-compose ps

# Check BFF logs
docker-compose logs aqua-bff

# Or if running separately
cd aqua-bff
npm run dev
```

**Expected**: BFF should be running on `http://localhost:3002`

#### Solution 2: Check BFF Health

```bash
# Test BFF health endpoint
curl http://localhost:3002/health

# Should return:
# {"status":"ok","timestamp":"...","version":"1.0.0","dependencies":{...}}
```

#### Solution 3: Verify Environment Variables

Check frontend `.env` file:

```bash
# Should have:
VITE_API_BASE_URL=http://localhost:3002
```

#### Solution 4: Check Port Availability

```bash
# Check if port 3002 is in use
lsof -i :3002
# or
netstat -an | grep 3002

# If port is taken, either:
# 1. Stop the conflicting service
# 2. Change BFF port in docker-compose.yml
```

#### Solution 5: Restart Services

```bash
# Stop all services
docker-compose down

# Start fresh
docker-compose up --build

# Or restart just BFF
docker-compose restart aqua-bff
```

### Quick Diagnostic Steps

1. **Check BFF Status**:

   ```bash
   curl http://localhost:3002/health
   ```

2. **Check Frontend Config**:

   - Verify `VITE_API_BASE_URL` in `.env` or environment
   - Should be `http://localhost:3002`

3. **Check Browser Network Tab**:

   - Open DevTools → Network tab
   - Try loading Calls Library
   - Check the failed request:
     - Status code?
     - Response body?
     - Request URL correct?

4. **Check BFF Logs**:
   ```bash
   docker-compose logs -f aqua-bff
   ```
   - Look for errors when request comes in
   - Check for connection issues

### Common Error Patterns

#### Pattern 1: BFF Not Started

```
Error: ERR_EMPTY_RESPONSE
Solution: Start BFF service
```

#### Pattern 2: BFF Crashed

```
Error: ERR_EMPTY_RESPONSE
BFF logs show: Error: Cannot find module...
Solution: Check BFF dependencies, run npm install in aqua-bff/
```

#### Pattern 3: Port Conflict

```
Error: ERR_EMPTY_RESPONSE
Port 3002 already in use
Solution: Free port 3002 or change BFF port
```

#### Pattern 4: JSON Server Not Running

```
Error: ERR_EMPTY_RESPONSE
BFF can't connect to JSON Server
Solution: Start JSON Server (docker-compose should handle this)
```

### Verification

Once fixed, you should see:

- ✅ Calls Library loads successfully
- ✅ No ERR_EMPTY_RESPONSE errors
- ✅ API calls return data in Network tab
- ✅ Performance logs continue to work (as shown in your screenshot)

---

## Performance Monitoring Status

**Good News**: Your screenshot shows performance monitoring is working correctly! ✅

- `[Performance] calls-library navigation: 32ms` ✅
- `[Performance] calls-library navigation: 9ms` ✅
- `[Performance] calls-library navigation: 3ms` ✅

All times are well under the 2000ms target, which is excellent!

The errors are separate API connectivity issues, not related to the performance monitoring implementation.

---

## Quick Fix for ERR_EMPTY_RESPONSE

Since BFF is running and healthy, try these in order:

### Fix 1: Hard Refresh Browser ⭐ **TRY THIS FIRST**

```
Ctrl+Shift+R (Windows/Linux)
Cmd+Shift+R (Mac)
```

This clears cached failed requests. This is the most common fix.

### Fix 2: Clear Browser Cache

- Open DevTools → Application → Clear Storage → Clear site data
- Or: Settings → Privacy → Clear browsing data
- Then hard refresh again

### Fix 3: Check Browser Network Tab

1. Open DevTools → Network tab
2. **Clear network log** (trash icon)
3. Try loading Calls Library
4. Click on the failed `/api/v1/calls` request
5. Check:
   - **Status**: What HTTP status code? (ERR_EMPTY_RESPONSE shows as "(failed)")
   - **Response**: Any response body?
   - **Headers**: Are CORS headers present?
   - **Request URL**: Is it `http://localhost:3002/api/v1/calls?page=1&pageSize=20`?

### Fix 4: Verify BFF is Accessible from Browser

Open a new browser tab and navigate to:

```
http://localhost:3002/health
```

You should see: `{"status":"ok","timestamp":"...","version":"1.0.0",...}`

If this fails, the BFF might not be accessible from your browser (firewall/proxy issue).

### Fix 5: Restart All Services

```bash
docker-compose restart
# Wait 30 seconds for services to be healthy
# Then refresh browser
```

### Fix 6: Check Frontend Environment (if running locally)

If running frontend locally (not in Docker):

```bash
# Check .env file has correct URL
cat .env | grep VITE_API_BASE_URL
# Should be: VITE_API_BASE_URL=http://localhost:3002

# Restart frontend dev server
npm run dev
```

### Fix 7: Check for Port Conflicts

```bash
# Check if port 3002 is actually in use
lsof -i :3002
# or
netstat -an | grep 3002

# If nothing shows, BFF might not be binding correctly
```

## Next Steps

1. **Fix API Connection** (see solutions above)
2. **Once API works**, test Statistics score source detection:
   - Create a score override
   - Check Statistics page for source badge update
3. **Continue performance testing** once Calls Library loads

---

**Note**: The performance monitoring logs you're seeing (32ms, 9ms, etc.) indicate the fix is working correctly. The API errors are a separate infrastructure issue that needs to be resolved.

**Status Check**: ✅ BFF is running and responding correctly (tested with curl). The issue is likely browser-side caching or network configuration.

---

## Recent Improvements

**Error Handling Enhanced** (just now):

- Added specific handling for `ERR_EMPTY_RESPONSE` errors
- Improved error messages to show the full URL and baseURL
- Better logging in console to help diagnose connection issues

The improved error handling will now show more detailed information in the console, including:

- Full request URL (baseURL + path)
- Error code
- Base URL configuration

This will help identify if the issue is with URL construction or actual connectivity.
