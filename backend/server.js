const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Strict CORS allowlist (no wildcard '*')
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'https://fue4hzjfk9.preview.c35.airoapp.ai',
  'https://yaslogisticsksa.com',
  'https://www.yaslogisticsksa.com',
];

const envAllowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([...DEFAULT_ALLOWED_ORIGINS, ...envAllowedOrigins]);

app.use((req, res, next) => {
  const requestHost = (req.get('x-forwarded-host') || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., curl, server-to-server, same-origin GET)
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.trim().replace(/\/+$/, '');

      if (allowedOrigins.has(normalizedOrigin)) {
        return callback(null, true);
      }

      // Allow same-origin requests behind GoDaddy/cPanel reverse proxy
      try {
        const originHost = new URL(normalizedOrigin).host.toLowerCase();
        if (requestHost && originHost === requestHost) {
          return callback(null, true);
        }
      } catch {
        // Malformed Origin header falls through to rejection
      }

      const err = new Error(`Origin not allowed by CORS: ${normalizedOrigin}`);
      err.status = 403;
      return callback(err);
    },
    credentials: true,
  })(req, res, next);
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// API health-check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'YAS Logistics KSA API',
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// Unknown API routes return JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Serve built React frontend in production when frontend/dist is present
const frontendDistPath = path.resolve(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'YAS Logistics KSA API',
      environment: NODE_ENV,
      message: 'Backend is running. Upload frontend/dist or serve the frontend separately.',
    });
  });
}

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    status: 'error',
    message: NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

app.listen(PORT, HOST, () => {
  console.log(`YAS Logistics KSA API running on http://${HOST}:${PORT} (${NODE_ENV})`);
});
