// Presentation & interactive UI helpers. Calculation logic remains in app.js.
(() => {
  const $ = (id) => document.getElementById(id);

  // 1. Dim outdated results immediately when any input or selector changes
  [
    ['converterForm', 'convResultSection', 'convExampleSelect'],
    ['arithmeticForm', 'arithResultSection', 'arithExampleSelect']
  ].forEach(([formId, resultId, exampleId]) => {
    const form = $(formId);
    const result = $(resultId);
    const setStale = (isStale) => result.classList.toggle('stale', isStale);

    form.addEventListener('input', () => setStale(true));
    form.addEventListener('change', () => setStale(true));
    form.addEventListener('submit', () => setStale(false));
    $(exampleId).addEventListener('change', () => setStale(false));
  });

  $('swapBasesBtn').addEventListener('click', () => {
    $('convResultSection').classList.add('stale');
  });

  // 2. Allow clicking any of the 4 cross-base reference tiles to switch To Base and re-run
  document.querySelectorAll('.ref-tile[data-target-base]').forEach((tile) => {
    tile.addEventListener('click', () => {
      const targetBase = tile.dataset.targetBase;
      const toBaseEl = $('toBase');
      if (toBaseEl && targetBase) {
        toBaseEl.value = targetBase;
        toBaseEl.dispatchEvent(new Event('change'));
        $('converterForm').dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });
  });

  // 3. Link each right-to-left column explanation step to its matching column in the grid
  const steps = $('arithStepsContainer');
  const gridHint = $('arithGridHint');

  const highlightColumn = (e) => {
    const li = e.target.closest('li[tabindex]');
    const grid = steps.querySelector('.arith-grid');
    if (!li || !grid) return;

    const items = [...li.parentNode.children];
    const cells = [...grid.querySelectorAll('.arith-cell')];
    const match = grid.style.gridTemplateColumns.match(/\d+/);
    if (!match) return;

    const cols = Number(match[0]);
    const col = cols - 1 - items.indexOf(li);
    items.forEach((x) => x.classList.toggle('on', x === li));
    cells.forEach((c, i) => c.classList.toggle('on', i % cols === col));
  };

  const clearHighlight = () => {
    steps.querySelectorAll('li.on').forEach((li) => li.classList.remove('on'));
    steps.querySelectorAll('.arith-cell.on').forEach((cell) => cell.classList.remove('on'));
  };

  ['click', 'focusin', 'mouseover'].forEach((evt) => steps.addEventListener(evt, highlightColumn));
  steps.addEventListener('mouseleave', clearHighlight);

  new MutationObserver(() => {
    const hasGrid = Boolean(steps.querySelector('.arith-grid'));
    if (gridHint) {
      gridHint.classList.toggle('d-none', !hasGrid);
    }
    steps.querySelectorAll('li').forEach((li) => {
      li.tabIndex = 0;
    });
  }).observe(steps, { childList: true });
})();
