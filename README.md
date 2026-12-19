# Binary-Tutor

An interactive web-based learning tool for **number system conversions** and **binary arithmetic**, built with **HTML5, CSS3, Bootstrap 5, and vanilla JavaScript**.

Instead of only displaying final answers, Binary-Tutor walks through the exact mathematical steps behind every conversion and operation—modeled after *The Organic Chemistry Tutor* number systems curriculum.

🔗 **Live Demo:** [andrei-golloso.github.io/Binary-Tutor](https://andrei-golloso.github.io/Binary-Tutor/)

---

## Key Features

### 1. Base Conversion Calculator (`Convert`)
* **12 Conversion Paths:** Converts between **Binary (Base 2)**, **Octal (Base 8)**, **Decimal (Base 10)**, and **Hexadecimal (Base 16)** in any direction, plus a one-click base swap button.
* **Curriculum-Aligned Walkthroughs:**
  * *Decimal → Binary / Octal / Hex:* Repeated division with remainder tracking and hex digit mapping (`10–15 → A–F`).
  * *Binary / Octal / Hex → Decimal:* Positional place-value expansion ($d \times b^n$).
  * *Binary ↔ Octal & Binary ↔ Hexadecimal:* Direct 3-bit and 4-bit grouping without converting through decimal.
  * *Octal ↔ Hexadecimal:* Step-by-step conversion using Binary as an intermediate bridge.
* **All-Base Summary Grid:** Displays the input value simultaneously in `BIN`, `OCT`, `DEC`, and `HEX`, paired with worked examples and real-time character validation.

### 2. Binary Arithmetic Calculator (`Arithmetic`)
* **Four Core Operations:** Supports **Addition (`+`)**, **Subtraction (`−`)**, **Multiplication (`×`)**, and **Division (`÷`)** for arbitrary-length unsigned binary integers (`BigInt`).
* **Step-by-Step Visual Breakdown:**
  * *Addition:* Column-by-column bit addition showing carry bits.
  * *Subtraction:* Bit-by-bit borrowing table; when $A < B$, calculates the positive magnitude difference first and explicitly applies the negative sign afterward.
  * *Multiplication:* Shift-and-add partial products with explicit handling for zero multiplicands.
  * *Division:* Long binary division showing step-by-step quotient bits and remainder.

### 3. Interactive Practice Mode (`Practice`)
* Randomly generated base conversion and binary arithmetic problems with live score tracking (`Score: X / Y`), instant answer validation, and helpful error feedback.

### 4. Reference Cheat Sheet & UI/UX
* **0–15 Reference Modal:** Quick-lookup table mapping Decimal (`0–15`), 4-Bit Binary (`0000–1111`), Octal (`0–17`), and Hexadecimal (`0–F`).
* **Light & Dark Theme Toggle:** Persists theme preference cleanly across sessions.
* **Input Normalization & Accessibility:** Automatically strips invisible zero-width Unicode characters from pasted inputs, highlights invalid operands clearly, and uses high-contrast ($\ge 3:1$) focus indicators.

---

## Tech Stack

* **Frontend:** HTML5, CSS3 (Custom Properties for Light/Dark theming), Bootstrap 5
* **Logic:** Vanilla JavaScript (`BigInt` precision for arbitrarily large integers)
* **Hosting:** GitHub Pages

---

## Running Locally

Because Binary-Tutor is built with static frontend files (HTML, CSS, and vanilla JavaScript), **no backend database or PHP setup is required**. You can run it locally using any of the three methods below:

### Option 1: Using XAMPP (or Laragon)
1. Navigate to your XAMPP `htdocs` folder (typically `C:\xampp\htdocs\`) and clone the repository:
   ```bash
   cd C:\xampp\htdocs
   git clone [https://github.com/Andrei-Golloso/Binary-Tutor.git](https://github.com/Andrei-Golloso/Binary-Tutor.git)
   ```
2. Open the **XAMPP Control Panel** and click **Start** next to **Apache**.
3. Open your browser and visit:
   ```text
   http://localhost/Binary-Tutor/
   ```

### Option 2: Using VS Code Live Server
1. Clone the repository anywhere on your computer:
   ```bash
   git clone [https://github.com/Andrei-Golloso/Binary-Tutor.git](https://github.com/Andrei-Golloso/Binary-Tutor.git)
   ```
2. Open the `Binary-Tutor` folder in **Visual Studio Code**.
3. Right-click `index.html` and select **Open with Live Server** (requires the *Live Server* extension).

### Option 3: Direct Browser Open (No Server Needed)
1. Clone the repository or click **Code → Download ZIP** on GitHub and extract it.
2. Double-click `index.html` to open it directly in Chrome, Brave, Edge, or Firefox.