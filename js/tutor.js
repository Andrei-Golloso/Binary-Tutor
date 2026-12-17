const BinaryTutor = (() => {
  const NAMES = { 2: 'Binary', 8: 'Octal', 10: 'Decimal', 16: 'Hexadecimal' };

  function explainConversion(raw, fromBase, toBase) {
    const val = raw.trim().toUpperCase();
    const f = Number(fromBase);
    const t = Number(toBase);
    const all = BinaryMath.convertAll(val, f);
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

  function explainArithmetic(a, op, b) {
    const ca = a.trim();
    const cb = b.trim();
    const da = BinaryMath.toDec(ca, 2);
    const db = BinaryMath.toDec(cb, 2);
    const steps = [];

    if (op === '+') {
      const res = BinaryMath.addBinary(ca, cb);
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
      const res = BinaryMath.subtractBinary(ca, cb);
      steps.push({
        title: 'Step 1: Convert Operands to Decimal to Verify Borrow',
        html: `<code>${ca}<sub>2</sub></code> = ${res.da}<sub>10</sub> and <code>${cb}<sub>2</sub></code> = ${res.db}<sub>10</sub>`
      });
      steps.push({
        title: 'Step 2: Subtract and Express in Binary',
        html: `${res.da} &minus; ${res.db} = ${res.da - res.db}<sub>10</sub> = <strong>${res.result}<sub>2</sub></strong>`
      });
      return { summary: `${ca} &minus; ${cb} = ${res.result}`, steps };
    }

    if (op === '*') {
      const res = BinaryMath.multiplyBinary(ca, cb);
      const block = res.partials.map(p => `Bit ${p.bit} (shift ${p.shift}): ${p.line}`).join('
');
      steps.push({
        title: 'Step 1: Compute Shifted Partial Products',
        html: `<div class="mono-block">${block}</div>`
      });
      steps.push({
        title: 'Step 2: Add Partial Products',
        html: `${da} &times; ${db} = ${da * db}<sub>10</sub> = <strong>${res.result}<sub>2</sub></strong>`
      });
      return { summary: `${ca} &times; ${cb} = ${res.result}`, steps };
    }

    if (op === '/') {
      const res = BinaryMath.divideBinary(ca, cb);
      if (res.error) return { summary: res.error, steps: [{ title: 'Error', html: res.error }] };
      steps.push({
        title: 'Step 1: Perform Binary Long Division',
        html: `${res.da} &divide; ${res.db} = quotient <strong>${res.q}</strong>, remainder <strong>${res.r}</strong>`
      });
      steps.push({
        title: 'Step 2: Express Quotient & Remainder in Binary',
        html: `Quotient = <strong>${res.quotient}<sub>2</sub></strong>, Remainder = <strong>${res.remainder}<sub>2</sub></strong>`
      });
      return { summary: `${ca} &divide; ${cb} = ${res.quotient} R ${res.remainder}`, steps };
    }
  }

  return { explainConversion, explainArithmetic };
})();
