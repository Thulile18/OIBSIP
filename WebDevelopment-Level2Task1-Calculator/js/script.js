const MAX_INPUT_LENGTH = 12;
const MAX_DECIMALS = 8;
const START_NUMBER = "0";
const ERROR_DIVIDE_BY_ZERO = "Cannot divide by zero";

const ADD = "+";
const SUBTRACT = "-";
const MULTIPLY = "*";
const DIVIDE = "/";

// The symbols that are shown on the screen
const SYMBOL_ADD = "+";
const SYMBOL_SUBTRACT = "−";
const SYMBOL_MULTIPLY = "×";
const SYMBOL_DIVIDE = "÷";

// ---------- Get the elements from the page ----------
const expressionScreen = document.getElementById("expression");
const mainScreen = document.getElementById("screen");
const clearButton = document.getElementById("clear-button");
const backspaceButton = document.getElementById("backspace-button");
const decimalButton = document.getElementById("decimal-button");
const equalsButton = document.getElementById("equals-button");
const numberButtons = document.querySelectorAll(".button-number");
const operatorButtons = document.querySelectorAll(".button-operator");

// ---------- Variables that remember what is happening ----------
let numbers = [];            // numbers already entered, for example 5 and 3
let operators = [];          // operators already entered, for example + and ×
let currentNumber = START_NUMBER;  // the number being typed now
let finishedExpression = ""; // the full sum shown after pressing =
let justFinished = false;    // true right after = was pressed
let hasError = false;        // true when something went wrong

// ---------- Helper functions ----------
function getSymbol(operator) {
  switch (operator) {
    case ADD:
      return SYMBOL_ADD;
    case SUBTRACT:
      return SYMBOL_SUBTRACT;
    case MULTIPLY:
      return SYMBOL_MULTIPLY;
    case DIVIDE:
      return SYMBOL_DIVIDE;
  }
}

// Turns the numbers and operators into text, for example "5 + 3 × "
function buildExpression() {
  let text = "";
  for (let i = 0; i < numbers.length; i++) {
    text += numbers[i];
    if (i < operators.length) {
      text += " " + getSymbol(operators[i]) + " ";
    }
  }
  return text;
}

// Rounds the answer so 0.1 + 0.2 shows 0.3 and not 0.30000000000000004
function roundResult(value) {
  return Number(value.toFixed(MAX_DECIMALS));
}

function resetAll() {
  numbers = [];
  operators = [];
  currentNumber = START_NUMBER;
  finishedExpression = "";
  justFinished = false;
  hasError = false;
}

function updateScreen() {
  // Small line on top
  if (justFinished) {
    expressionScreen.textContent = finishedExpression;
  } else {
    expressionScreen.textContent = buildExpression();
  }

  // Big line below
  if (hasError) {
    mainScreen.textContent = ERROR_DIVIDE_BY_ZERO;
    mainScreen.classList.add("screen-error");
  } else {
    mainScreen.classList.remove("screen-error");
    if (currentNumber === "") {
      // An operator was just pressed, so show the last number
      mainScreen.textContent = numbers[numbers.length - 1];
    } else {
      mainScreen.textContent = currentNumber;
    }
  }
}

// ---------- The calculation (no eval) ----------
// Multiplication and division happen first, then addition and subtraction.
// Returns null when the sum divides by zero.
function calculate() {
  // First pass: do × and ÷, keep + and − for later
  const newNumbers = [numbers[0]];
  const newOperators = [];

  for (let i = 0; i < operators.length; i++) {
    const nextNumber = numbers[i + 1];
    const lastIndex = newNumbers.length - 1;

    if (operators[i] === MULTIPLY) {
      newNumbers[lastIndex] = newNumbers[lastIndex] * nextNumber;
    } else if (operators[i] === DIVIDE) {
      if (nextNumber === 0) {
        return null;
      }
      newNumbers[lastIndex] = newNumbers[lastIndex] / nextNumber;
    } else {
      newOperators.push(operators[i]);
      newNumbers.push(nextNumber);
    }
  }

  // Second pass: + and − from left to right
  let result = newNumbers[0];
  for (let i = 0; i < newOperators.length; i++) {
    if (newOperators[i] === ADD) {
      result = result + newNumbers[i + 1];
    } else {
      result = result - newNumbers[i + 1];
    }
  }

  return result;
}

// ---------- What each button does ----------
function pressNumber(digit) {
  if (justFinished || hasError) {
    resetAll();
  }
  if (currentNumber.length >= MAX_INPUT_LENGTH) {
    return;
  }

  if (currentNumber === START_NUMBER || currentNumber === "") {
    currentNumber = digit;
  } else {
    currentNumber = currentNumber + digit;
  }
  updateScreen();
}

function pressDecimal() {
  if (justFinished || hasError) {
    resetAll();
  }
  if (currentNumber.includes(".")) {
    return;
  }
  if (currentNumber.length >= MAX_INPUT_LENGTH) {
    return;
  }

  if (currentNumber === "") {
    currentNumber = START_NUMBER + ".";
  } else {
    currentNumber = currentNumber + ".";
  }
  updateScreen();
}

function pressOperator(operator) {
  if (hasError) {
    return;
  }

  if (currentNumber === "") {
    // Two operators in a row: replace the last one
    operators[operators.length - 1] = operator;
  } else {
    numbers.push(Number(currentNumber));
    operators.push(operator);
    currentNumber = "";
    justFinished = false;
  }
  updateScreen();
}

function pressEquals() {
  if (hasError || justFinished) {
    return;
  }

  if (currentNumber === "") {
    // The sum ended with an operator, so drop it
    operators.pop();
  } else {
    numbers.push(Number(currentNumber));
  }

  finishedExpression = buildExpression() + " =";
  const result = calculate();

  numbers = [];
  operators = [];
  justFinished = true;

  if (result === null) {
    hasError = true;
    currentNumber = START_NUMBER;
  } else {
    currentNumber = String(roundResult(result));
  }
  updateScreen();
}

function pressBackspace() {
  if (hasError || justFinished) {
    return;
  }

  if (currentNumber === "") {
    // Undo the last operator and bring the last number back
    operators.pop();
    currentNumber = String(numbers.pop());
  } else {
    currentNumber = currentNumber.slice(0, -1);
    if (currentNumber === "" || currentNumber === "-") {
      currentNumber = START_NUMBER;
    }
  }
  updateScreen();
}

function pressClear() {
  resetAll();
  updateScreen();
}

// ---------- Connect every button with an event listener ----------
numberButtons.forEach(function (button) {
  // The decimal button has no data-number, so it is skipped here
  if (button.getAttribute("data-number") !== null) {
    button.addEventListener("click", function () {
      pressNumber(button.getAttribute("data-number"));
    });
  }
});

operatorButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    pressOperator(button.getAttribute("data-operator"));
  });
});

decimalButton.addEventListener("click", pressDecimal);
equalsButton.addEventListener("click", pressEquals);
backspaceButton.addEventListener("click", pressBackspace);
clearButton.addEventListener("click", pressClear);

// Show the starting screen
updateScreen();
