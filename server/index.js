/**
 * Scientific Calculator Pro - Server
 * Secured Express API with SQLite database
 */

require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const calculationsRouter = require('./routes/calculations');
const db = require('./database');

const PORT = process.env.PORT || 3000;
const app = express();

// Security: Helmet - secure headers (XSS, clickjacking, etc.)
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline styles/scripts for simple app
}));

// Security: Rate limit - prevent abuse & DoS (100 requests per 15 min per IP)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, error: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// CORS: Restrict origins - set ALLOWED_ORIGINS in .env for production (comma-separated)
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:' + (PORT || 3000), 'http://127.0.0.1:' + (PORT || 3000)];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) cb(null, true);
    else cb(null, false);
  },
}));

// Body parser - strict limit
app.use(express.json({ limit: '1kb' }));

// Static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// API routes
app.use('/api', calculationsRouter);

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Error handler - never expose stack traces or internal details
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: 'Something went wrong.' });
});

async function start() {
  await db.initDatabase();
  app.listen(PORT, () => {
    console.log(`Calculator running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
