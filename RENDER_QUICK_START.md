# 🚀 Render Quick Deploy Guide

**Fast deployment checklist for Render.**

## ⚡ Quick Steps

### 1. Push to Git
```bash
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

### 2. Create Web Service on Render

1. Go to [dashboard.render.com](https://dashboard.render.com)
2. **New +** → **Web Service**
3. Connect repo → Select `aura-shopfront`

### 3. Build Settings

- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment:** `Node`

### 4. Environment Variables (Required)

Add these in Render dashboard → **Environment** tab:

```bash
NODE_ENV=production
PORT=10000
MONGO_URI=mongodb+srv://your-connection-string
MONGO_DB_NAME=aura_shopfront
JWT_SECRET=your-random-secret-key
FRONTEND_URL=https://your-app.onrender.com
```

**Note:** Set `FRONTEND_URL` after first deploy (use your Render URL).

### 5. Deploy!

Click **"Create Web Service"** and wait ~5-10 minutes.

---

## ✅ After First Deploy

1. Copy your Render URL (e.g., `https://aura-shopfront.onrender.com`)
2. Update `FRONTEND_URL` in environment variables
3. **Optional:** Add `VITE_API_URL=https://your-app.onrender.com/api` (not required - uses relative path `/api` automatically)

---

## 🎯 Your App URL

After deployment, your app will be live at:
- **Homepage:** `https://your-app.onrender.com`
- **Admin:** `https://your-app.onrender.com/admin`
- **API:** `https://your-app.onrender.com/api`

**Admin Login:**
- Email: `admin@admin.com`
- Password: `admin`

---

## 📝 Full Guide

See `DEPLOYMENT.md` for detailed instructions and troubleshooting.
