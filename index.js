// index.js — Simple Calculator logic

const input = document.getElementById("value");

// helpers
const isOperator = ch => ["+", "-", "X", "/", "*"].includes(ch);
const lastChar = str => str.length ? str[str.length - 1] : "";
const replaceMulSymbol = s => s.replace(/X/g, "*").replace(/×/g, "*");

// add click handler for all buttons
document.querySelectorAll("button").forEach(btn => {
  btn.addEventListener("click", () => {
    const v = btn.textContent.trim();

    if (v === "C") {
      input.value = "";
      return;
    }

    if (v === "DEL") {
      input.value = input.value.slice(0, -1);
      return;
    }

    if (v === "=" || v === "eql-btn") {
      evaluateExpression();
      return;
    }

    // add dot only if current number segment doesn't already have a dot
    if (v === ".") {
      const current = input.value;
      // find last operator position
      const lastOpIndex = Math.max(
        current.lastIndexOf("+"),
        current.lastIndexOf("-"),
        current.lastIndexOf("X"),
        current.lastIndexOf("*"),
        current.lastIndexOf("/")
      );
      const currentNumber = current.slice(lastOpIndex + 1);
      if (currentNumber.includes(".")) return; // ignore second dot in same number
      input.value += ".";
      return;
    }

    // operator handling: convert '*' usage if needed
    if (isOperator(v)) {
      // don't allow an operator as the first char except minus (to allow negative start)
      if (input.value === "" && v !== "-") return;

      // if last char is an operator, replace it with the new one (avoid doubles)
      if (isOperator(lastChar(input.value))) {
        input.value = input.value.slice(0, -1) + v;
        return;
      }

      // append operator
      input.value += v;
      return;
    }

    // default: numbers (0-9)
    input.value += v;
  });
});

function evaluateExpression() {
  if (!input.value) return;
  // don't evaluate if ends with an operator
  if (isOperator(lastChar(input.value))) {
    input.value = input.value.slice(0, -1); // drop trailing operator
  }
  const expr = replaceMulSymbol(input.value);

  try {
    // Use Function constructor instead of eval for slightly safer evaluation
    // Wrap in parentheses to correctly evaluate unary expressions
    const result = Function('"use strict"; return (' + expr + ')')();
    // handle NaN or Infinite results
    if (typeof result === "number" && isFinite(result)) {
      input.value = String(result);
    } else {
      input.value = "Error";
    }
  } catch (e) {
    input.value = "Error";
  }
}

/* Optional: keyboard support (numbers, operators, Enter, Backspace, Escape)
   If you don't want keyboard support, remove this block.
*/
document.addEventListener("keydown", (e) => {
  // allowed keys: digits, operators, ., Enter, Backspace, Escape
  const key = e.key;

  if ((/^[0-9]$/).test(key)) {
    input.value += key;
    e.preventDefault();
    return;
  }

  if (["+", "-", "/", "*"].includes(key)) {
    // convert * to X? we keep operators standard in input but accept both
    // We'll append '*' which evaluateExpression accepts
    if (input.value === "" && key !== "-") return;
    if (isOperator(lastChar(input.value))) {
      input.value = input.value.slice(0, -1) + key;
    } else {
      input.value += key;
    }
    e.preventDefault();
    return;
  }

  if (key === ".") {
    // reuse the same dot logic
    const current = input.value;
    const lastOpIndex = Math.max(
      current.lastIndexOf("+"),
      current.lastIndexOf("-"),
      current.lastIndexOf("X"),
      current.lastIndexOf("*"),
      current.lastIndexOf("/")
    );
    const currentNumber = current.slice(lastOpIndex + 1);
    if (!currentNumber.includes(".")) input.value += ".";
    e.preventDefault();
    return;
  }

  if (key === "Enter") {
    evaluateExpression();
    e.preventDefault();
    return;
  }

  if (key === "Backspace") {
    input.value = input.value.slice(0, -1);
    e.preventDefault();
    return;
  }

  if (key === "Escape") {
    input.value = "";
    e.preventDefault();
    return;
  }
});
