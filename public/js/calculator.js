/**
 * Scientific Calculator Pro - Frontend
 * Handles UI, API calls, number conversions
 */

const API_BASE = window.location.origin + '/api';

// Safe fetch + JSON parse (handles empty/invalid responses)
async function apiFetch(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    const isHtml = text.trim().startsWith('<');
    throw new Error(
      isHtml || !text
        ? 'Server not running. Start with: npm start'
        : 'Invalid server response'
    );
  }
  return { res, data };
}

// State
let expression = '0';
let angleMode = 'deg'; // deg or rad
let lastResult = null;

// DOM refs
const elExpression = document.getElementById('expression');
const elResult = document.getElementById('result');
const elAngleMode = document.getElementById('angleMode');
const elHistoryList = document.getElementById('historyList');
const elConvertValue = document.getElementById('convertValue');
const elConvertFrom = document.getElementById('convertFrom');
const elConvertTo = document.getElementById('convertTo');
const elConvertResult = document.getElementById('convertResult');

// Deg to Rad conversion
function toRad(deg) {
  return (deg * Math.PI) / 180;
}

// Format display number
function formatDisplay(num) {
  if (num === null || num === undefined) return '0';
  if (typeof num === 'string') return num.length > 25 ? num.slice(0, 25) + '…' : num;
  const n = Number(num);
  if (!isFinite(n)) return 'Error';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e10 || (abs < 1e-6 && abs > 0)) {
    return n.toExponential(6);
  }
  const s = n.toString();
  return s.length > 12 ? n.toPrecision(10) : s;
}

// Update display
function updateDisplay() {
  elExpression.textContent = expression || '0';
  elResult.textContent = formatDisplay(lastResult);
  elAngleMode.textContent = angleMode.toUpperCase();
}

// Wrap trig args for deg/rad
function wrapTrig(expr, fn) {
  if (angleMode === 'deg') {
    return `${fn}((${expr}) * Math.PI / 180)`;
  }
  return `${fn}(${expr})`;
}

// Convert expression for server (replace trig with deg-aware)
function prepareExpression(expr) {
  let out = expr
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');

  if (angleMode === 'deg') {
    out = out
      .replace(/sin\(([^)]+)\)/g, (_, x) => `sin((${x})*pi/180)`)
      .replace(/cos\(([^)]+)\)/g, (_, x) => `cos((${x})*pi/180)`)
      .replace(/tan\(([^)]+)\)/g, (_, x) => `tan((${x})*pi/180)`);
  }

  return out;
}

