# Binary-Tutor (v1.7)

Number systems and binary arithmetic web tool built with HTML, CSS, Bootstrap 5, and vanilla JavaScript.

## What's Fixed & New in v1.7
- **Consistent Negative Subtraction Walkthrough**: Displays the positive magnitude difference (`101 - 011 = 10`) in the subtraction table and explicitly applies the minus sign afterward (`-10`) when `A < B`.
- **Accurate Zero-Multiplicand Multiplication Summary**: Handles zero multiplicands explicitly (`0 × 111111111`) instead of counting multiplier bits as non-zero partial products.
- **Invisible Zero-Width Character Stripping**: Strips zero-width spaces (`\u200B`, `\u200C`, `\u200D`, `\uFEFF`) when normalizing pasted inputs.
- **Dual Invalid Operand Highlighting & Dropdown Reset**: Highlights both operands simultaneously in Arithmetic when both are invalid, and resets the Examples dropdown when inputs are manually edited.
- **Accurate Accessibility Documentation**: Updated CSS comments and README wording to describe the high-contrast (>= 3:1) focus indicators accurately.

## Author
Andrei Golloso
