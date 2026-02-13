/**
 * REST API Routes for Calculator
 */

const express = require('express');
const router = express.Router();
const { calculate, convertNumber } = require('../utils/calculator');
const {
  validateCalculationRequest,
  validateConversionRequest,
} = require('../utils/validators');
const db = require('../database');

// POST /api/calculate - Evaluate expression
router.post('/calculate', async (req, res) => {
  try {
    const expression = validateCalculationRequest(req.body);
    const result = calculate(expression);
    const id = await db.saveCalculation(expression, result, 'expression');
    res.json({ success: true, result, id });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// POST /api/convert - Convert between number systems
router.post('/convert', async (req, res) => {
  try {
    const { value, fromBase, toBase } = validateConversionRequest(req.body);
    const result = convertNumber(value, fromBase, toBase);
    const id = await db.saveConversion(value, fromBase, toBase, result);
    res.json({ success: true, result, id });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// GET /api/history - Get calculation history
router.get('/history', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = parseInt(req.query.offset) || 0;
    const [calculations, conversions] = await Promise.all([
      db.getCalculations(limit, offset),
      db.getConversions(limit, offset),
    ]);
    res.json({
      success: true,
      calculations,
      conversions,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Something went wrong.' });
  }
});

// DELETE /api/history - Clear all history
router.delete('/history', async (req, res) => {
  try {
    await db.clearHistory();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Something went wrong.' });
  }
});

// Health check - minimal info (no internal details)
router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = router;
