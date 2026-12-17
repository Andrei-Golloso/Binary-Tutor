const BinaryMath = (() => {
  const PATTERNS = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9A-Fa-f]+$/
  };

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

  function subtractBinary(a, b) {
    const da = toDec(a, 2);
    const db = toDec(b, 2);
    const neg = da < db;
    const diff = Math.abs(da - db);
    return { result: (neg ? '-' : '') + fromDec(diff, 2), da, db, neg };
  }

  function multiplyBinary(a, b) {
    const partials = [];
    for (let i = b.length - 1; i >= 0; i--) {
      const shift = b.length - 1 - i;
      const bit = b[i];
      const base = bit === '1' ? a : '0'.repeat(a.length);
      partials.push({ bit, shift, line: base + '0'.repeat(shift) });
    }
    const prod = toDec(a, 2) * toDec(b, 2);
    return { result: fromDec(prod, 2), partials };
  }

  function divideBinary(a, b) {
    const da = toDec(a, 2);
    const db = toDec(b, 2);
    if (db === 0) return { error: 'Cannot divide by zero.' };
    const q = Math.floor(da / db);
    const r = da % db;
    return { quotient: fromDec(q, 2), remainder: fromDec(r, 2), da, db, q, r };
  }

  return { isValid, toDec, fromDec, convertAll, addBinary, subtractBinary, multiplyBinary, divideBinary };
})();
