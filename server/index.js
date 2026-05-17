/**
 * server/index.js
 * Entry point for the Layout Agent Express server.
 * Loads environment variables, sets up middleware, and mounts routes.
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRouter from './routes/chat.js';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ─────────────────────────────────────────────────────────────

// Allow requests from the Vite dev server (or production client origin)
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  })
);

// Parse JSON request bodies (max 5 MB to handle large layout JSON)
app.use(express.json({ limit: '5mb' }));

// ─── Routes ─────────────────────────────────────────────────────────────────

// Health-check endpoint – useful for smoke-tests and uptime monitors
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// All chat / AI interactions live under /api
app.use('/api', chatRouter);

// ─── 404 & Error Handlers ────────────────────────────────────────────────────

// Catch-all 404 for unknown routes
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler – catches any errors thrown by route handlers
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

// ─── Start Server ────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚀 Layout Agent server running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health\n`);
});
