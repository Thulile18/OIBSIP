const USERS_KEY = "oibsip-users";
const SESSION_KEY = "oibsip-session-user";
const PAGE_LOGIN = "index.html";
const PAGE_DASHBOARD = "dashboard.html";
const MIN_PASSWORD_LENGTH = 8;
const REDIRECT_DELAY = 1500;
const HASH_ALGORITHM = "SHA-256";
const SALT_BYTES = 16;
const HEX_BASE = 16;
const HEX_LENGTH = 2;
const HEX_PAD = "0";
const LOCALE = "en-GB";
const DATE_OPTIONS = { day: "numeric", month: "short", year: "numeric" };
const CLASS_ERROR = "message message-error";
const CLASS_SUCCESS = "message message-success";
const CLASS_HIDDEN = "message hidden";
const ERROR_EMPTY = "Please fill in all the fields.";
const ERROR_PASSWORD_SHORT = "Your password must be at least " + MIN_PASSWORD_LENGTH + " characters long.";
const ERROR_PASSWORD_NUMBER = "Your password must contain at least 1 number.";
const ERROR_PASSWORD_MATCH = "The two passwords do not match.";
const ERROR_DUPLICATE = "That username or email is already registered.";
const ERROR_LOGIN = "Incorrect username/email or password.";
const ERROR_SAVE = "Your account could not be saved. Please turn off Private Browsing and try again.";
const ERROR_HASH = "This browser cannot protect passwords here. Please open the page over https.";
const SUCCESS_REGISTER = "Account created! Taking you to the login page...";

// ---------- Get the forms and dashboard (only the page you are on has one) ----------
const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const dashboard = document.getElementById("dashboard");

// ---------- Messages ----------
function showMessage(text, className) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = className;
}

function clearMessage() {
  const box = document.getElementById("message");
  box.textContent = "";
  box.className = CLASS_HIDDEN;
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(LOCALE, DATE_OPTIONS);
}

// ---------- Hashing (passwords are never saved as plain text) ----------
function canHash() {
  return window.crypto !== undefined && window.crypto.subtle !== undefined;
}

// Turns a list of bytes into text made of 0-9 and a-f
function bytesToHex(bytes) {
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(HEX_BASE).padStart(HEX_LENGTH, HEX_PAD);
  }
  return hex;
}

// A salt is random text added to the password, so two people with the
// same password still get different hashes
function createSalt() {
  const bytes = new Uint8Array(SALT_BYTES);
  window.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

// "async" and "await" let us wait for the browser to finish hashing
async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + password);
  const hashBuffer = await window.crypto.subtle.digest(HASH_ALGORITHM, data);
  return bytesToHex(new Uint8Array(hashBuffer));
}

// ---------- Saving and loading users (localStorage) ----------
function loadUsers() {
  try {
    const saved = localStorage.getItem(USERS_KEY);
    if (saved === null) {
      return [];
    }
    const users = JSON.parse(saved);
    if (Array.isArray(users)) {
      return users;
    }
    return [];
  } catch (error) {
    return [];
  }
}

// Returns true when saved, false when the browser blocked saving
function saveUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  } catch (error) {
    return false;
  }
}

// Looks for a user, ignoring capital letters
function findUser(users, username) {
  for (let i = 0; i < users.length; i++) {
    if (users[i].username.toLowerCase() === username.toLowerCase()) {
      return users[i];
    }
  }
  return null;
}

// ---------- Register ----------
async function handleRegister(event) {
  event.preventDefault();
  clearMessage();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  // 1. No empty fields
  if (username === "" || password === "" || confirmPassword === "") {
    showMessage(ERROR_EMPTY, CLASS_ERROR);
    return;
  }

  // 2. Password rules: at least 8 characters and at least 1 number
  if (password.length < MIN_PASSWORD_LENGTH) {
    showMessage(ERROR_PASSWORD_SHORT, CLASS_ERROR);
    return;
  }
  if (!/[0-9]/.test(password)) {
    showMessage(ERROR_PASSWORD_NUMBER, CLASS_ERROR);
    return;
  }

  // 3. Both passwords must match
  if (password !== confirmPassword) {
    showMessage(ERROR_PASSWORD_MATCH, CLASS_ERROR);
    return;
  }

  if (!canHash()) {
    showMessage(ERROR_HASH, CLASS_ERROR);
    return;
  }

  // 4. The username or email must not exist already
  const users = loadUsers();
  if (findUser(users, username) !== null) {
    showMessage(ERROR_DUPLICATE, CLASS_ERROR);
    return;
  }

  // 5. Hash the password and save the new user
  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);

  users.push({
    username: username,
    salt: salt,
    passwordHash: passwordHash,
    createdAt: Date.now()
  });

  if (!saveUsers(users)) {
    showMessage(ERROR_SAVE, CLASS_ERROR);
    return;
  }

  registerForm.reset();
  showMessage(SUCCESS_REGISTER, CLASS_SUCCESS);
  setTimeout(function () {
    window.location.href = PAGE_LOGIN;
  }, REDIRECT_DELAY);
}

// ---------- Login ----------
async function handleLogin(event) {
  event.preventDefault();
  clearMessage();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  // No empty fields
  if (username === "" || password === "") {
    showMessage(ERROR_EMPTY, CLASS_ERROR);
    return;
  }

  if (!canHash()) {
    showMessage(ERROR_HASH, CLASS_ERROR);
    return;
  }

  // The same message is used for a wrong username and a wrong password,
  // so nobody can find out which one was wrong
  const users = loadUsers();
  const user = findUser(users, username);
  if (user === null) {
    showMessage(ERROR_LOGIN, CLASS_ERROR);
    return;
  }

  const passwordHash = await hashPassword(password, user.salt);
  if (passwordHash !== user.passwordHash) {
    showMessage(ERROR_LOGIN, CLASS_ERROR);
    return;
  }

  // Correct: start the session and open the dashboard
  sessionStorage.setItem(SESSION_KEY, user.username);
  window.location.href = PAGE_DASHBOARD;
}

// If someone is already logged in, skip the login page
function skipLoginIfLoggedIn() {
  if (sessionStorage.getItem(SESSION_KEY) !== null) {
    window.location.replace(PAGE_DASHBOARD);
  }
}

// ---------- Dashboard (protected page) ----------
function protectDashboard() {
  const currentName = sessionStorage.getItem(SESSION_KEY);

  // No session: hide the page and go to the login page
  if (currentName === null) {
    dashboard.classList.add("hidden");
    window.location.replace(PAGE_LOGIN);
    return;
  }

  const user = findUser(loadUsers(), currentName);
  if (user === null) {
    sessionStorage.removeItem(SESSION_KEY);
    dashboard.classList.add("hidden");
    window.location.replace(PAGE_LOGIN);
    return;
  }

  // Logged in: fill in the details and show the page
  document.getElementById("username-display").textContent = user.username;
  document.getElementById("info-username").textContent = user.username;
  document.getElementById("member-since").textContent = formatDate(user.createdAt);
  dashboard.classList.remove("hidden");
}

function handleLogout() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.replace(PAGE_LOGIN);
}

// ---------- Run the right code for the page you are on ----------
if (registerForm !== null) {
  registerForm.addEventListener("submit", handleRegister);
}

if (loginForm !== null) {
  loginForm.addEventListener("submit", handleLogin);
  skipLoginIfLoggedIn();
}

if (dashboard !== null) {
  protectDashboard();
  document.getElementById("logout-button").addEventListener("click", handleLogout);

  // Pressing the Back button can bring back an old copy of the page,
  // so check the session again when that happens
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
      protectDashboard();
    }
  });
}
