# Quick Start Guide - Fix "Unable to connect to server"

## Step 1: Create .env file

Create a file named `.env` in the root directory (`d:\lovable project\aura-shopfront\.env`) with:

```env
MONGO_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/database?retryWrites=true&w=majority
JWT_SECRET=your-secret-key-here-make-it-long-and-random
PORT=5000
FRONTEND_URL=http://localhost:5173
```

**Important:**
- Replace `MONGO_URI` with your actual MongoDB Atlas connection string
- Replace `JWT_SECRET` with a random string (e.g., use: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

## Step 2: Start the Backend Server

Open a terminal in the project directory and run:

```bash
npm start
```

You should see:
```
🔄 Connecting to MongoDB Atlas...
✅ Connected to MongoDB Atlas
✅ Server running on port 5000
✅ API available at http://localhost:5000/api
```

## Step 3: Start the Frontend (in another terminal)

```bash
npm run dev
```

## Troubleshooting

### If you see "MONGO_URI is not defined":
- Make sure you created the `.env` file in the root directory
- Check that the file is named exactly `.env` (not `.env.txt` or `env`)

### If MongoDB connection fails with "bad auth : authentication failed":

**Common causes:**
1. **Wrong username or password** - Double-check your MongoDB Atlas database user credentials
2. **Special characters in password** - If your password has special characters like `@`, `#`, `%`, etc., they need to be URL-encoded:
   - `@` becomes `%40`
   - `#` becomes `%23`
   - `%` becomes `%25`
   - `/` becomes `%2F`
   - `:` becomes `%3A`
   - `?` becomes `%3F`
   - `&` becomes `%26`
   - `=` becomes `%3D`
   - `+` becomes `%2B`
   - ` ` (space) becomes `%20`

**Example:**
If your password is `MyP@ss#123`, the connection string should be:
```
MONGO_URI=mongodb+srv://username:MyP%40ss%23123@cluster.mongodb.net/database?retryWrites=true&w=majority
```

**How to get the correct connection string:**
1. Go to MongoDB Atlas (https://cloud.mongodb.com/)
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your actual database user password (URL-encode special characters)
6. Replace `<database>` with your database name (or remove it if using default)

**Other checks:**
- Make sure your IP is whitelisted in MongoDB Atlas (Network Access)
- Verify the database user exists and has the correct password
- Check that the cluster is running (not paused)

### If port 5000 is already in use:
- Change `PORT=5001` in your `.env` file
- Update frontend `.env` with `VITE_API_URL=http://localhost:5001/api`
