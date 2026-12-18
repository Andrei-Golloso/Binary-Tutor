const BinaryMath = (() => {
  const MAX_INPUT_LEN = 128;
  const MAX_DIVISION_STEPS = 512;

  const PATTERNS = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9A-Fa-f]+$/
  };

  const NAMES = { 2: 'Binary', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' };

  function normalizeInput(val, base) {
    const b = Number(base);
    const s = String(val ?? '')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .trim()
      .replace(/\s+/g, '');
    const prefix = { 2: /^0b(?=.)/i, 8: /^0o(?=.)/i, 16: /^0x(?=.)/i }[b];
    return prefix ? s.replace(prefix, '') : s;
  }

  function validateInput(val, base) {
    const b = Number(base);
    const cleaned = String(val ?? '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
    if (!cleaned) {
      return { valid: false, reason: 'Please enter a number first.' };
    }
    const s = normalizeInput(cleaned, b);
    if (s.length > MAX_INPUT_LEN) {
      return { valid: false, reason: `Input exceeds the ${MAX_INPUT_LEN}-character limit.` };
    }
    if (!PATTERNS[b]?.test(s)) {
      const allowed = {
        2: '0 and 1',
        8: '0–7',
        10: '0–9',
        16: '0–9 and A–F'
      };
      return { valid: false, reason: `Invalid digits for ${NAMES[b]}. Allowed: ${allowed[b]}.` };
    }
    return { valid: true, value: s.toUpperCase() };
  }

  function isValid(val, base) {
    return validateInput(val, base).valid;
  }

  function toBigInt(val, base) {
    const b = Number(base);
    const bigB = BigInt(b);
    const s = normalizeInput(val, b).toUpperCase();
    let acc = 0n;
    for (let i = 0; i < s.length; i++) {
      acc = acc * bigB + BigInt(parseInt(s[i], b));
    }
    return acc;
  }

  function fromBigInt(num, base) {
    const n = BigInt(num);
    if (n < 0n) return '-' + (-n).toString(Number(base)).toUpperCase();
    return n.toString(Number(base)).toUpperCase();
  }

  function convertAll(val, fromBase) {
    const d = toBigInt(val, fromBase);
    return {
      2: fromBigInt(d, 2),
      8: fromBigInt(d, 8),
      10: fromBigInt(d, 10),
      16: fromBigInt(d, 16)
    };
  }

  function explainConversion(raw, fromBase, toBase) {
    const f = Number(fromBase);
    const t = Number(toBase);
    const val = normalizeInput(raw, f).toUpperCase();
    const all = convertAll(val, f);
    const steps = [];
    let tag = 'Direct Conversion';

    if (f === t) {
      const trimmed = val.replace(/^0+(?=.)/, '');
      steps.push({
        title: 'Identity Conversion',
        html: `Both bases are <strong>${NAMES[f]} (Base ${f})</strong>, so the value remains <code>${trimmed}</code>.`
      });
      return {
        normalized: trimmed,
        result: trimmed,
        all,
        steps,
        tag: 'Same Base',
        announcement: `Conversion complete. ${trimmed} in ${NAMES[f]} equals ${trimmed} in ${NAMES[t]}.`
      };
    }

    if ((f === 8 && t === 16) || (f === 16 && t === 8)) {
      tag = 'Binary Bridge (Base 2)';
      const fromBits = f === 8 ? 3 : 4;
      const toBits = t === 8 ? 3 : 4;
      const digits = val.split('');
      const perDigitGroups = digits.map(ch => ({
        digit: ch,
        bits: parseInt(ch, f).toString(2).padStart(fromBits, '0')
      }));
      const fullBinary = perDigitGroups.map(g => g.bits).join('');
      const paddedLen = Math.ceil(fullBinary.length / toBits) * toBits;
      const paddedBinary = fullBinary.padStart(paddedLen, '0');
      const regrouped = paddedBinary.match(new RegExp(`.{1,${toBits}}`, 'g')) || [];
      const mapped = regrouped.map(g => ({
        bits: g,
        digit: parseInt(g, 2).toString(t).toUpperCase()
      }));

      let leadingZeroGroups = 0;
      while (leadingZeroGroups < mapped.length - 1 && mapped[leadingZeroGroups].digit === '0') {
        leadingZeroGroups++;
      }

      const zeroNote = leadingZeroGroups > 0
        ? `<div class="mt-2 text-secondary">Dropping ${leadingZeroGroups === 1 ? 'the leading zero group' : `the ${leadingZeroGroups} leading zero groups`} gives <strong>${all[t]}<sub>${t}</sub></strong>.</div>`
        : '';

      steps.push({
        title: `Step 1: Expand each ${NAMES[f]} digit into ${fromBits}-bit Binary`,
        html:
          perDigitGroups.map(g => `<code>${g.digit}</code> &rarr; <span class="bit-group">${g.bits}</span>`).join(' &nbsp;|&nbsp; ') +
          `<div class="mt-2">Combined binary: <span class="bit-group">${perDigitGroups.map(g => g.bits).join(' ')}</span></div>`
      });
      steps.push({
        title: `Step 2: Regroup Binary into ${toBits}-bit blocks from right to left`,
        html: regrouped.map(g => `<span class="bit-group">${g}</span>`).join(' ')
      });
      steps.push({
        title: `Step 3: Convert each ${toBits}-bit group to ${NAMES[t]}`,
        html: mapped.map(m => `<code>${m.bits}</code> &rarr; <strong>${m.digit}</strong>`).join(' &nbsp;|&nbsp; ') + zeroNote
      });
    } else if (f === 10) {
      tag = `Repeated Division by ${t}`;
      const bigT = BigInt(t);
      let n = toBigInt(val, 10);
      const lines = [];
      let count = 0;

      if (n === 0n) {
        lines.push(`0 &divide; ${t} = 0 remainder <strong>0</strong>`);
      }
      while (n > 0n && count < MAX_DIVISION_STEPS) {
        const rem = Number(n % bigT);
        const hexNote = (t === 16 && rem >= 10) ? ` (${rem.toString(16).toUpperCase()})` : '';
        lines.push(`${n.toString()} &divide; ${t} = ${(n / bigT).toString()} remainder <strong>${rem}${hexNote}</strong>`);
        n = n / bigT;
        count++;
      }
      if (n > 0n) {
        lines.push(`<em>... remaining quotient steps omitted for display brevity ...</em>`);
      }
      steps.push({
        title: `Step 1: Divide repeatedly by ${t}`,
        html: lines.join('<br />')
      });
      steps.push({
        title: 'Step 2: Read remainders from bottom to top',
        html: `Collecting the remainders in reverse gives <strong>${all[t]}<sub>${t}</sub></strong>.`
      });
    } else if (t === 10) {
      tag = `Positional Powers of ${f}`;
      const chars = val.split('');
      const terms = chars.map((ch, idx) => {
        const p = chars.length - 1 - idx;
        const digitVal = parseInt(ch, f);
        return `(${digitVal} &times; ${f}<sup>${p}</sup>)`;
      });
      steps.push({
        title: `Step 1: Multiply each digit by its power of ${f}`,
        html: terms.join(' + ')
      });
      steps.push({
        title: 'Step 2: Sum all positional products',
        html: `Total = <strong>${all[10]}<sub>10</sub></strong>`
      });
    } else {
      tag = 'Bit-Grouping Method';
      const bits = (f === 8 || t === 8) ? 3 : 4;
      if (f === 2) {
        const padded = val.padStart(Math.ceil(val.length / bits) * bits, '0');
        const groups = padded.match(new RegExp(`.{1,${bits}}`, 'g')) || [];
        steps.push({
          title: `Step 1: Pad and split Binary into ${bits}-bit groups from right to left`,
          html: groups.map(g => `<span class="bit-group">${g}</span>`).join(' ')
        });
        steps.push({
          title: `Step 2: Map each ${bits}-bit group to ${NAMES[t]} (Base ${t})`,
          html: groups.map(g => `<code>${g}</code> &rarr; <strong>${parseInt(g, 2).toString(t).toUpperCase()}</strong>`).join(' &nbsp;|&nbsp; ')
        });
      } else {
        const digits = val.split('');
        const groups = digits.map(ch => ({
          digit: ch,
          bits: parseInt(ch, f).toString(2).padStart(bits, '0')
        }));
        steps.push({
          title: `Step 1: Expand each ${NAMES[f]} digit into ${bits} binary bits`,
          html: groups.map(g => `<code>${g.digit}</code> &rarr; <span class="bit-group">${g.bits}</span>`).join(' &nbsp;|&nbsp; ')
        });
        steps.push({
          title: 'Step 2: Join the bit groups (trimming leading zeros)',
          html: `Result = <strong>${all[2]}<sub>2</sub></strong>`
        });
      }
    }

    const displayVal = val.replace(/^0+(?=.)/, '');
    return {
      normalized: displayVal,
      result: all[t],
      all,
      steps,
      tag,
      announcement: `Conversion complete. ${displayVal} in ${NAMES[f]} equals ${all[t]} in ${NAMES[t]}.`
    };
  }

  function addBinary(a, b) {
    const len = Math.max(a.length, b.length);
    const pa = a.padStart(len, '0');
    const pb = b.padStart(len, '0');
    let carry = 0;
    const carries = Array(len + 1).fill(0);
    const sum = [];
    const cols = [];

    for (let i = len - 1; i >= 0; i--) {
      const ba = Number(pa[i]);
      const bb = Number(pb[i]);
      const total = ba + bb + carry;
      const bit = total % 2;
      const nextCarry = Math.floor(total / 2);
      sum.unshift(bit);
      carries[i] = nextCarry;
      cols.push({ col: len - i, ba, bb, carryIn: carry, bit, carryOut: nextCarry });
      carry = nextCarry;
    }
    if (carry) sum.unshift(carry);

    return { result: sum.join('').replace(/^0+(?=.)/, ''), pa, pb, carries: carries.join(''), cols };
  }

  function subtractUnsignedBinary(a, b) {
    const len = Math.max(a.length, b.length);
    const top = a.padStart(len, '0').split('').map(Number);
    const bot = b.padStart(len, '0').split('').map(Number);
    const borrows = Array(len).fill(0);
    const adjustedTop = top.map(String);
    const diff = Array(len).fill(0);
    let hadBorrow = false;

    for (let i = len - 1; i >= 0; i--) {
      let cur = top[i];
      if (cur < bot[i]) {
        hadBorrow = true;
        let j = i - 1;
        while (j >= 0 && top[j] === 0) {
          top[j] = 1;
          adjustedTop[j] = '1';
          borrows[j] = 1;
          j--;
        }
        if (j >= 0) {
          top[j] -= 1;
          adjustedTop[j] = String(top[j]);
          borrows[j] = 1;
        }
        cur += 2;
        adjustedTop[i] = '10';
      }
      diff[i] = cur - bot[i];
    }
    return {
      result: diff.join('').replace(/^0+(?=.)/, ''),
      borrows: borrows.join(''),
      adjustedTop: adjustedTop.join(' '),
      hadBorrow
    };
  }

  function longDivideBinary(dividendStr, divisorStr) {
    const cleanDiv = dividendStr.replace(/^0+(?=.)/, '');
    const cleanSor = divisorStr.replace(/^0+(?=.)/, '');
    const sorVal = toBigInt(cleanSor, 2);
    let rem = 0n;
    let quot = '';
    const trace = [];

    for (let i = 0; i < cleanDiv.length; i++) {
      rem = (rem << 1n) + BigInt(cleanDiv[i]);
      if (rem >= sorVal) {
        const before = rem.toString(2);
        rem -= sorVal;
        quot += '1';
        trace.push(`Bring down '${cleanDiv[i]}' &rarr; ${before} &ge; ${cleanSor}: quotient bit <strong>1</strong>, remainder <code>${rem.toString(2)}</code>`);
      } else {
        quot += '0';
        trace.push(`Bring down '${cleanDiv[i]}' &rarr; ${rem.toString(2)} &lt; ${cleanSor}: quotient bit <strong>0</strong>`);
      }
    }

    return {
      quotient: quot.replace(/^0+(?=.)/, ''),
      remainder: rem.toString(2),
      trace
    };
  }

  function explainArithmetic(rawA, op, rawB) {
    const ca = normalizeInput(rawA, 2);
    const cb = normalizeInput(rawB, 2);
    const da = toBigInt(ca, 2);
    const db = toBigInt(cb, 2);
    const steps = [];

    if (op === '+') {
      const res = addBinary(ca, cb);
      const width = Math.max(res.pa.length + 1, res.result.length);
      const alignBlock = [
        `Carry : ${res.carries.padStart(width, ' ')}`,
        `  A   : ${res.pa.padStart(width, ' ')}  (${da.toString()})`,
        `+ B   : ${res.pb.padStart(width, ' ')}  (${db.toString()})`,
        '-'.repeat(width + 18),
        `Sum   : ${res.result.padStart(width, ' ')}  (${(da + db).toString()})`
      ].join('\n');
      steps.push({
        title: 'Step 1: Align Bits Right-to-Left and Track Carries',
        html: `<div class="mono-block" tabindex="0">${alignBlock}</div>`
      });
      steps.push({
        title: 'Step 2: Column-by-Column Rules (Right to Left)',
        html: res.cols.map(c => `Col ${c.col}: ${c.ba} + ${c.bb} + carry(${c.carryIn}) &rarr; write <strong>${c.bit}</strong>, carry <strong>${c.carryOut}</strong>`).join('<br />')
      });
      return {
        summary: `${ca} + ${cb} = ${res.result}`,
        announcement: `Addition complete. ${ca} plus ${cb} equals ${res.result}.`,
        steps
      };
    }

    if (op === '-') {
      const isNegative = da < db;
      const highBin = isNegative ? cb : ca;
      const lowBin = isNegative ? ca : cb;
      const sub = subtractUnsignedBinary(highBin, lowBin);
      const signedBin = (isNegative && sub.result !== '0' ? '-' : '') + sub.result;
      const magDec = isNegative ? (db - da).toString() : (da - db).toString();
      const width = Math.max(highBin.length, lowBin.length, sub.result.length);
      const subBlock = [
        `Borrow : ${sub.borrows.padStart(width, ' ')}`,
        `  Top  : ${highBin.padStart(width, ' ')}`,
        `- Bot  : ${lowBin.padStart(width, ' ')}`,
        '-'.repeat(width + 14),
        `Diff   : ${sub.result.padStart(width, ' ')}  (${magDec}<sub>10</sub>)`
      ].join('\n');

      const borrowNote = sub.hadBorrow
        ? `<div class="small text-secondary mb-2">Adjusted top columns after borrows (<code>10<sub>2</sub></code> = 2<sub>10</sub>): <code>${sub.adjustedTop}</code></div>`
        : `<div class="small text-secondary mb-2">No borrows needed in any column.</div>`;

      const signNote = isNegative
        ? `<div class="small mt-2">Applying the negative sign from Step 1 gives <strong>${signedBin}<sub>2</sub></strong> (${(da - db).toString()}<sub>10</sub>).</div>`
        : '';

      steps.push({
        title: 'Step 1: Compare Magnitudes & Align Bits',
        html: isNegative
          ? `<code>${ca}<sub>2</sub></code> (${da.toString()}<sub>10</sub>) &lt; <code>${cb}<sub>2</sub></code> (${db.toString()}<sub>10</sub>), so we compute <code>${cb} &minus; ${ca}</code> and apply a minus sign.`
          : `<code>${ca}<sub>2</sub></code> (${da.toString()}<sub>10</sub>) &ge; <code>${cb}<sub>2</sub></code> (${db.toString()}<sub>10</sub>). Align bits right-to-left.`
      });
      steps.push({
        title: 'Step 2: Binary Borrowing & Subtraction',
        html: borrowNote + `<div class="mono-block" tabindex="0">${subBlock}</div>` + signNote
      });
      return {
        summary: `${ca} &minus; ${cb} = ${signedBin}`,
        announcement: `Subtraction complete. ${ca} minus ${cb} equals ${signedBin}.`,
        steps
      };
    }

    if (op === '*') {
      const prod = fromBigInt(da * db, 2);
      const width = Math.max(prod.length, ca.length + cb.length);
      const partials = [];
      const nonZeroShifted = [];
      for (let i = cb.length - 1; i >= 0; i--) {
        const shift = cb.length - 1 - i;
        const bit = cb[i];
        const base = bit === '1' ? ca : '0'.repeat(ca.length);
        const shifted = base + '0'.repeat(shift);
        partials.push(`  ${shifted.padStart(width, ' ')}   (bit ${bit}, shift ${shift})`);
        if (bit === '1' && da > 0n) nonZeroShifted.push(`<code>${shifted}</code>`);
      }
      const multBlock = [
        `  ${ca.padStart(width, ' ')}`,
        `&times; ${cb.padStart(width, ' ')}`,
        '-'.repeat(width + 4),
        partials.join('\n'),
        '-'.repeat(width + 4),
        `  ${prod.padStart(width, ' ')}`
      ].join('\n');

      let sumText;
      if (nonZeroShifted.length === 0) {
        sumText = `All partial products equal zero, so the product is <strong>0<sub>2</sub></strong>`;
      } else if (nonZeroShifted.length <= 8) {
        sumText = `${nonZeroShifted.join(' + ')} = <strong>${prod}<sub>2</sub></strong>`;
      } else {
        sumText = `Summing all ${nonZeroShifted.length} non-zero shifted partial products gives <strong>${prod}<sub>2</sub></strong>`;
      }

      steps.push({
        title: 'Step 1: Generate Right-Aligned Shifted Partial Products',
        html: `<div class="mono-block" tabindex="0">${multBlock}</div>`
      });
      steps.push({
        title: 'Step 2: Sum Shifted Partial Products',
        html: `${sumText} (${da.toString()} &times; ${db.toString()} = ${(da * db).toString()}<sub>10</sub>).`
      });
      return {
        summary: `${ca} &times; ${cb} = ${prod}`,
        announcement: `Multiplication complete. ${ca} times ${cb} equals ${prod}.`,
        steps
      };
    }

    if (op === '/') {
      if (db === 0n) {
        return {
          error: 'Division by zero is undefined. Enter a non-zero binary divisor.',
          summary: '',
          steps: []
        };
      }
      const div = longDivideBinary(ca, cb);
      steps.push({
        title: 'Step 1: Bit-by-Bit Binary Long Division',
        html: div.trace.join('<br />')
      });
      steps.push({
        title: 'Step 2: Final Quotient & Remainder',
        html: `Quotient = <strong>${div.quotient}<sub>2</sub></strong> (${(da / db).toString()}<sub>10</sub>), Remainder = <strong>${div.remainder}<sub>2</sub></strong> (${(da % db).toString()}<sub>10</sub>).`
      });
      return {
        summary: `${ca} &divide; ${cb} = ${div.quotient} R ${div.remainder}`,
        announcement: `Division complete. ${ca} divided by ${cb} equals ${div.quotient} remainder ${div.remainder}.`,
        steps
      };
    }
  }

  return {
    normalizeInput,
    validateInput,
    isValid,
    toBigInt,
    fromBigInt,
    convertAll,
    explainConversion,
    explainArithmetic
  };
})();
