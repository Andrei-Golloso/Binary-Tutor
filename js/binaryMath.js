/**
 * binaryMath.js
 * Pure calculation utilities for Binary-Tutor v1.0
 */

const BinaryMath = (() => {
  function isValidBinary(str) {
    return /^[01]+$/.test(str);
  }

  function stripLeadingZeros(binStr) {
    const stripped = binStr.replace(/^0+/, '');
    return stripped === '' ? '0' : stripped;
  }

  function padBinary(binStr, width) {
    return binStr.padStart(width, '0');
  }

  function binaryToDecimal(binStr) {
    if (!isValidBinary(binStr)) return null;
    return parseInt(binStr, 2);
  }

  function decimalToBinary(decNum) {
    if (!Number.isInteger(decNum) || decNum < 0) return null;
    return decNum.toString(2);
  }

  function getDivisionSteps(decNum) {
    if (decNum === 0) {
      return [{ dividend: 0, quotient: 0, remainder: 0 }];
    }
    const steps = [];
    let current = decNum;
    while (current > 0) {
      const quotient = Math.floor(current / 2);
      const remainder = current % 2;
      steps.push({ dividend: current, quotient, remainder });
      current = quotient;
    }
    return steps;
  }

  function getSubtractionSteps(decNum) {
    if (decNum === 0) {
      return {
        binary: '0',
        steps: [{ power: 0, weight: 1, before: 0, fits: false, bit: 0, after: 0 }]
      };
    }
    let maxPower = 0;
    while (Math.pow(2, maxPower + 1) <= decNum) {
      maxPower++;
    }
    let remaining = decNum;
    const steps = [];
    let binary = '';
    for (let p = maxPower; p >= 0; p--) {
      const weight = Math.pow(2, p);
      const fits = remaining >= weight;
      const bit = fits ? 1 : 0;
      const after = fits ? remaining - weight : remaining;
      steps.push({ power: p, weight, before: remaining, fits, bit, after });
      binary += bit;
      remaining = after;
    }
    return { binary, steps };
  }

  function addBinaryWithCarries(binA, binB) {
    const maxLen = Math.max(binA.length, binB.length);
    const a = padBinary(binA, maxLen);
    const b = padBinary(binB, maxLen);

    const carries = new Array(maxLen + 1).fill(0);
    const resultBits = new Array(maxLen).fill(0);
    const columnNotes = [];

    let carry = 0;
    for (let i = maxLen - 1; i >= 0; i--) {
      const bitA = Number(a[i]);
      const bitB = Number(b[i]);
      const sum = bitA + bitB + carry;
      const resBit = sum % 2;
      const nextCarry = sum >= 2 ? 1 : 0;

      resultBits[i] = resBit;
      carries[i] = nextCarry;

      columnNotes.unshift({
        colFromRight: maxLen - 1 - i,
        bitA,
        bitB,
        carryIn: carry,
        sum,
        resBit,
        carryOut: nextCarry
      });

      carry = nextCarry;
    }

    const finalBits = carry === 1 ? ['1', ...resultBits] : resultBits;
    return {
      paddedA: a,
      paddedB: b,
      carries,
      result: stripLeadingZeros(finalBits.join('')),
      rawResult: finalBits.join(''),
      hasOverflowCarry: carry === 1,
      columnNotes
    };
  }

  function subtractBinaryWithBorrows(binA, binB) {
    const decA = binaryToDecimal(binA);
    const decB = binaryToDecimal(binB);
    if (decA < decB) {
      return { error: 'For unsigned subtraction in v1, First Number (A) must be greater than or equal to Second Number (B).' };
    }

    const maxLen = Math.max(binA.length, binB.length);
    const aArr = padBinary(binA, maxLen).split('').map(Number);
    const bArr = padBinary(binB, maxLen).split('').map(Number);
    const workingA = [...aArr];
    const borrows = new Array(maxLen).fill(null);
    const resultBits = new Array(maxLen).fill(0);
    const notes = [];

    for (let i = maxLen - 1; i >= 0; i--) {
      let top = workingA[i];
      const bottom = bArr[i];
      let borrowed = false;

      if (top < bottom) {
        let j = i - 1;
        while (j >= 0 && workingA[j] === 0) {
          workingA[j] = 1;
          borrows[j] = '1';
          j--;
        }
        workingA[j] -= 1;
        borrows[j] = String(workingA[j]);
        top += 2;
        borrows[i] = '2';
        borrowed = true;
      }

      const diff = top - bottom;
      resultBits[i] = diff;
      notes.unshift({
        colFromRight: maxLen - 1 - i,
        origA: aArr[i],
        effectiveA: top,
        bitB: bottom,
        borrowed,
        diff
      });
    }

    return {
      paddedA: aArr.join(''),
      paddedB: bArr.join(''),
      borrows,
      result: stripLeadingZeros(resultBits.join('')),
      rawResult: resultBits.join(''),
      notes
    };
  }

  function multiplyBinary(binA, binB) {
    const a = stripLeadingZeros(binA);
    const b = stripLeadingZeros(binB);
    const partials = [];

    for (let i = b.length - 1; i >= 0; i--) {
      const shift = b.length - 1 - i;
      const bit = Number(b[i]);
      const baseRow = bit === 1 ? a : '0'.repeat(a.length);
      partials.push({
        bit,
        shift,
        row: baseRow + '0'.repeat(shift)
      });
    }

    const decProduct = binaryToDecimal(a) * binaryToDecimal(b);
    return {
      a,
      b,
      partials,
      result: decimalToBinary(decProduct)
    };
  }

  function divideBinary(binA, binB) {
    const dividend = stripLeadingZeros(binA);
    const divisor = stripLeadingZeros(binB);
    const decDivisor = binaryToDecimal(divisor);

    if (decDivisor === 0) {
      return { error: 'Cannot divide by zero.' };
    }

    const steps = [];
    let current = '';
    let quotient = '';

    for (let i = 0; i < dividend.length; i++) {
      current = stripLeadingZeros(current + dividend[i]);
      const currentDec = binaryToDecimal(current);
      if (currentDec >= decDivisor) {
        const remDec = currentDec - decDivisor;
        const remBin = decimalToBinary(remDec);
        quotient += '1';
        steps.push({
          index: i,
          working: current,
          quotientBit: '1',
          subtracted: divisor,
          remainder: remBin
        });
        current = remBin === '0' ? '' : remBin;
      } else {
        quotient += '0';
        steps.push({
          index: i,
          working: current,
          quotientBit: '0',
          subtracted: '0'.repeat(divisor.length),
          remainder: current
        });
      }
    }

    return {
      dividend,
      divisor,
      quotient: stripLeadingZeros(quotient),
      remainder: current === '' ? '0' : stripLeadingZeros(current),
      steps
    };
  }

  return {
    isValidBinary,
    stripLeadingZeros,
    padBinary,
    binaryToDecimal,
    decimalToBinary,
    getDivisionSteps,
    getSubtractionSteps,
    addBinaryWithCarries,
    subtractBinaryWithBorrows,
    multiplyBinary,
    divideBinary
  };
})();
