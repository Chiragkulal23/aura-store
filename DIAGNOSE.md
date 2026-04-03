# Diagnose "Unable to Connect to Server" Issue

## Quick Diagnosis Steps

### Step 1: Check if Server is Running

Open a terminal and run:
```bash
npm start
```

**What to look for:**
- ✅ `✅ Connected to MongoDB Atlas` - MongoDB connected successfully
- ✅ `✅ Server running on port 5000` - Server started successfully
- ❌ Any error messages about MongoDB or missing environment variables

### Step 2: Test Server Endpoints

Open a browser or use curl to test:

1. **Test root endpoint:**
   ```
   http://localhost:5000/
   ```
   Should return: `{"status":"ok","message":"Aura shopfront backend API"}`

2. **Test API endpoint:**
   ```
   http://localhost:5000/api/auth/login
   ```
   Should return a JSON response (even if it's an error about missing credentials)

### Step 3: Check Frontend Configuration

1. **Check what port your frontend is running on:**
   - Look at the terminal where you ran `npm run dev`
   - It should show something like: `Local: http://localhost:5173/`

2. **Check if frontend .env file exists:**
   - Create `.env` in the root directory (same level as `package.json`)
   - Add: `VITE_API_URL=http://localhost:5000/api`
   - **Important:** Restart the frontend dev server after creating/updating `.env`

### Step 4: Check Backend .env File

Make sure your backend `.env` file has:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

**Important:** 
- `FRONTEND_URL` must match the port your frontend is actually running on
- If your frontend runs on port 8080, change `FRONTEND_URL=http://localhost:8080`

### Step 5: Common Issues

#### Issue: "Route not found: /api"
**Cause:** Server started but MongoDB connection failed, or routes not mounted
**Fix:** 
- Check MongoDB connection in server logs
- Make sure `.env` file exists and has correct `MONGO_URI`
- Restart the server

#### Issue: CORS errors in browser console
**Cause:** `FRONTEND_URL` in backend `.env` doesn't match actual frontend URL
**Fix:** 
- Check what port your frontend is running on
- Update `FRONTEND_URL` in backend `.env` to match
- Restart backend server

#### Issue: "Network Error" or "Unable to connect"
**Cause:** Backend server not running or wrong API URL
**Fix:**
- Make sure backend server is running (`npm start`)
- Check frontend `.env` has correct `VITE_API_URL`
- Restart frontend dev server after changing `.env`

### Step 6: Verify Everything Works

1. **Backend running:** ✅ See "Server running on port 5000"
2. **MongoDB connected:** ✅ See "Connected to MongoDB Atlas"
3. **Frontend running:** ✅ See Vite dev server URL
4. **Test login:** Try logging in - should get proper error message (not "unable to connect")

## Still Not Working?

Run the test script:
```bash
node test-server.js
```

This will test all endpoints and show you exactly what's working and what's not.
