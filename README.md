# Binary-Tutor (v1.4)

Number systems and binary arithmetic web tool built with HTML, CSS, Bootstrap 5, and vanilla JavaScript.

## What's Fixed & New in v1.4
- **Restored Keyboard `Enter` Flow in Practice Mode**: Replaced `practiceInput.disabled = true` with `practiceInput.readOnly = true` and `practiceInput.focus()` so pressing `Enter` after answering cleanly advances to the next question.
- **WCAG AA Contrast Across Light & Dark Themes**: Updated primary/secondary text and active tab colors in `css/styles.css` to meet >= 4.5:1 contrast in both themes.
- **Complete Screen-Reader & ARIA Accessibility**: Added a persistent `visually-hidden` live-status announcer (`#srStatus`), a label for `#practiceInput`, and `aria-controls` / `aria-labelledby` relationships across all tabs and tabpanels.
- **Walkthrough & Mobile Header Polish**: Added flex wrapping on the top header for narrow screens, pluralized multi-group leading-zero explanations in Octal ↔ Hexadecimal conversions, clarified binary `10₂` borrowing in subtraction, and displayed the explicit partial-product sum in multiplication.

## Author
Andrei Golloso
