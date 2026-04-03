# Fix MongoDB Authentication Error

## Error: "bad auth : authentication failed"

This means your MongoDB connection string has incorrect credentials.

## Quick Fix Steps

### Step 1: Get Your Connection String from MongoDB Atlas

1. Go to https://cloud.mongodb.com/
2. Log in to your account
3. Select your cluster
4. Click **"Connect"** button
5. Choose **"Connect your application"**
6. Copy the connection string (it looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 2: Update Your .env File

Open your `.env` file and update the `MONGO_URI` line.

**Important:** If your password contains special characters, you MUST URL-encode them:

| Character | URL-Encoded |
|-----------|-------------|
| `@` | `%40` |
| `#` | `%23` |
| `%` | `%25` |
| `/` | `%2F` |
| `:` | `%3A` |
| `?` | `%3F` |
| `&` | `%26` |
| `=` | `%3D` |
| `+` | `%2B` |
| ` ` (space) | `%20` |

**Example:**

If your connection string is:
```
mongodb+srv://myuser:MyP@ss#123@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

And your password is `MyP@ss#123`, you need to encode it:
```
MONGO_URI=mongodb+srv://myuser:MyP%40ss%23123@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### Step 3: Add Database Name (Optional)

If you want to specify a database name, add it after the cluster URL:

```
MONGO_URI=mongodb+srv://myuser:MyP%40ss%23123@cluster0.xxxxx.mongodb.net/aura-shopfront?retryWrites=true&w=majority
```

### Step 4: Verify Database User

1. In MongoDB Atlas, go to **Database Access**
2. Make sure your database user exists
3. If needed, create a new user:
   - Click **"Add New Database User"**
   - Choose **"Password"** authentication
   - Set username and password
   - Set user privileges (at minimum: "Read and write to any database")
   - Click **"Add User"**

### Step 5: Check Network Access

1. In MongoDB Atlas, go to **Network Access**
2. Make sure your IP address is whitelisted, OR
3. Add `0.0.0.0/0` to allow access from anywhere (for development only)

### Step 6: Restart Server

After updating your `.env` file:
1. Stop the server (Ctrl+C)
2. Start it again: `npm start`

## Still Not Working?

### Option 1: Create a New Database User

1. In MongoDB Atlas → Database Access
2. Click **"Add New Database User"**
3. Username: `shopfront-user` (or any name)
4. Password: Create a simple password **without special characters** (e.g., `ShopFront123`)
5. Database User Privileges: **"Read and write to any database"**
6. Click **"Add User"**
7. Update your `.env` with the new credentials

### Option 2: Use a Simple Password

If you're creating a new user, use a password without special characters to avoid encoding issues:
- ✅ Good: `MyPassword123`
- ❌ Avoid: `MyP@ss#123`

## Test Your Connection String

You can test if your connection string works by running:

```bash
node -e "require('mongoose').connect('YOUR_CONNECTION_STRING').then(() => console.log('✅ Connected!')).catch(e => console.error('❌ Error:', e.message))"
```

Replace `YOUR_CONNECTION_STRING` with your actual MONGO_URI value.
