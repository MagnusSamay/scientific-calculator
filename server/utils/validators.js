/**
 * Input validation utilities for security
 */

function sanitizeExpression(expr) {
  if (typeof expr !== 'string') return '';
  // Limit length & strip dangerous chars
  return expr.slice(0, 200).trim().replace(/[<>'"`]/g, '');
}

function isValidBase(base) {
  return ['decimal', 'binary', 'hex'].includes(String(base).toLowerCase());
}

function validateCalculationRequest(body) {
  const { expression } = body || {};
  const expr = sanitizeExpression(expression);
  if (!expr) throw new Error('Expression is required');
  return expr;
}

function validateConversionRequest(body) {
  const { value, fromBase, toBase } = body || {};
  const val = String(value ?? '').trim().slice(0, 100); // Limit length
  if (!val) throw new Error('Value is required');
  if (!isValidBase(fromBase)) throw new Error('Invalid fromBase: must be decimal, binary, or hex');
  if (!isValidBase(toBase)) throw new Error('Invalid toBase: must be decimal, binary, or hex');
  return { value: val, fromBase: fromBase.toLowerCase(), toBase: toBase.toLowerCase() };
}

module.exports = {
  sanitizeExpression,
  isValidBase,
  validateCalculationRequest,
  validateConversionRequest,
};
