document.addEventListener('DOMContentLoaded', () => {
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  themeToggle.addEventListener('click', () => {
    const isLight = htmlEl.getAttribute('data-bs-theme') === 'light';
    htmlEl.setAttribute('data-bs-theme', isLight ? 'dark' : 'light');
    themeIcon.className = isLight ? 'bi bi-sun' : 'bi bi-moon-stars';
  });

  const cheatBody = document.getElementById('cheatSheetBody');
  for (let i = 0; i < 16; i++) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i}</td>
      <td>${i.toString(2).padStart(4, '0')}</td>
      <td>${i.toString(8)}</td>
      <td>${i.toString(16).toUpperCase()}</td>
    `;
    cheatBody.appendChild(tr);
  }

  const fromBase = document.getElementById('fromBase');
  const toBase = document.getElementById('toBase');
  const convertInput = document.getElementById('convertInput');
  const allowedHint = document.getElementById('allowedHint');
  const methodHint = document.getElementById('methodHint');
  const exampleSelect = document.getElementById('exampleSelect');

  const ALLOWED_TEXT = {
    2: '(Allowed: 0, 1)',
    8: '(Allowed: 0–7)',
    10: '(Allowed: 0–9)',
    16: '(Allowed: 0–9, A–F)'
  };

  const PLACEHOLDERS = {
    2: 'e.g., 101101',
    8: 'e.g., 213',
    10: 'e.g., 479',
    16: 'e.g., 3AF'
  };

  function updateHints() {
    const f = Number(fromBase.value);
    const t = Number(toBase.value);
    allowedHint.textContent = ALLOWED_TEXT[f];
    convertInput.placeholder = PLACEHOLDERS[f];

    if (f === t) {
      methodHint.innerHTML = 'Same base selected';
    } else if ((f === 8 && t === 16) || (f === 16 && t === 8)) {
      methodHint.innerHTML = 'Binary Bridge (Base 2)<br />(3-bit &harr; 4-bit grouping)';
    } else if (f === 10) {
      methodHint.innerHTML = `Repeated Division by ${t}` + (t === 16 ? '<br />(Remainders 10–15 &rarr; A–F)' : '');
    } else if (t === 10) {
      methodHint.innerHTML = `Positional Powers of ${f}<br />(Expand &amp; sum digits)`;
    } else {
      methodHint.innerHTML = 'Bit-Grouping Shortcut<br />(3-bit Octal / 4-bit Hex)';
    }
  }

  fromBase.addEventListener('change', updateHints);
  toBase.addEventListener('change', updateHints);

  document.getElementById('swapBases').addEventListener('click', () => {
    const tmp = fromBase.value;
    fromBase.value = toBase.value;
    toBase.value = tmp;
    updateHints();
  });

  function renderSteps(el, steps) {
    el.innerHTML = steps.map(s => `
      <div class="step-box">
        <div class="fw-semibold small text-primary mb-1">${s.title}</div>
        <div class="small">${s.html}</div>
      </div>
    `).join('');
  }

  function runConvert() {
    const f = Number(fromBase.value);
    const t = Number(toBase.value);
    const val = convertInput.value.trim();

    if (!BinaryMath.isValid(val, f)) {
      convertInput.classList.add('is-invalid');
      return;
    }
    convertInput.classList.remove('is-invalid');

    const data = BinaryMath.explainConversion(val, f, t);
    document.getElementById('bridgeTag').textContent = data.tag;
    document.getElementById('resultSummary').innerHTML = `${val.toUpperCase()}<sub>${f}</sub> = ${data.result}<sub>${t}</sub>`;
    document.getElementById('allBin').textContent = data.all[2];
    document.getElementById('allOct').textContent = data.all[8];
    document.getElementById('allDec').textContent = data.all[10];
    document.getElementById('allHex').textContent = data.all[16];
    renderSteps(document.getElementById('convertSteps'), data.steps);
    document.getElementById('convertOutput').classList.remove('d-none');
  }

  document.getElementById('convertBtn').addEventListener('click', runConvert);
  convertInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') runConvert();
  });

  document.getElementById('clearConvertBtn').addEventListener('click', () => {
    convertInput.value = '';
    convertInput.classList.remove('is-invalid');
    exampleSelect.value = '';
    document.getElementById('convertOutput').classList.add('d-none');
  });

  exampleSelect.addEventListener('change', () => {
    if (!exampleSelect.value) return;
    const [f, t, val] = exampleSelect.value.split('|');
    fromBase.value = f;
    toBase.value = t;
    convertInput.value = val;
    updateHints();
    runConvert();
  });

  const binA = document.getElementById('binA');
  const binB = document.getElementById('binB');
  const binOp = document.getElementById('binOp');
  const arithError = document.getElementById('arithError');
  const arithExampleSelect = document.getElementById('arithExampleSelect');

  function runArith() {
    const a = binA.value.trim();
    const b = binB.value.trim();
    if (!BinaryMath.isValid(a, 2) || !BinaryMath.isValid(b, 2)) {
      arithError.classList.remove('d-none');
      return;
    }
    arithError.classList.add('d-none');
    const data = BinaryMath.explainArithmetic(a, binOp.value, b);
    document.getElementById('arithSummary').innerHTML = data.summary;
    renderSteps(document.getElementById('arithSteps'), data.steps);
    document.getElementById('arithOutput').classList.remove('d-none');
  }

  document.getElementById('calcArithBtn').addEventListener('click', runArith);
  document.getElementById('clearArithBtn').addEventListener('click', () => {
    binA.value = '';
    binB.value = '';
    arithExampleSelect.value = '';
    arithError.classList.add('d-none');
    document.getElementById('arithOutput').classList.add('d-none');
  });

  arithExampleSelect.addEventListener('change', () => {
    if (!arithExampleSelect.value) return;
    const [a, op, b] = arithExampleSelect.value.split('|');
    binA.value = a;
    binOp.value = op;
    binB.value = b;
    runArith();
  });

  let score = 0;
  let total = 0;
  let answer = '101101';

  function nextQuestion() {
    document.getElementById('practiceFeedback').innerHTML = '';
    document.getElementById('practiceInput').value = '';
    if (Math.random() < 0.65) {
      const dec = Math.floor(Math.random() * 80) + 10;
      const bases = [2, 8, 16];
      const tb = bases[Math.floor(Math.random() * bases.length)];
      const names = { 2: 'Binary', 8: 'Octal', 16: 'Hexadecimal' };
      document.getElementById('practiceType').textContent = 'Base Conversion';
      document.getElementById('practicePrompt').textContent = `Convert ${dec} (Base 10) to ${names[tb]} (Base ${tb})`;
      answer = BinaryMath.fromDec(dec, tb);
    } else {
      const x = Math.floor(Math.random() * 18) + 4;
      const y = Math.floor(Math.random() * 12) + 2;
      document.getElementById('practiceType').textContent = 'Binary Addition';
      document.getElementById('practicePrompt').textContent = `Calculate ${BinaryMath.fromDec(x, 2)} + ${BinaryMath.fromDec(y, 2)}`;
      answer = BinaryMath.fromDec(x + y, 2);
    }
  }

  document.getElementById('checkPracticeBtn').addEventListener('click', () => {
    const guess = document.getElementById('practiceInput').value.trim().toUpperCase();
    if (!guess) return;
    total++;
    const fb = document.getElementById('practiceFeedback');
    if (guess === answer) {
      score++;
      fb.innerHTML = `<div class="alert alert-success py-2 mb-0">Correct! Answer: <strong>${answer}</strong></div>`;
    } else {
      fb.innerHTML = `<div class="alert alert-danger py-2 mb-0">Incorrect. Correct answer: <strong>${answer}</strong></div>`;
    }
    document.getElementById('practiceScore').textContent = `Score: ${score} / ${total}`;
  });

  document.getElementById('nextPracticeBtn').addEventListener('click', nextQuestion);
  updateHints();
});
