/**
 * Initialize database and tables
 */
require('dotenv').config();
const { initDatabase } = require('../database');

initDatabase().then(() => {
  console.log('Database initialized successfully.');
}).catch((err) => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