// Calculate via API
async function doCalculate() {
  const prepared = prepareExpression(expression);
  if (!prepared || prepared === '0') return;

  try {
    const { data } = await apiFetch(`${API_BASE}/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expression: prepared }),
    });

    if (data.success) {
      lastResult = data.result;
      expression = formatDisplay(data.result);
      updateDisplay();
      loadHistory();
    } else {
      lastResult = data.error;
      updateDisplay();
    }
  } catch (err) {
    lastResult = err.message || 'Network error';
    updateDisplay();
  }
}

// Button click handler
function handleButtonClick(action) {
  const ops = ['+', '-', '*', '/', '^'];
  const funcs = ['sin', 'cos', 'tan', 'log', 'ln', 'sqrt', 'exp', 'mod', 'factorial'];

  switch (action) {
    case 'clear':
      expression = '0';
      lastResult = null;
      break;

    case 'backspace':
      if (expression.length > 1) {
        expression = expression.slice(0, -1);
      } else {
        expression = '0';
      }
      break;

    case 'mode':
      angleMode = angleMode === 'deg' ? 'rad' : 'deg';
      break;

    case '=':
      doCalculate();
      return;

    case 'sqrt':
      expression = expression === '0' ? 'sqrt(' : expression + 'sqrt(';
      break;

    case '^':
      expression = expression === '0' ? '0^' : expression + '^';
      break;

    case 'sin':
    case 'cos':
    case 'tan':
      expression = expression === '0' ? `${action}(` : expression + `${action}(`;
      break;

    case 'log':
    case 'ln':
      expression = expression === '0' ? `${action}(` : expression + `${action}(`;
      break;

    case 'exp':
      expression = expression === '0' ? 'exp(' : expression + 'exp(';
      break;

    case 'factorial':
      expression = expression === '0' ? '0!' : expression + '!';
      break;

    case 'pi':
      expression = expression === '0' ? 'pi' : expression + 'pi';
      break;

    case 'e':
      expression = expression === '0' ? 'e' : expression + 'e';
      break;

    case 'mod':
      expression = expression === '0' ? '0 mod ' : expression + ' mod ';
      break;

    case '(':
    case ')':
      expression = expression === '0' ? action : expression + action;
      break;

    case '.':
      if (expression === '0') expression = '0.';
      else expression += '.';
      break;

    default:
      if (/[0-9]/.test(action)) {
        expression = expression === '0' ? action : expression + action;
      } else if (ops.includes(action)) {
        expression = expression === '0' ? '0' + action : expression + action;
      }
  }

  updateDisplay();
}

// Convert number
async function doConvert() {
  const value = elConvertValue.value.trim();
  const from = elConvertFrom.value;
  const to = elConvertTo.value;

  if (!value) {
    elConvertResult.textContent = 'Enter a value';
    elConvertResult.classList.add('show');
    return;
  }

  if (from === to) {
    elConvertResult.textContent = value;
    elConvertResult.classList.add('show');
    return;
  }

  try {
    const { data } = await apiFetch(`${API_BASE}/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value, fromBase: from, toBase: to }),
    });

    if (data.success) {
      let prefix = '';
      if (to === 'binary') prefix = '0b';
      if (to === 'hex') prefix = '0x';
      elConvertResult.textContent = prefix + data.result;
      elConvertResult.classList.add('show');
      elConvertResult.style.color = '';
      loadHistory();
    } else {
      elConvertResult.textContent = data.error || 'Error';
      elConvertResult.classList.add('show');
      elConvertResult.style.color = '#f85149';
    }
  } catch (err) {
    elConvertResult.textContent = err.message || 'Network error';
    elConvertResult.classList.add('show');
    elConvertResult.style.color = '#f85149';
  }
}

// Load history
async function loadHistory() {
  try {
    const { data } = await apiFetch(`${API_BASE}/history`);

    if (!data.success) {
      elHistoryList.innerHTML = '<p class="empty-state">' + (data.error || 'Failed to load') + '</p>';
      return;
    }

    const items = [];
    const maxCalc = 15;
    const maxConv = 10;

    data.calculations.slice(0, maxCalc).forEach((c) => {
      items.push({
        type: 'calc',
        expr: c.expression,
        res: c.result,
        date: c.created_at,
      });
    });

    data.conversions.slice(0, maxConv).forEach((c) => {
      items.push({
        type: 'conv',
        expr: `${c.value} (${c.from_base} → ${c.to_base})`,
        res: c.result,
        date: c.created_at,
      });
    });

    items.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (items.length === 0) {
      elHistoryList.innerHTML = '<p class="empty-state">No calculations yet</p>';
      return;
    }

    elHistoryList.innerHTML = items
      .map(
        (it) =>
          `<div class="history-item ${it.type === 'conv' ? 'conversion' : ''}" data-expr="${escapeHtml(it.expr)}" data-type="${it.type}">
            <div class="expr">${escapeHtml(it.expr)}</div>
            <div class="res">${escapeHtml(String(it.res))}</div>
            <div class="meta">${formatDate(it.date)}</div>
          </div>`
      )
      .join('');

    elHistoryList.querySelectorAll('.history-item').forEach((el) => {
      el.addEventListener('click', () => {
        const expr = el.dataset.expr;
        const type = el.dataset.type;
        if (type === 'calc') {
          expression = expr;
          lastResult = el.querySelector('.res').textContent;
          updateDisplay();
        } else if (type === 'conv') {
          elConvertValue.value = el.querySelector('.expr').textContent.split(' ')[0];
        }
      });
    });
  } catch (err) {
    elHistoryList.innerHTML = '<p class="empty-state">' + (err.message || 'Could not load history') + '</p>';
  }
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  return d.toLocaleDateString();
}

// Clear history
async function clearHistory() {
  try {
    await fetch(`${API_BASE}/history`, { method: 'DELETE' });
    loadHistory();
  } catch (err) {
    console.error(err);
  }
}

// Keyboard support (skip when typing in converter input)
document.addEventListener('keydown', (e) => {
  if (document.activeElement === elConvertValue) {
    if (e.key === 'Enter') {
      e.preventDefault();
      doConvert();
    }
    return; 
  }

  if (e.key >= '0' && e.key <= '9') handleButtonClick(e.key);
  else if (e.key === '.') handleButtonClick('.');
  else if (e.key === '+') handleButtonClick('+');
  else if (e.key === '-') handleButtonClick('-');
  else if (e.key === '*') handleButtonClick('*');
  else if (e.key === '/') handleButtonClick('/');
  else if (e.key === 'Enter') {
    e.preventDefault();
    handleButtonClick('=');
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    handleButtonClick('backspace');
  } else if (e.key === 'Escape') handleButtonClick('clear');
});

// Event listeners
document.querySelectorAll('.btn[data-action]').forEach((btn) => {
  btn.addEventListener('click', () => handleButtonClick(btn.dataset.action));
});

document.getElementById('convertBtn').addEventListener('click', doConvert);
document.getElementById('clearHistory').addEventListener('click', clearHistory);

// Init
updateDisplay();
loadHistory();
