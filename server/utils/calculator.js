/**
 * Advanced Scientific Calculator Engine
 * Uses mathjs for safe expression evaluation
 * Supports: basic ops, scientific functions, binary/hex/decimal conversions
 */

const { create, all } = require('mathjs');

const math = create(all);

/**
 * Calculate mathematical expression safely using mathjs
 */
function calculate(expression) {
  let expr = String(expression).replace(/\s+/g, '');

  if (!expr || expr.length > 200) throw new Error('Invalid input');

  // Replace common symbols for compatibility
  expr = expr.replace(/√/g, 'sqrt').replace(/π/g, 'pi');
  expr = expr.replace(/\bmod\b/gi, 'mod');
  expr = expr.replace(/\^/g, '^');

  // Convert n! to factorial(n) for mathjs
  expr = expr.replace(/(\d+(?:\.\d+)?)\s*!/g, (_, n) => `factorial(${n})`);

  try {
    const result = math.evaluate(expr);
    const num = Number(result);
    if (typeof num !== 'number' || !isFinite(num)) {
      throw new Error('Invalid result');
    }
    return num;
  } catch (e) {
    throw new Error('Calculation error: ' + (e.message || 'Invalid expression'));
  }
}

/**
 * Number system conversions
 */
function decimalToBinary(num) {
  const n = Math.floor(Number(num));
  if (isNaN(n) || n < 0) throw new Error('Invalid decimal input');
  return n.toString(2);
}

function decimalToHex(num) {
  const n = Math.floor(Number(num));
  if (isNaN(n) || n < 0) throw new Error('Invalid decimal input');
  return n.toString(16).toUpperCase();
}

function binaryToDecimal(bin) {
  const str = String(bin).replace(/^0b/, '').replace(/\s/g, '');
  if (!/^[01]+$/.test(str)) throw new Error('Invalid binary input');
  return parseInt(str, 2);
}

function hexToDecimal(hex) {
  const str = String(hex).replace(/^0x/, '').replace(/\s/g, '');
  if (!/^[0-9A-Fa-f]+$/.test(str)) throw new Error('Invalid hexadecimal input');
  return parseInt(str, 16);
}

function convertNumber(value, fromBase, toBase) {
  let decimal;
  if (fromBase === 'decimal') decimal = parseFloat(value);
  else if (fromBase === 'binary') decimal = binaryToDecimal(value);
  else if (fromBase === 'hex') decimal = hexToDecimal(value);
  else throw new Error('Invalid fromBase');

  if (isNaN(decimal)) throw new Error('Invalid number');

  if (toBase === 'decimal') return String(decimal);
  if (toBase === 'binary') return decimal.toString(2);
  if (toBase === 'hex') return decimal.toString(16).toUpperCase();
  return String(decimal);
}

module.exports = {
  calculate,
  decimalToBinary,
  decimalToHex,
  binaryToDecimal,
  hexToDecimal,
  convertNumber,
};
