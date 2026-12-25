document.addEventListener('DOMContentLoaded', () => {
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const srStatus = document.getElementById('srStatus');

  function announce(msg) {
    if (!srStatus) return;
    srStatus.textContent = '';
    setTimeout(() => {
      srStatus.textContent = msg;
    }, 20);
  }

  function setFieldError(inputEl, errorId, message) {
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    if (errorId) inputEl.setAttribute('aria-describedby', errorId);
    if (message && errorId) {
      const errEl = document.getElementById(errorId);
      if (errEl) errEl.textContent = message;
    }
  }

  function clearFieldError(inputEl) {
    inputEl.classList.remove('is-invalid');
    inputEl.removeAttribute('aria-invalid');
    inputEl.removeAttribute('aria-describedby');
  }

  function syncThemeIcon() {
    const isDark = htmlEl.getAttribute('data-bs-theme') === 'dark';
    themeIcon.className = isDark ? 'bi bi-sun' : 'bi bi-moon-stars';
  }
  syncThemeIcon();

  themeToggle.addEventListener('click', () => {
    const isLight = htmlEl.getAttribute('data-bs-theme') === 'light';
    const nextTheme = isLight ? 'dark' : 'light';
    htmlEl.setAttribute('data-bs-theme', nextTheme);
    try {
      localStorage.setItem('binaryTutorTheme', nextTheme);
    } catch (e) {}
    syncThemeIcon();
  });

  // Populate Cheat Sheet Modal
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

  // Converter Elements
  const fromBase = document.getElementById('fromBase');
  const toBase = document.getElementById('toBase');
  const convertInput = document.getElementById('convertInput');
  const convertOutput = document.getElementById('convertOutput');
  const allowedHint = document.getElementById('allowedHint');
  const methodHint = document.getElementById('methodHint');
  const exampleSelect = document.getElementById('exampleSelect');
  const digitStrip = document.getElementById('digitStrip');
  const weightReadout = document.getElementById('weightReadout');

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

  function clearConvertState() {
    convertOutput.classList.add('d-none');
    clearFieldError(convertInput);
  }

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

  function renderDigitInspector(resultStr, base) {
    if (!digitStrip || !weightReadout) return;
    const chars = resultStr.split('');
    const bigBase = BigInt(base);
    digitStrip.innerHTML = '';

    const updateReadout = (idx, btn) => {
      digitStrip.querySelectorAll('.digit-cell').forEach(el => el.classList.remove('is-active'));
      if (btn) btn.classList.add('is-active');
      const ch = chars[idx];
      const power = chars.length - 1 - idx;
      const digitVal = BigInt(parseInt(ch, base));
      const placeVal = bigBase ** BigInt(power);
      const contrib = digitVal * placeVal;
      weightReadout.innerHTML = `<strong>${ch}</strong> &times; ${base}<sup>${power}</sup> = ${digitVal.toString()} &times; ${placeVal.toString()} = <strong>${contrib.toString()}<sub>10</sub></strong>`;
    };

    chars.forEach((ch, idx) => {
      const power = chars.length - 1 - idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'digit-cell';
      btn.setAttribute('aria-label', `Digit ${ch} at power ${base} to the ${power}`);
      btn.innerHTML = `
        <span class="digit-char">${ch}</span>
        <span class="digit-exp">${base}<sup>${power}</sup></span>
      `;
      btn.addEventListener('mouseenter', () => updateReadout(idx, btn));
      btn.addEventListener('focus', () => updateReadout(idx, btn));
      btn.addEventListener('click', () => updateReadout(idx, btn));
      digitStrip.appendChild(btn);
    });

    if (digitStrip.firstElementChild) {
      updateReadout(0, digitStrip.firstElementChild);
    }
  }

  // One-click copy for All-Base Readout cards
  document.querySelectorAll('.base-copy-card').forEach(card => {
    card.addEventListener('click', async () => {
      const targetId = card.getAttribute('data-copy-target');
      const valEl = document.getElementById(targetId);
      const iconEl = card.querySelector('.copy-icon');
      if (!valEl || !valEl.textContent) return;

      try {
        await navigator.clipboard.writeText(valEl.textContent);
        card.classList.add('copied');
        if (iconEl) iconEl.className = 'bi bi-check2 copy-icon text-success';
        announce(`Copied ${valEl.textContent} to clipboard.`);
        setTimeout(() => {
          card.classList.remove('copied');
          if (iconEl) iconEl.className = 'bi bi-copy copy-icon text-secondary';
        }, 1400);
      } catch (e) {}
    });
  });

  fromBase.addEventListener('change', () => {
    exampleSelect.value = '';
    updateHints();
    clearConvertState();
  });

  toBase.addEventListener('change', () => {
    exampleSelect.value = '';
    updateHints();
    clearConvertState();
  });

  convertInput.addEventListener('input', () => {
    exampleSelect.value = '';
    clearConvertState();
  });

  document.getElementById('swapBases').addEventListener('click', () => {
    const tmp = fromBase.value;
    fromBase.value = toBase.value;
    toBase.value = tmp;
    exampleSelect.value = '';
    updateHints();
    clearConvertState();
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
    const check = BinaryMath.validateInput(convertInput.value, f);

    if (!check.valid) {
      setFieldError(convertInput, 'convertError', check.reason);
      convertOutput.classList.add('d-none');
      announce(check.reason);
      return;
    }
    clearFieldError(convertInput);

    const data = BinaryMath.explainConversion(check.value, f, t);
    document.getElementById('bridgeTag').textContent = data.tag;
    document.getElementById('resultSummary').innerHTML = `${data.normalized}<sub>${f}</sub> = ${data.result}<sub>${t}</sub>`;
    document.getElementById('allBin').textContent = data.all[2];
    document.getElementById('allOct').textContent = data.all[8];
    document.getElementById('allDec').textContent = data.all[10];
    document.getElementById('allHex').textContent = data.all[16];
    renderDigitInspector(data.result, t);
    renderSteps(document.getElementById('convertSteps'), data.steps);
    convertOutput.classList.remove('d-none');
    announce(data.announcement);
  }

  document.getElementById('convertBtn').addEventListener('click', runConvert);
  convertInput.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      runConvert();
    }
  });

  document.getElementById('clearConvertBtn').addEventListener('click', () => {
    convertInput.value = '';
    exampleSelect.value = '';
    clearConvertState();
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

  // Arithmetic Elements
  const binA = document.getElementById('binA');
  const binB = document.getElementById('binB');
  const binOp = document.getElementById('binOp');
  const arithError = document.getElementById('arithError');
  const arithOutput = document.getElementById('arithOutput');
  const arithExampleSelect = document.getElementById('arithExampleSelect');

  function clearArithState() {
    arithOutput.classList.add('d-none');
    arithError.classList.add('d-none');
    clearFieldError(binA);
    clearFieldError(binB);
  }

  [binA, binB].forEach(el => {
    el.addEventListener('input', () => {
      arithExampleSelect.value = '';
      clearArithState();
    });
    el.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        runArith();
      }
    });
  });

  binOp.addEventListener('change', () => {
    arithExampleSelect.value = '';
    clearArithState();
  });

  function runArith() {
    clearFieldError(binA);
    clearFieldError(binB);

    const checkA = BinaryMath.validateInput(binA.value, 2);
    const checkB = BinaryMath.validateInput(binB.value, 2);

    if (!checkA.valid || !checkB.valid) {
      const msgs = [];
      if (!checkA.valid) {
        setFieldError(binA, 'arithError');
        msgs.push(`First operand: ${checkA.reason}`);
      }
      if (!checkB.valid) {
        setFieldError(binB, 'arithError');
        msgs.push(`Second operand: ${checkB.reason}`);
      }
      const msg = msgs.join(' ');
      arithError.textContent = msg;
      arithError.classList.remove('d-none');
      arithOutput.classList.add('d-none');
      announce(msg);
      return;
    }

    const data = BinaryMath.explainArithmetic(checkA.value, binOp.value, checkB.value);
    if (data.error) {
      arithError.textContent = data.error;
      arithError.classList.remove('d-none');
      setFieldError(binB, 'arithError');
      arithOutput.classList.add('d-none');
      announce(data.error);
      return;
    }

    arithError.classList.add('d-none');
    document.getElementById('arithSummary').innerHTML = data.summary;
    renderSteps(document.getElementById('arithSteps'), data.steps);
    arithOutput.classList.remove('d-none');
    announce(data.announcement);
  }

  document.getElementById('calcArithBtn').addEventListener('click', runArith);
  document.getElementById('clearArithBtn').addEventListener('click', () => {
    binA.value = '';
    binB.value = '';
    arithExampleSelect.value = '';
    clearArithState();
  });

  arithExampleSelect.addEventListener('change', () => {
    if (!arithExampleSelect.value) return;
    const [a, op, b] = arithExampleSelect.value.split('|');
    binA.value = a;
    binOp.value = op;
    binB.value = b;
    runArith();
  });

  // Practice Quiz State
  let score = 0;
  let total = 0;
  let streak = 0;
  let currentTargetBase = 2;
  let answer = '101101';
  let questionAnswered = false;

  const practiceInput = document.getElementById('practiceInput');
  const practiceFeedback = document.getElementById('practiceFeedback');
  const practiceScore = document.getElementById('practiceScore');
  const practiceStreak = document.getElementById('practiceStreak');
  const checkPracticeBtn = document.getElementById('checkPracticeBtn');

  function nextQuestion() {
    practiceFeedback.innerHTML = '';
    practiceInput.value = '';
    practiceInput.readOnly = false;
    clearFieldError(practiceInput);
    questionAnswered = false;
    checkPracticeBtn.disabled = false;

    if (Math.random() < 0.65) {
      const dec = Math.floor(Math.random() * 80) + 10;
      const bases = [2, 8, 16];
      const tb = bases[Math.floor(Math.random() * bases.length)];
      const names = { 2: 'Binary', 8: 'Octal', 16: 'Hexadecimal' };
      currentTargetBase = tb;
      document.getElementById('practiceType').textContent = 'Base Conversion';
      document.getElementById('practicePrompt').textContent = `Convert ${dec} (Base 10) to ${names[tb]} (Base ${tb})`;
      answer = BinaryMath.fromBigInt(BigInt(dec), tb);
    } else {
      const x = Math.floor(Math.random() * 18) + 4;
      const y = Math.floor(Math.random() * 12) + 2;
      currentTargetBase = 2;
      document.getElementById('practiceType').textContent = 'Binary Addition';
      document.getElementById('practicePrompt').textContent = `Calculate ${BinaryMath.fromBigInt(BigInt(x), 2)} + ${BinaryMath.fromBigInt(BigInt(y), 2)}`;
      answer = BinaryMath.fromBigInt(BigInt(x + y), 2);
    }
    practiceInput.focus();
  }

  function checkPractice() {
    if (questionAnswered) return;

    const check = BinaryMath.validateInput(practiceInput.value, currentTargetBase);
    if (!check.valid) {
      setFieldError(practiceInput, 'practiceError', check.reason);
      announce(check.reason);
      return;
    }
    clearFieldError(practiceInput);

    const normalizedGuess = check.value.replace(/^0+(?=.)/, '');
    questionAnswered = true;
    checkPracticeBtn.disabled = true;
    practiceInput.readOnly = true;
    practiceInput.focus();
    total++;

    if (normalizedGuess === answer) {
      score++;
      streak++;
      practiceFeedback.innerHTML = `<div class="alert alert-success py-2 mb-0">Correct! Answer: <strong>${answer}</strong></div>`;
      announce(`Correct. Answer: ${answer}. Score: ${score} out of ${total}.`);
    } else {
      streak = 0;
      practiceFeedback.innerHTML = `<div class="alert alert-danger py-2 mb-0">Incorrect. Correct answer: <strong>${answer}</strong></div>`;
      announce(`Incorrect. Correct answer: ${answer}. Score: ${score} out of ${total}.`);
    }
    practiceScore.textContent = `Score: ${score} / ${total}`;
    if (practiceStreak) practiceStreak.textContent = `Streak: ${streak}`;
  }

  checkPracticeBtn.addEventListener('click', checkPractice);
  practiceInput.addEventListener('input', () => {
    clearFieldError(practiceInput);
  });
  practiceInput.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (questionAnswered) nextQuestion();
      else checkPractice();
    }
  });

  document.getElementById('nextPracticeBtn').addEventListener('click', nextQuestion);
  updateHints();
});