/**
 * tutorEngine.js
 * Renders step-by-step educational explanations for Binary-Tutor v1.0
 */

const TutorEngine = (() => {
  function renderBinToDec(binStr) {
    const len = binStr.length;
    const activeTerms = [];
    const expansionParts = [];
    let cardsHtml = '<div class="bit-grid mb-3">';

    for (let i = 0; i < len; i++) {
      const bit = Number(binStr[i]);
      const power = len - 1 - i;
      const weight = Math.pow(2, power);
      const isOn = bit === 1;

      if (isOn) {
        activeTerms.push(weight);
      }
      expansionParts.push(`(${bit} &times; 2<sup>${power}</sup>)`);

      cardsHtml += `
        <div class="bit-card ${isOn ? 'bit-on' : ''}" data-bit-index="${i}" title="Click to toggle bit">
          <div class="bit-power">2<sup>${power}</sup></div>
          <div class="bit-val">${bit}</div>
          <div class="bit-weight">${weight}</div>
        </div>
      `;
    }
    cardsHtml += '</div>';

    const total = BinaryMath.binaryToDecimal(binStr);
    const sumFormula = activeTerms.length > 0 ? activeTerms.join(' + ') : '0';

    return `
      <p class="small text-body-secondary mb-2">
        <strong>Step 1:</strong> Assign each bit a positional weight starting from <code>2<sup>0</sup> = 1</code> on the right. Click any card below to toggle its bit:
      </p>
      ${cardsHtml}
      <p class="small text-body-secondary mb-1">
        <strong>Step 2:</strong> Multiply each bit by its positional weight:
      </p>
      <div class="p-2 rounded bg-body-tertiary font-monospace small mb-3">
        ${expansionParts.join(' + ')}
      </div>
      <p class="small text-body-secondary mb-1">
        <strong>Step 3:</strong> Add the weights where the bit is <code>1</code>:
      </p>
      <div class="p-2 rounded bg-body-tertiary font-monospace fw-semibold">
        ${sumFormula} = <span class="text-primary">${total}</span>
      </div>
    `;
  }

  function renderDecToBinDivision(decNum) {
    const steps = BinaryMath.getDivisionSteps(decNum);
    const rows = steps.map((s, idx) => `
      <tr>
        <td>${s.dividend} &divide; 2</td>
        <td>${s.quotient}</td>
        <td>
          <span class="remainder-badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">
            ${s.remainder}
          </span>
          ${idx === 0 ? '<span class="small text-body-secondary ms-2">&larr; LSB (rightmost)</span>' : ''}
          ${idx === steps.length - 1 && steps.length > 1 ? '<span class="small text-body-secondary ms-2">&larr; MSB (leftmost)</span>' : ''}
        </td>
      </tr>
    `).join('');

    const binary = BinaryMath.decimalToBinary(decNum);

    return `
      <p class="small text-body-secondary mb-2">
        <strong>Repeated Division by 2:</strong> Divide the quotient repeatedly by <code>2</code> until it reaches <code>0</code>, then read the remainders from <strong>bottom to top</strong>.
      </p>
      <div class="table-responsive mb-3">
        <table class="table table-sm table-bordered division-table mb-0">
          <thead class="table-light">
            <tr>
              <th>Division</th>
              <th>Quotient</th>
              <th>Remainder</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="p-2 rounded bg-body-tertiary font-monospace small">
        Reading remainders bottom-to-top &uarr; : <strong class="text-primary fs-6">${binary}</strong>
      </div>
    `;
  }

  function renderDecToBinSubtraction(decNum) {
    const { binary, steps } = BinaryMath.getSubtractionSteps(decNum);
    const rows = steps.map(s => `
      <tr class="${s.fits ? 'table-primary' : ''}">
        <td>2<sup>${s.power}</sup> = ${s.weight}</td>
        <td>${s.before} &ge; ${s.weight}?</td>
        <td><strong>${s.fits ? 'Yes &rarr; 1' : 'No &rarr; 0'}</strong></td>
        <td>${s.fits ? `${s.before} &minus; ${s.weight} = ${s.after}` : `${s.before}`}</td>
      </tr>
    `).join('');

    return `
      <p class="small text-body-secondary mb-2">
        <strong>Positional Subtraction:</strong> Find the largest power of 2 that fits into <code>${decNum}</code>, subtract it, and place a <code>1</code> in that column (or <code>0</code> if it does not fit).
      </p>
      <div class="table-responsive mb-3">
        <table class="table table-sm table-bordered division-table mb-0">
          <thead>
            <tr>
              <th>Place Value</th>
              <th>Check</th>
              <th>Bit</th>
              <th>Remaining</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="p-2 rounded bg-body-tertiary font-monospace small">
        Resulting bits left-to-right: <strong class="text-primary fs-6">${binary}</strong>
      </div>
    `;
  }

  function renderAddition(binA, binB) {
    const data = BinaryMath.addBinaryWithCarries(binA, binB);
    const width = data.paddedA.length + 1;

    const carryCells = ['<td class="small text-body-secondary">carry</td>'];
    for (let i = 0; i < width; i++) {
      const c = data.carries[i];
      carryCells.push(`<td class="paper-carry">${c ? c : ''}</td>`);
    }

    const rowACells = ['<td></td>', '<td></td>', ...data.paddedA.split('').map(b => `<td>${b}</td>`)];
    const rowBCells = ['<td class="text-primary fw-bold">+</td>', '<td></td>', ...data.paddedB.split('').map(b => `<td>${b}</td>`)];

    const paddedRes = data.rawResult.padStart(width, ' ');
    const resCells = ['<td></td>', ...paddedRes.split('').map(b => `<td class="fw-bold text-primary">${b === ' ' ? '' : b}</td>`)];

    const notesList = data.columnNotes.map(n => `
      <li>
        Col 2<sup>${n.colFromRight}</sup>: <code>${n.bitA} + ${n.bitB}</code>
        ${n.carryIn ? `+ carry <code>1</code>` : ''} = <code>${n.sum}</code>
        &rarr; write <strong>${n.resBit}</strong>${n.carryOut ? ', carry <strong class="text-warning">1</strong>' : ''}
      </li>
    `).join('');

    return `
      <div class="paper-math-wrapper mb-3">
        <table class="paper-table">
          <tr>${carryCells.join('')}</tr>
          <tr>${rowACells.join('')}</tr>
          <tr>${rowBCells.join('')}</tr>
          <tr class="paper-divider">${resCells.join('')}</tr>
        </table>
      </div>
      <p class="small fw-semibold mb-1">Column-by-Column Breakdown (Right to Left):</p>
      <ul class="small text-body-secondary mb-0 ps-3">${notesList}</ul>
    `;
  }

  function renderSubtraction(binA, binB) {
    const data = BinaryMath.subtractBinaryWithBorrows(binA, binB);
    if (data.error) {
      return `<div class="alert alert-warning mb-0">${data.error}</div>`;
    }

    const borrowCells = ['<td class="small text-body-secondary">borrow</td>', ...data.borrows.map(b => `<td class="paper-borrow">${b !== null ? b : ''}</td>`)];
    const rowACells = ['<td></td>', ...data.paddedA.split('').map(b => `<td>${b}</td>`)];
    const rowBCells = ['<td class="text-primary fw-bold">&minus;</td>', ...data.paddedB.split('').map(b => `<td>${b}</td>`)];
    const resCells = ['<td></td>', ...data.rawResult.split('').map(b => `<td class="fw-bold text-primary">${b}</td>`)];

    const notesList = data.notes.map(n => `
      <li>
        Col 2<sup>${n.colFromRight}</sup>:
        ${n.borrowed
          ? `<code>0 &minus; 1</code> requires borrowing <code>2</code> from the left &rarr; <code>2 &minus; 1 = <strong>${n.diff}</strong></code>`
          : `<code>${n.effectiveA} &minus; ${n.bitB} = <strong>${n.diff}</strong></code>`}
      </li>
    `).join('');

    return `
      <div class="paper-math-wrapper mb-3">
        <table class="paper-table">
          <tr>${borrowCells.join('')}</tr>
          <tr>${rowACells.join('')}</tr>
          <tr>${rowBCells.join('')}</tr>
          <tr class="paper-divider">${resCells.join('')}</tr>
        </table>
      </div>
      <p class="small fw-semibold mb-1">Borrow &amp; Column Breakdown (Right to Left):</p>
      <ul class="small text-body-secondary mb-0 ps-3">${notesList}</ul>
    `;
  }

  function renderMultiplication(binA, binB) {
    const data = BinaryMath.multiplyBinary(binA, binB);
    const totalCols = data.result.length + 1;

    function makeRow(prefix, str, extraClass = '') {
      const padded = str.padStart(totalCols - 1, ' ');
      const cells = [`<td class="text-primary fw-bold">${prefix}</td>`];
      for (const ch of padded) {
        cells.push(`<td class="${extraClass}">${ch === ' ' ? '' : ch}</td>`);
      }
      return `<tr>${cells.join('')}</tr>`;
    }

    const partialRows = data.partials.map((p, idx) =>
      makeRow(idx === data.partials.length - 1 && data.partials.length > 1 ? '+' : '', p.row, 'text-body-secondary')
    ).join('');

    return `
      <p class="small text-body-secondary mb-2">
        Multiply the multiplicand by each bit of the multiplier (shifting left by 1 place each row), then add the partial products:
      </p>
      <div class="paper-math-wrapper mb-3">
        <table class="paper-table">
          ${makeRow('', data.a)}
          ${makeRow('&times;', data.b)}
          <tr class="paper-divider"><td colspan="${totalCols}" style="height:4px;padding:0;"></td></tr>
          ${partialRows}
          <tr class="paper-divider"><td colspan="${totalCols}" style="height:4px;padding:0;"></td></tr>
          ${makeRow('', data.result, 'fw-bold text-primary')}
        </table>
      </div>
    `;
  }

  function renderDivision(binA, binB) {
    const data = BinaryMath.divideBinary(binA, binB);
    if (data.error) {
      return `<div class="alert alert-warning mb-0">${data.error}</div>`;
    }

    const rows = data.steps.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${s.working}</td>
        <td>${s.quotientBit === '1' ? `Yes (&ge; ${data.divisor})` : `No (&lt; ${data.divisor})`}</td>
        <td><strong>${s.quotientBit}</strong></td>
        <td>${s.remainder}</td>
      </tr>
    `).join('');

    return `
      <p class="small text-body-secondary mb-2">
        Bring down one bit of <code>${data.dividend}</code> at a time and compare against divisor <code>${data.divisor}</code>:
      </p>
      <div class="table-responsive mb-3">
        <table class="table table-sm table-bordered division-table mb-0">
          <thead>
            <tr>
              <th>Step</th>
              <th>Working Bits</th>
              <th>Fits Divisor?</th>
              <th>Quotient Bit</th>
              <th>Remainder</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="p-2 rounded bg-body-tertiary font-monospace small">
        Quotient: <strong class="text-primary">${data.quotient}</strong> &nbsp;|&nbsp; Remainder: <strong>${data.remainder}</strong>
      </div>
    `;
  }

  return {
    renderBinToDec,
    renderDecToBinDivision,
    renderDecToBinSubtraction,
    renderAddition,
    renderSubtraction,
    renderMultiplication,
    renderDivision
  };
})();
