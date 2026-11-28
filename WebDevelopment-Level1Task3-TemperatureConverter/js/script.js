const ABSOLUTE_ZERO_CELSIUS = -273.15;
const KELVIN_OFFSET = 273.15;
const FAHRENHEIT_OFFSET = 32;
const FAHRENHEIT_MULTIPLIER = 9 / 5;
const DECIMAL_PLACES = 2;

const SYMBOL_CELSIUS = "°C";
const SYMBOL_FAHRENHEIT = "°F";
const SYMBOL_KELVIN = "K";

// ---------- Get the elements from the page ----------
const temperatureInput = document.getElementById("temperature");
const unitSelect = document.getElementById("unit");
const errorMessage = document.getElementById("error");
const convertButton = document.getElementById("convert-button");
const resultCelsius = document.getElementById("result-celsius");
const resultFahrenheit = document.getElementById("result-fahrenheit");
const resultKelvin = document.getElementById("result-kelvin");

// ---------- Conversion formulas ----------
// Every unit is first changed to Celsius, then Celsius is changed to the others.
function convertToCelsius(value, unit) {
  if (unit === "fahrenheit") {
    return (value - FAHRENHEIT_OFFSET) / FAHRENHEIT_MULTIPLIER;
  }
  if (unit === "kelvin") {
    return value - KELVIN_OFFSET;
  }
  return value;
}

function convertToFahrenheit(celsius) {
  return celsius * FAHRENHEIT_MULTIPLIER + FAHRENHEIT_OFFSET;
}

function convertToKelvin(celsius) {
  return celsius + KELVIN_OFFSET;
}

// Rounds to 2 decimal places and removes extra zeros (100.00 becomes 100)
function roundNumber(value) {
  return Number(value.toFixed(DECIMAL_PLACES));
}

// ---------- Messages ----------
function showError(message) {
  errorMessage.textContent = message;
  temperatureInput.classList.add("input-error");
}

function clearError() {
  errorMessage.textContent = "";
  temperatureInput.classList.remove("input-error");
}

function clearResults() {
  resultCelsius.textContent = "--";
  resultFahrenheit.textContent = "--";
  resultKelvin.textContent = "--";
}

function getNumberMessage() {
  return "Please enter a number using digits only, for example 25 or -3.5 (use a dot, not a comma).";
}

function getAbsoluteZeroMessage() {
  const zeroCelsius = roundNumber(ABSOLUTE_ZERO_CELSIUS);
  const zeroFahrenheit = roundNumber(convertToFahrenheit(ABSOLUTE_ZERO_CELSIUS));
  const zeroKelvin = roundNumber(convertToKelvin(ABSOLUTE_ZERO_CELSIUS));

  return "That is below absolute zero (" +
    zeroCelsius + " " + SYMBOL_CELSIUS + ", " +
    zeroFahrenheit + " " + SYMBOL_FAHRENHEIT + " or " +
    zeroKelvin + " " + SYMBOL_KELVIN +
    "). Nothing can be colder, so please enter a higher value.";
}

// ---------- Check the input while the user types ----------
function checkTyping() {
  const text = temperatureInput.value.trim();
  clearError();

  // These are allowed while the person is still typing a number
  if (text === "" || text === "-" || text === "." || text === "-.") {
    return;
  }

  if (!isFinite(Number(text))) {
    showError(getNumberMessage());
  }
}

// ---------- Convert when the button is clicked ----------
function convertTemperature() {
  clearError();
  clearResults();

  const text = temperatureInput.value.trim();

  // 1. Empty input
  if (text === "") {
    showError("Please enter a temperature.");
    return;
  }

  // 2. Not a number
  const value = Number(text);
  if (!isFinite(value)) {
    showError(getNumberMessage());
    return;
  }

  // 3. Below absolute zero
  const unit = unitSelect.value;
  const celsius = convertToCelsius(value, unit);
  if (roundNumber(celsius) < ABSOLUTE_ZERO_CELSIUS) {
    showError(getAbsoluteZeroMessage());
    return;
  }

  // 4. Everything is fine, show all three results
  const fahrenheit = convertToFahrenheit(celsius);
  const kelvin = convertToKelvin(celsius);

  resultCelsius.textContent = roundNumber(celsius) + " " + SYMBOL_CELSIUS;
  resultFahrenheit.textContent = roundNumber(fahrenheit) + " " + SYMBOL_FAHRENHEIT;
  resultKelvin.textContent = roundNumber(kelvin) + " " + SYMBOL_KELVIN;
}

// ---------- Connect the functions to the page ----------
convertButton.addEventListener("click", convertTemperature);
temperatureInput.addEventListener("input", checkTyping);
temperatureInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    convertTemperature();
  }
});
