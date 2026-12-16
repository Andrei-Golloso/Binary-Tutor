/**
 * app.js
 * UI controller, theme switcher, input validation, and quiz manager for Binary-Tutor v1.0
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- Theme Toggle ---
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const themeLabel = document.getElementById('themeLabel');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('bt-theme', theme);
    if (theme === 'dark') {
      themeIcon.className = 'bi bi-sun-fill';
      themeLabel.textContent = 'Light Mode';
    } else {
      themeIcon.className = 'bi bi-moon-stars-fill';
      themeLabel.textContent = 'Dark Mode';
    }
  }

  const savedTheme = localStorage.getItem('bt-theme') || 'dark';
  applyTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-bs-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // --- TAB 1: Number Converter ---
  const dirRadios = document.querySelectorAll('input[name="convDir"]');
  const decMethodRadios = document.querySelectorAll('input[name="decMethod"]');
  const binToDecGroup = document.getElementById('binToDecGroup');
  const decToBinGroup = document.getElementById('decToBinGroup');
  const binaryInput = document.getElementById('binaryInput');
  const decimalInput = document.getElementById('decimalInput');
  const convResultLabel = document.getElementById('convResultLabel');
  const convResultValue = document.getElementById('convResultValue');
  const converterError = document.getElementById('converterError');
  const converterTutorOutput = document.getElementById('converterTutorOutput');

  function updateConverter() {
    const dir = document.querySelector('input[name="convDir"]:checked').value;
    converterError.classList.add('d-none');

    if (dir === 'binToDec') {
      binToDecGroup.classList.remove('d-none');
      decToBinGroup.classList.add('d-none');
      convResultLabel.textContent = 'Decimal Result (Base 10)';

      const raw = binaryInput.value.trim();
      if (!raw) {
        convResultValue.textContent = '—';
        converterTutorOutput.innerHTML = '<p class="text-body-secondary mb-0">Enter a binary number to see the breakdown.</p>';
        return;
      }
      if (!BinaryMath.isValidBinary(raw)) {
        converterError.textContent = 'Invalid binary input: only 0 and 1 are permitted.';
        converterError.classList.remove('d-none');
        convResultValue.textContent = 'Error';
        return;
      }

      const dec = BinaryMath.binaryToDecimal(raw);
      convResultValue.textContent = dec;
      converterTutorOutput.innerHTML = TutorEngine.renderBinToDec(raw);

      // Attach click handlers to bit cards
      converterTutorOutput.querySelectorAll('.bit-card').forEach(card => {
        card.addEventListener('click', () => {
          const idx = Number(card.dataset.bitIndex);
          const chars = binaryInput.value.trim().split('');
          chars[idx] = chars[idx] === '1' ? '0' : '1';
          binaryInput.value = chars.join('');
          updateConverter();
        });
      });
    } else {
      binToDecGroup.classList.add('d-none');
      decToBinGroup.classList.remove('d-none');
      convResultLabel.textContent = 'Binary Result (Base 2)';

      const raw = decimalInput.value.trim();
      if (raw === '') {
        convResultValue.textContent = '—';
        converterTutorOutput.innerHTML = '<p class="text-body-secondary mb-0">Enter a decimal integer to see the conversion steps.</p>';
        return;
      }

      const num = Number(raw);
      if (!Number.isInteger(num) || num < 0 || num > 65535) {
        converterError.textContent = 'Enter a whole number between 0 and 65535.';
        converterError.classList.remove('d-none');
        convResultValue.textContent = 'Error';
        return;
      }

      const bin = BinaryMath.decimalToBinary(num);
      convResultValue.textContent = bin;
      const method = document.querySelector('input[name="decMethod"]:checked').value;
      converterTutorOutput.innerHTML =
        method === 'division'
          ? TutorEngine.renderDecToBinDivision(num)
          : TutorEngine.renderDecToBinSubtraction(num);
    }
  }

  dirRadios.forEach(r => r.addEventListener('change', updateConverter));
  decMethodRadios.forEach(r => r.addEventListener('change', updateConverter));
  binaryInput.addEventListener('input', updateConverter);
  decimalInput.addEventListener('input', updateConverter);

  document.getElementById('clearBinBtn').addEventListener('click', () => {
    binaryInput.value = '';
    updateConverter();
  });

  document.getElementById('clearDecBtn').addEventListener('click', () => {
    decimalInput.value = '';
    updateConverter();
  });

  document.getElementById('copyConvResult').addEventListener('click', () => {
    const val = convResultValue.textContent;
    if (val && val !== '—' && val !== 'Error') {
      navigator.clipboard.writeText(val);
    }
  });

  // --- TAB 2: Binary Arithmetic ---
  const arithBinA = document.getElementById('arithBinA');
  const arithBinB = document.getElementById('arithBinB');
  const arithDecA = document.getElementById('arithDecA');
  const arithDecB = document.getElementById('arithDecB');
  const arithOpRadios = document.querySelectorAll('input[name="arithOp"]');
  const arithError = document.getElementById('arithError');
  const arithResultBin = document.getElementById('arithResultBin');
  const arithResultDec = document.getElementById('arithResultDec');
  const arithTutorOutput = document.getElementById('arithTutorOutput');

  function updateArithmetic() {
    const a = arithBinA.value.trim();
    const b = arithBinB.value.trim();
    const op = document.querySelector('input[name="arithOp"]:checked').value;
    arithError.classList.add('d-none');

    const validA = BinaryMath.isValidBinary(a);
    const validB = BinaryMath.isValidBinary(b);

    arithDecA.textContent = validA ? `Decimal: ${BinaryMath.binaryToDecimal(a)}` : 'Decimal: —';
    arithDecB.textContent = validB ? `Decimal: ${BinaryMath.binaryToDecimal(b)}` : 'Decimal: —';

    if (!a || !b) {
      arithResultBin.textContent = '—';
      arithResultDec.textContent = '';
      return;
    }

    if (!validA || !validB) {
      arithError.textContent = 'Both operands must contain only 0s and 1s.';
      arithError.classList.remove('d-none');
      arithResultBin.textContent = 'Error';
      arithResultDec.textContent = '';
      return;
    }

    const decA = BinaryMath.binaryToDecimal(a);
    const decB = BinaryMath.binaryToDecimal(b);

    if (op === 'add') {
      const res = BinaryMath.addBinaryWithCarries(a, b);
      arithResultBin.textContent = res.result;
      arithResultDec.textContent = `Decimal check: ${decA} + ${decB} = ${decA + decB}`;
      arithTutorOutput.innerHTML = TutorEngine.renderAddition(a, b);
    } else if (op === 'sub') {
      const res = BinaryMath.subtractBinaryWithBorrows(a, b);
      if (res.error) {
        arithResultBin.textContent = 'N/A';
        arithResultDec.textContent = '';
      } else {
        arithResultBin.textContent = res.result;
        arithResultDec.textContent = `Decimal check: ${decA} − ${decB} = ${decA - decB}`;
      }
      arithTutorOutput.innerHTML = TutorEngine.renderSubtraction(a, b);
    } else if (op === 'mul') {
      const res = BinaryMath.multiplyBinary(a, b);
      arithResultBin.textContent = res.result;
      arithResultDec.textContent = `Decimal check: ${decA} × ${decB} = ${decA * decB}`;
      arithTutorOutput.innerHTML = TutorEngine.renderMultiplication(a, b);
    } else if (op === 'div') {
      const res = BinaryMath.divideBinary(a, b);
      if (res.error) {
        arithResultBin.textContent = 'Undefined';
        arithResultDec.textContent = '';
      } else {
        arithResultBin.textContent = `${res.quotient} (R: ${res.remainder})`;
        arithResultDec.textContent = `Decimal check: ${decA} ÷ ${decB} = ${Math.floor(decA / decB)} remainder ${decA % decB}`;
      }
      arithTutorOutput.innerHTML = TutorEngine.renderDivision(a, b);
    }
  }

  arithBinA.addEventListener('input', updateArithmetic);
  arithBinB.addEventListener('input', updateArithmetic);
  arithOpRadios.forEach(r => r.addEventListener('change', updateArithmetic));

  // --- TAB 3: Practice Quiz ---
  const quizTopicSelect = document.getElementById('quizTopicSelect');
  const quizPromptType = document.getElementById('quizPromptType');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizAnswerInput = document.getElementById('quizAnswerInput');
  const quizFeedback = document.getElementById('quizFeedback');
  const quizStepSolution = document.getElementById('quizStepSolution');
  const quizScoreEl = document.getElementById('quizScore');
  const quizStreakEl = document.getElementById('quizStreak');

  let currentQuestion = null;
  let score = 0;
  let streak = 0;

  function generateQuestion() {
    const selected = quizTopicSelect.value;
    const topics = ['bin2dec', 'dec2bin', 'add'];
    const topic = selected === 'mixed' ? topics[Math.floor(Math.random() * topics.length)] : selected;

    quizFeedback.classList.add('d-none');
    quizStepSolution.classList.add('d-none');
    quizAnswerInput.value = '';

    if (topic === 'bin2dec') {
      const dec = Math.floor(Math.random() * 240) + 10;
      const bin = BinaryMath.decimalToBinary(dec);
      currentQuestion = {
        topic,
        answer: String(dec),
        solutionHtml: TutorEngine.renderBinToDec(bin)
      };
      quizPromptType.textContent = 'Convert Binary (Base 2) to Decimal (Base 10)';
      quizQuestionText.textContent = bin;
    } else if (topic === 'dec2bin') {
      const dec = Math.floor(Math.random() * 240) + 10;
      const bin = BinaryMath.decimalToBinary(dec);
      currentQuestion = {
        topic,
        answer: bin,
        solutionHtml: TutorEngine.renderDecToBinDivision(dec)
      };
      quizPromptType.textContent = 'Convert Decimal (Base 10) to Binary (Base 2)';
      quizQuestionText.textContent = String(dec);
    } else {
      const aDec = Math.floor(Math.random() * 50) + 5;
      const bDec = Math.floor(Math.random() * 50) + 5;
      const binA = BinaryMath.decimalToBinary(aDec);
      const binB = BinaryMath.decimalToBinary(bDec);
      const sumBin = BinaryMath.decimalToBinary(aDec + bDec);
      currentQuestion = {
        topic,
        answer: sumBin,
        solutionHtml: TutorEngine.renderAddition(binA, binB)
      };
      quizPromptType.textContent = 'Solve the Binary Addition';
      quizQuestionText.textContent = `${binA} + ${binB}`;
    }
  }

  document.getElementById('newQuestionBtn').addEventListener('click', generateQuestion);
  quizTopicSelect.addEventListener('change', generateQuestion);

  document.getElementById('checkAnswerBtn').addEventListener('click', () => {
    if (!currentQuestion) return;
    const rawUser = quizAnswerInput.value.trim();
    if (!rawUser) return;

    const normalizedUser =
      currentQuestion.topic === 'bin2dec' ? String(Number(rawUser)) : BinaryMath.stripLeadingZeros(rawUser);

    quizFeedback.classList.remove('d-none', 'alert-success', 'alert-danger');
    if (normalizedUser === currentQuestion.answer) {
      score += 10;
      streak += 1;
      quizScoreEl.textContent = score;
      quizStreakEl.textContent = streak;
      quizFeedback.classList.add('alert-success');
      quizFeedback.innerHTML = `<i class="bi bi-check-circle-fill me-1"></i>Correct! The answer is <strong>${currentQuestion.answer}</strong>.`;
    } else {
      streak = 0;
      quizStreakEl.textContent = streak;
      quizFeedback.classList.add('alert-danger');
      quizFeedback.innerHTML = `<i class="bi bi-x-circle-fill me-1"></i>Not quite. Try again or click <strong>Show Steps</strong> to see the solution.`;
    }
  });

  document.getElementById('revealSolutionBtn').addEventListener('click', () => {
    if (!currentQuestion) return;
    quizStepSolution.innerHTML = currentQuestion.solutionHtml;
    quizStepSolution.classList.remove('d-none');
  });

  // Initial Renders
  updateConverter();
  updateArithmetic();
  generateQuestion();
});
