const BinaryMath = (() => {
  const PATTERNS = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9A-Fa-f]+$/
  };

  const NAMES = { 2: 'Binary', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' };

  function isValid(val, base) {
    const s = String(val).trim();
    return s.length > 0 && Boolean(PATTERNS[base]?.test(s));
  }

  function toDec(val, base) {
    return parseInt(String(val).trim(), Number(base));
  }

  function fromDec(dec, base) {
    return Number(dec).toString(Number(base)).toUpperCase();
  }

  function convertAll(val, fromBase) {
    const d = toDec(val, fromBase);
    return {
      2: fromDec(d, 2),
      8: fromDec(d, 8),
      10: fromDec(d, 10),
      16: fromDec(d, 16)
    };
  }

  function explainConversion(raw, fromBase, toBase) {
    const val = raw.trim().toUpperCase();
    const f = Number(fromBase);
    const t = Number(toBase);
    const all = convertAll(val, f);
    const steps = [];
    let tag = 'Direct Conversion';

    if (f === t) {
      steps.push({
        title: 'Identity Conversion',
        html: `Both bases are <strong>${NAMES[f]} (Base ${f})</strong>, so the value stays <code>${val}</code>.`
      });
      return { result: val, all, steps, tag: 'Same Base' };
    }

    if ((f === 8 && t === 16) || (f === 16 && t === 8)) {
      tag = 'Binary Bridge (Base 2)';
      const fromBits = f === 8 ? 3 : 4;
      const toBits = t === 8 ? 3 : 4;
      const bin = all[2];
      const padded = bin.padStart(Math.ceil(bin.length / toBits) * toBits, '0');
      const groups = padded.match(new RegExp(`.{1,${toBits}}`, 'g')) || [];

      steps.push({
        title: `Step 1: Convert ${NAMES[f]} to Binary (${fromBits}-bit groups)`,
        html: `Expanding each ${NAMES[f]} digit into ${fromBits} binary bits produces: <span class="bit-group">${bin}</span>`
      });
      steps.push({
        title: `Step 2: Regroup Binary into ${toBits}-bit blocks from right to left`,
        html: groups.map(g => `<span class="bit-group">${g}</span>`).join(' ')
      });
      steps.push({
        title: `Step 3: Convert each ${toBits}-bit group to ${NAMES[t]}`,
        html: groups.map(g => `<code>${g}</code> &rarr; <strong>${parseInt(g, 2).toString(t).toUpperCase()}</strong>`).join(' &nbsp;|&nbsp; ')
      });
    } else if (f === 10) {
      tag = `Repeated Division by ${t}`;
      let n = Number(val);
      const lines = [];
      if (n === 0) lines.push(`0 &divide; ${t} = 0 remainder <strong>0</strong>`);
      while (n > 0) {
        const rem = n % t;
        const hexNote = (t === 16 && rem >= 10) ? ` (${rem.toString(16).toUpperCase()})` : '';
        lines.push(`${n} &divide; ${t} = ${Math.floor(n / t)} remainder <strong>${rem}${hexNote}</strong>`);
        n = Math.floor(n / t);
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
      const bin = all[2];
      const padded = bin.padStart(Math.ceil(bin.length / bits) * bits, '0');
      const groups = padded.match(new RegExp(`.{1,${bits}}`, 'g')) || [];
      steps.push({
        title: `Step 1: Represent in ${bits}-bit Binary groups`,
        html: groups.map(g => `<span class="bit-group">${g}</span>`).join(' ')
      });
      steps.push({
        title: `Step 2: Map to ${NAMES[t]} (Base ${t})`,
        html: `Result = <strong>${all[t]}<sub>${t}</sub></strong>`
      });
    }

    return { result: all[t], all, steps, tag };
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

    return { result: sum.join(''), pa, pb, carries: carries.join(''), cols };
  }

  function explainArithmetic(a, op, b) {
    const ca = a.trim();
    const cb = b.trim();
    const da = toDec(ca, 2);
    const db = toDec(cb, 2);
    const steps = [];

    if (op === '+') {
      const res = addBinary(ca, cb);
      steps.push({
        title: 'Step 1: Align Bits and Track Carries',
        html: `<div class="mono-block">Carry: ${res.carries}
  A  :  ${res.pa}  (${da})
+ B  :  ${res.pb}  (${db})
${'-'.repeat(res.pa.length + 14)}
Sum  : ${res.result.padStart(res.pa.length + 1, ' ')}  (${da + db})</div>`
      });
      steps.push({
        title: 'Step 2: Column-by-Column Breakdown',
        html: res.cols.map(c => `Col ${c.col}: ${c.ba} + ${c.bb} + carry(${c.carryIn}) &rarr; write <strong>${c.bit}</strong>, carry <strong>${c.carryOut}</strong>`).join('<br />')
      });
      return { summary: `${ca} + ${cb} = ${res.result}`, steps };
    }

    if (op === '-') {
      const neg = da < db;
      const diff = Math.abs(da - db);
      const binDiff = (neg ? '-' : '') + fromDec(diff, 2);
      steps.push({
        title: 'Step 1: Convert Operands to Decimal to Verify Borrow',
        html: `<code>${ca}<sub>2</sub></code> = ${da}<sub>10</sub> and <code>${cb}<sub>2</sub></code> = ${db}<sub>10</sub>`
      });
      steps.push({
        title: 'Step 2: Subtract and Express in Binary',
        html: `${da} &minus; ${db} = ${da - db}<sub>10</sub> = <strong>${binDiff}<sub>2</sub></strong>`
      });
      return { summary: `${ca} &minus; ${cb} = ${binDiff}`, steps };
    }

    if (op === '*') {
      const partials = [];
      for (let i = cb.length - 1; i >= 0; i--) {
        const shift = cb.length - 1 - i;
        const bit = cb[i];
        const base = bit === '1' ? ca : '0'.repeat(ca.length);
        partials.push(`Bit ${bit} (shift ${shift}): ${base + '0'.repeat(shift)}`);
      }
      const prod = fromDec(da * db, 2);
      steps.push({
        title: 'Step 1: Compute Shifted Partial Products',
        html: `<div class="mono-block">${partials.join('
')}</div>`
      });
      steps.push({
        title: 'Step 2: Add Partial Products',
        html: `${da} &times; ${db} = ${da * db}<sub>10</sub> = <strong>${prod}<sub>2</sub></strong>`
      });
      return { summary: `${ca} &times; ${cb} = ${prod}`, steps };
    }

    if (op === '/') {
      if (db === 0) return { summary: 'Cannot divide by zero.', steps: [{ title: 'Error', html: 'Division by zero is undefined.' }] };
      const q = Math.floor(da / db);
      const r = da % db;
      const bq = fromDec(q, 2);
      const br = fromDec(r, 2);
      steps.push({
        title: 'Step 1: Perform Binary Long Division',
        html: `${da} &divide; ${db} = quotient <strong>${q}</strong>, remainder <strong>${r}</strong>`
      });
      steps.push({
        title: 'Step 2: Express Quotient & Remainder in Binary',
        html: `Quotient = <strong>${bq}<sub>2</sub></strong>, Remainder = <strong>${br}<sub>2</sub></strong>`
      });
      return { summary: `${ca} &divide; ${cb} = ${bq} R ${br}`, steps };
    }
  }

  return { isValid, fromDec, explainConversion, explainArithmetic };
})();
