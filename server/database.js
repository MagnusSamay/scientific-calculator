/**
 * SQLite Database Layer (using sql.js - no native bindings)
 * Stores calculation history and conversion records
 */

const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, 'calculations.db');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

let db = null;
let initPromise = null;

async function initDatabase() {
  if (db) return db;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    ensureDataDir();
    const SQL = await initSqlJs();
    const fileExists = fs.existsSync(DB_PATH);
    db = new SQL.Database(fileExists ? fs.readFileSync(DB_PATH) : null);

    db.exec(`
      CREATE TABLE IF NOT EXISTS calculations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        expression TEXT NOT NULL,
        result REAL NOT NULL,
        type TEXT DEFAULT 'expression',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS conversions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        value TEXT NOT NULL,
        from_base TEXT NOT NULL,
        to_base TEXT NOT NULL,
        result TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_calculations_created ON calculations(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_conversions_created ON conversions(created_at DESC);
    `);

    saveToDisk();
    return db;
  })();

  return initPromise;
}

function saveToDisk() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

async function getDb() {
  if (!db) await initDatabase();
  return db;
}

async function saveCalculation(expression, result, type = 'expression') {
  const database = await getDb();
  database.run(
    'INSERT INTO calculations (expression, result, type) VALUES (?, ?, ?)',
    [expression, result, type]
  );
  const row = database.exec('SELECT last_insert_rowid() as id');
  saveToDisk();
  return row[0]?.values[0]?.[0] ?? null;
}

async function saveConversion(value, fromBase, toBase, result) {
  const database = await getDb();
  database.run(
    'INSERT INTO conversions (value, from_base, to_base, result) VALUES (?, ?, ?, ?)',
    [value, fromBase, toBase, result]
  );
  const row = database.exec('SELECT last_insert_rowid() as id');
  saveToDisk();
  return row[0]?.values[0]?.[0] ?? null;
}

function rowToObject(columns, values) {
  return columns.reduce((obj, col, i) => {
    obj[col] = values[i];
    return obj;
  }, {});
}

async function getCalculations(limit = 50, offset = 0) {
  const database = await getDb();
  const l = Math.min(parseInt(limit) || 50, 100);
  const o = Math.max(0, parseInt(offset) || 0);
  const result = database.exec(
    `SELECT * FROM calculations ORDER BY created_at DESC LIMIT ${l} OFFSET ${o}`
  );
  if (!result.length) return [];
  const { columns, values } = result[0];
  return values.map((v) => rowToObject(columns, v));
}

async function getConversions(limit = 50, offset = 0) {
  const database = await getDb();
  const l = Math.min(parseInt(limit) || 50, 100);
  const o = Math.max(0, parseInt(offset) || 0);
  const result = database.exec(
    `SELECT * FROM conversions ORDER BY created_at DESC LIMIT ${l} OFFSET ${o}`
  );
  if (!result.length) return [];
  const { columns, values } = result[0];
  return values.map((v) => rowToObject(columns, v));
}

async function clearHistory() {
  const database = await getDb();
  database.run('DELETE FROM calculations');
  database.run('DELETE FROM conversions');
  saveToDisk();
  return true;
}

module.exports = {
  getDb,
  initDatabase,
  saveCalculation,
  saveConversion,
  getCalculations,
  getConversions,
  clearHistory,
};
