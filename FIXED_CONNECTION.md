# ✅ Server is Running - Connection Fix Guide

## Current Status

Your server is running correctly:
- ✅ MongoDB connected
- ✅ Server on port 5000
- ✅ Frontend origin set to http://localhost:8080
- ✅ API available at http://localhost:5000/api

## If You Still See "Unable to Connect"

### Step 1: Make Sure Frontend is Running

Check if your frontend dev server is running:
```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:8080/
  ➜  Network: use --host to expose
```

### Step 2: Test the Connection

Open your browser's Developer Console (F12) and check:

1. **Network Tab:**
   - Try to login
   - Look for requests to `http://localhost:5000/api/auth/login`
   - Check if they're failing or succeeding

2. **Console Tab:**
   - Look for any CORS errors
   - Look for any network errors

### Step 3: Verify API URL

The frontend should be using: `http://localhost:5000/api`

To verify, in browser console, run:
```javascript
console.log(import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
```

### Step 4: Common Issues

#### Issue: CORS Error in Browser Console
**Symptom:** Red error in console about CORS policy
**Fix:** 
- Your backend is already configured correctly (FRONTEND_URL=http://localhost:8080)
- Make sure you restarted the backend after setting FRONTEND_URL
- If still failing, check browser console for exact error

#### Issue: Network Error / Failed to Fetch
**Symptom:** "Unable to connect to server" or "Network Error"
**Possible causes:**
1. Frontend dev server not running - Start it with `npm run dev`
2. Backend server stopped - Check the terminal, restart with `npm start`
3. Firewall blocking - Check Windows Firewall settings

#### Issue: 404 Not Found
**Symptom:** API requests return 404
**Fix:**
- Make sure backend server shows "✅ API available at http://localhost:5000/api"
- Check that routes are mounted (should see this in server startup)

### Step 5: Quick Test

Open this URL in your browser:
```
http://localhost:5000/
```

You should see:
```json
{"status":"ok","message":"Aura shopfront backend API"}
```

If you see this, the server is working!

### Step 6: Test Login Endpoint

Open this URL in your browser:
```
http://localhost:5000/api/auth/login
```

You should see a JSON error (this is normal - it means the endpoint is working):
```json
{"message":"Email and password are required"}
```

## Still Not Working?

1. **Check both terminals:**
   - Backend terminal: Should show server running
   - Frontend terminal: Should show Vite dev server running

2. **Check browser console:**
   - Open DevTools (F12)
   - Go to Console tab
   - Try to login
   - Share the exact error message you see

3. **Verify ports:**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:8080
   - Make sure nothing else is using these ports

## Quick Checklist

- [ ] Backend server running (`npm start` shows "Server running")
- [ ] MongoDB connected (shows "Connected to MongoDB Atlas")
- [ ] Frontend dev server running (`npm run dev` shows Vite server)
- [ ] Backend .env has `FRONTEND_URL=http://localhost:8080`
- [ ] Browser can access http://localhost:5000/ (shows JSON response)
- [ ] No firewall blocking ports 5000 or 8080
