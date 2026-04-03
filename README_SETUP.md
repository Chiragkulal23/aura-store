# Setup Instructions

## Backend Server Setup

### 1. Create Environment File

Create a `.env` file in the root directory with the following variables:

```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Backend Server

```bash
npm start
```

Or:

```bash
node server.js
```

The server should start on port 5000 (or the port specified in your `.env` file).

You should see:
```
Connected to MongoDB Atlas
Server running on port 5000
```

### 4. Start the Frontend (in a separate terminal)

```bash
npm run dev
```

The frontend should start on `http://localhost:5173`

## Troubleshooting

### "Unable to connect to server" Error

1. **Check if backend server is running:**
   - Open a terminal and run `npm start`
   - You should see "Server running on port 5000"

2. **Check MongoDB connection:**
   - Make sure your `MONGO_URI` in `.env` is correct
   - The server will exit if MongoDB connection fails

3. **Check API URL:**
   - Frontend expects API at `http://localhost:5000/api`
   - You can set `VITE_API_URL` in frontend `.env` if different

4. **Check CORS:**
   - Make sure `FRONTEND_URL` in backend `.env` matches your frontend URL
   - Default is `http://localhost:5173`

### Common Issues

- **Port already in use:** Change `PORT` in `.env` to a different port (e.g., 5001)
- **MongoDB connection failed:** Check your `MONGO_URI` and network connection
- **JWT_SECRET missing:** Add a JWT secret to your `.env` file
