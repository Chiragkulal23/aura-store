import http from 'http';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { existsSync } from 'fs';

import apiRouter from './routes/index.js';
import { errorHandler, notFoundHandler, apiNotFoundHandler } from './middleware/errorMiddleware.js';
import { initSockets } from './sockets/index.js';
import { connectDB } from './config/db.js';
import { ensureAdminUser } from './scripts/ensureAdmin.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';
const FRONTEND_URL = process.env.FRONTEND_URL;

// Frontend build (React/Vite)
const distPath = path.join(__dirname, 'dist');
const indexPath = path.join(distPath, 'index.html');
const hasFrontendBuild = existsSync(indexPath);

// Check for required environment variables
if (!process.env.MONGO_URI) {
  console.error('❌ ERROR: MONGO_URI is not defined in environment variables');
  console.error('Please create a .env file with MONGO_URI, JWT_SECRET, and other required variables.');
  console.error('See README_SETUP.md for instructions.');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('❌ ERROR: JWT_SECRET is not defined in environment variables');
  console.error('Please add JWT_SECRET to your .env file.');
  process.exit(1);
}

if (!FRONTEND_URL) {
  console.error('❌ ERROR: FRONTEND_URL is required.');
  console.error('Example: FRONTEND_URL=https://your-frontend-domain');
  process.exit(1);
}

// CORS (use FRONTEND_URL)
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

// JSON parsing middleware
app.use(express.json());

// Logging middleware
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// API routes
app.use('/api', apiRouter);

// 404 handler for unknown API routes
app.use('/api', apiNotFoundHandler);

// Root route:
// - If frontend build exists, serve the website.
// - Otherwise, show a simple backend success message.
app.get('/', (_req, res) => {
  if (hasFrontendBuild) return res.sendFile(indexPath);
  return res.type('text').send('Backend is running successfully');
});

// Serve frontend build if present (React/Vite)
if (hasFrontendBuild) {
  app.use(
    express.static(distPath, {
      maxAge: isProduction ? '1y' : 0,
      etag: true,
    })
  );

  // SPA wildcard: serve index.html for client-side routes
  app.get('*', (_req, res) => {
    res.sendFile(indexPath);
  });
} else {
  // No frontend build: return 404 JSON for unknown non-API routes
  app.use(notFoundHandler);
}

// Error handler (must be last - handles errors from all routes)
app.use(errorHandler);

// Connect to MongoDB first, then start server
async function startServer() {
  try {
    await connectDB();
    await ensureAdminUser();

    initSockets(server, FRONTEND_URL);

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`✅ Server running on port ${PORT}`);
      if (isProduction) {
        console.log(`✅ Production mode: Serving frontend + API`);
      } else {
        console.log(`✅ API available at /api`);
        console.log(`✅ Frontend URL (CORS): ${FRONTEND_URL}`);
      }
      console.log(`✅ Admin login: admin@admin.com / admin → then go to /admin`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();

