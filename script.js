const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');

let current = '0';
let previous = null;
let operator = null;
let waitingForOperand = false;

function updateDisplay() {
  let text = current;
  if (text.length > 12) {
    const num = parseFloat(text);
    text = num.toPrecision(10).replace(/\.?0+$/, '');
  }
  display.textContent = text;
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  waitingForOperand = false;
  clearActiveOperator();
}

function inputNumber(n) {
  if (waitingForOperand) {
    current = n;
    waitingForOperand = false;
  } else {
    current = current === '0' ? n : current + n;
  }
}

function inputDecimal() {
  if (waitingForOperand) {
    current = '0.';
    waitingForOperand = false;
    return;
  }
  if (!current.includes('.')) {
    current += '.';
  }
}

function toggleSign() {
  if (current === '0') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
}

function percent() {
  current = String(parseFloat(current) / 100);
}

function calculate(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b === 0 ? NaN : a / b;
  }
  return b;
}

function handleOperator(nextOp) {
  const value = parseFloat(current);

  if (previous !== null && operator && !waitingForOperand) {
    const result = calculate(previous, value, operator);
    current = String(result);
    previous = result;
  } else {
    previous = value;
  }

  operator = nextOp;
  waitingForOperand = true;
  setActiveOperator(nextOp);
}

function handleEquals() {
  if (operator === null || previous === null) return;
  const value = parseFloat(current);
  const result = calculate(previous, value, operator);
  current = isNaN(result) ? '오류' : String(result);
  previous = null;
  operator = null;
  waitingForOperand = true;
  clearActiveOperator();
}

function setActiveOperator(op) {
  clearActiveOperator();
  document.querySelectorAll('.btn.op').forEach(btn => {
    if (btn.dataset.op === op) btn.classList.add('active');
  });
}

function clearActiveOperator() {
  document.querySelectorAll('.btn.op').forEach(btn => btn.classList.remove('active'));
}

buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const { action, num, op } = btn.dataset;

    switch (action) {
      case 'number': inputNumber(num); break;
      case 'decimal': inputDecimal(); break;
      case 'clear': clearAll(); break;
      case 'sign': toggleSign(); break;
      case 'percent': percent(); break;
      case 'operator': handleOperator(op); break;
      case 'equals': handleEquals(); break;
    }

    if (action !== 'operator') clearActiveOperator();
    if (action === 'operator') setActiveOperator(op);

    updateDisplay();
  });
});

document.addEventListener('keydown', (e) => {
  const key = e.key;
  if (/[0-9]/.test(key)) inputNumber(key);
  else if (key === '.') inputDecimal();
  else if (key === '+' || key === '-' || key === '*' || key === '/') handleOperator(key);
  else if (key === 'Enter' || key === '=') handleEquals();
  else if (key === 'Escape') clearAll();
  else if (key === 'Backspace') {
    current = current.length > 1 ? current.slice(0, -1) : '0';
  } else return;
  updateDisplay();
});

updateDisplay();
