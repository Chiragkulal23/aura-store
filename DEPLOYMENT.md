# 🚀 Render Deployment Guide

Complete guide to deploy your **Aura Shopfront** full-stack e-commerce app on Render.

## 📋 Prerequisites

- ✅ Render account ([sign up](https://render.com))
- ✅ MongoDB Atlas account (already configured)
- ✅ Git repository (GitHub/GitLab/Bitbucket)

---

## 🎯 Deployment Strategy

**Single Web Service** approach:
- Backend (Express) + Frontend (React build) served together
- One Render service handles both API and static files
- Socket.io real-time features work seamlessly

---

## 📝 Step-by-Step Deployment

### **Step 1: Prepare Your Repository**

Ensure your code is pushed to GitHub/GitLab/Bitbucket:

```bash
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

---

### **Step 2: Create New Web Service on Render**

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"Web Service"**
3. Connect your repository (GitHub/GitLab/Bitbucket)
4. Select your repository: `aura-shopfront`

---

### **Step 3: Configure Build Settings**

**Service Name:** `aura-shopfront` (or your preferred name)

**Environment:** `Node`

**Region:** Choose closest to your users (e.g., `Oregon (US West)`)

**Branch:** `main` (or your default branch)

**Root Directory:** Leave empty (root of repo)

**Build Command:**
```bash
npm install && npm run build
```

**Start Command:**
```bash
npm start
```

**Instance Type:** `Starter` (free tier) or `Standard` (recommended for production)

---

### **Step 4: Set Environment Variables**

Click **"Environment"** tab and add these variables:

#### **Required Variables:**

| Key | Value | Description |
|-----|-------|-------------|
| `NODE_ENV` | `production` | Production mode |
| `PORT` | `10000` | Render assigns port dynamically (use `10000` or `$PORT`) |
| `MONGO_URI` | `mongodb+srv://...` | Your MongoDB Atlas connection string |
| `MONGO_DB_NAME` | `aura_shopfront` | Your database name (optional) |
| `JWT_SECRET` | `your-secret-key` | Random secure string (keep it secret!) |
| `FRONTEND_URL` | `https://your-app.onrender.com` | Your Render service URL (auto-set after deploy) |

#### **Frontend API URL (Optional):**

The app is configured to use **relative paths** (`/api`) in production, so `VITE_API_URL` is **not required**.

However, if you want to set it explicitly:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://aura-shopfront.onrender.com/api` |

**Note:** Only add this if you need to override the default behavior. The app will work without it using relative paths.

---

### **Step 5: Deploy**

1. Click **"Create Web Service"**
2. Render will:
   - Install dependencies (`npm install`)
   - Build frontend (`npm run build`)
   - Start server (`npm start`)
3. Wait 5-10 minutes for first build
4. Your app will be live at: `https://your-app.onrender.com`

---

## 🔧 Post-Deployment Configuration

### **Update VITE_API_URL After First Deploy**

1. Once deployed, copy your Render URL (e.g., `https://aura-shopfront.onrender.com`)
2. Go to **Environment** tab
3. Add/Update: `VITE_API_URL` = `https://aura-shopfront.onrender.com/api`
4. Click **"Save Changes"** → Render will rebuild automatically

### **MongoDB Atlas Network Access**

Ensure MongoDB Atlas allows Render's IPs:

1. Go to MongoDB Atlas → **Network Access**
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (`0.0.0.0/0`) for development
   - Or add Render's specific IPs if you prefer (less secure but more restrictive)

---

## ✅ Verify Deployment

### **Test Your Deployed App:**

1. **Homepage:** `https://your-app.onrender.com`
2. **API Health:** `https://your-app.onrender.com/api` → Should return `{ status: 'ok', message: 'Aura shopfront backend API' }`
3. **Admin Login:**
   - Go to `/login`
   - Email: `admin@admin.com`
   - Password: `admin`
   - Should redirect to `/admin`

### **Check Real-Time Features:**

1. Open admin dashboard
2. Place an order from another browser/device
3. Order should appear **instantly** in admin dashboard (no refresh)

---

## 🐛 Troubleshooting

### **Build Fails:**

**Error:** `Cannot find module 'xyz'`
- **Fix:** Ensure all dependencies are in `package.json` (not just `devDependencies`)

**Error:** `Build command failed`
- **Fix:** Check build logs in Render dashboard → Look for specific error

### **App Crashes on Start:**

**Error:** `MONGO_URI is not defined`
- **Fix:** Double-check environment variables are set correctly

**Error:** `Port already in use`
- **Fix:** Ensure `PORT` env var is set to `10000` or use `$PORT` (Render's dynamic port)

### **Frontend Can't Connect to API:**

**Error:** `Network Error` or `CORS error`
- **Fix:** 
  1. Verify `VITE_API_URL` is set to `https://your-app.onrender.com/api`
  2. Rebuild after adding `VITE_API_URL`
  3. Check browser console for exact error

### **Socket.io Not Working:**

**Error:** WebSocket connection fails
- **Fix:** Render supports WebSockets automatically. Ensure:
  1. `FRONTEND_URL` matches your Render service URL
  2. Socket.io client connects to same domain (no CORS issues)

---

## 🔐 Security Checklist

- ✅ `JWT_SECRET` is a strong random string (use `openssl rand -base64 32`)
- ✅ MongoDB Atlas has strong password
- ✅ Network Access configured correctly
- ✅ `NODE_ENV=production` is set
- ✅ Don't commit `.env` file to Git

---

## 📊 Environment Variables Summary

```bash
# Required
NODE_ENV=production
PORT=10000
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/?appName=Cluster0
MONGO_DB_NAME=aura_shopfront
JWT_SECRET=your-random-secret-key-here
FRONTEND_URL=https://your-app.onrender.com

# Frontend API (add after first deploy)
VITE_API_URL=https://your-app.onrender.com/api
```

---

## 🚀 Quick Deploy Checklist

- [ ] Code pushed to Git repository
- [ ] Render account created
- [ ] New Web Service created
- [ ] Build command: `npm install && npm run build`
- [ ] Start command: `npm start`
- [ ] Environment variables set (all 6 required ones)
- [ ] Service deployed successfully
- [ ] `VITE_API_URL` added and rebuilt
- [ ] Tested homepage, API, login, admin dashboard
- [ ] Real-time features tested

---

## 💡 Pro Tips

1. **Free Tier Limits:**
   - Service spins down after 15 min inactivity
   - First request after spin-down takes ~30 seconds
   - Upgrade to **Starter** ($7/month) for always-on service

2. **Custom Domain:**
   - Go to **Settings** → **Custom Domain**
   - Add your domain and follow DNS instructions

3. **Auto-Deploy:**
   - Render auto-deploys on `git push` to main branch
   - Disable in **Settings** if needed

4. **Logs:**
   - View real-time logs in Render dashboard
   - Useful for debugging production issues

5. **Health Checks:**
   - Render automatically checks `/` endpoint
   - Your app serves React app on `/` in production ✅

---

## 📞 Support

- **Render Docs:** https://render.com/docs
- **Render Support:** https://render.com/support
- **MongoDB Atlas:** https://www.mongodb.com/docs/atlas

---

## 🎉 You're Done!

Your e-commerce app is now live on Render! 🚀

**Admin Access:**
- URL: `https://your-app.onrender.com/admin`
- Email: `admin@admin.com`
- Password: `admin`
