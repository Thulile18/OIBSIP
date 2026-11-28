const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const { createToken, hashToken } = require("../utils/tokens");
const { protect } = require("../middleware/auth");
const {
  ROLE_USER,
  ROLE_ADMIN,
  MIN_PASSWORD_LENGTH,
  SALT_ROUNDS,
  EMAIL_PATTERN,
  VERIFY_TOKEN_HOURS,
  RESET_TOKEN_HOURS,
  MS_PER_HOUR
} = require("../constants");

const router = express.Router();

// Returns a message if the password is not good enough, or null if it is fine
function checkPassword(password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return "Your password must be at least " + MIN_PASSWORD_LENGTH + " characters long.";
  }
  if (!/[0-9]/.test(password)) {
    return "Your password must contain at least 1 number.";
  }
  return null;
}

function createJwt(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES
  });
}

function cleanEmail(email) {
  return String(email).toLowerCase().trim();
}

// ---------- Register ----------
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please fill in all the fields." });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email address." });
  }
  const passwordProblem = checkPassword(password);
  if (passwordProblem) {
    return res.status(400).json({ message: passwordProblem });
  }

  const existing = await User.findOne({ email: cleanEmail(email) });
  if (existing) {
    return res.status(409).json({ message: "That email is already registered." });
  }

  const token = createToken();
  const user = await User.create({
    name: name,
    email: cleanEmail(email),
    passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
    role: ROLE_USER, // registration can only ever make a normal user
    isVerified: false,
    verifyTokenHash: hashToken(token),
    verifyTokenExpires: Date.now() + VERIFY_TOKEN_HOURS * MS_PER_HOUR
  });

  const link = process.env.CLIENT_URL + "/verify-email/" + token;
  await sendEmail(
    user.email,
    "Verify your email",
    "Hi " + user.name + ",\n\nPlease verify your email by opening this link:\n" + link
  );

  res.status(201).json({ message: "Account created! Check your email to verify your account." });
});

// ---------- Verify email ----------
router.get("/verify-email/:token", async (req, res) => {
  const user = await User.findOne({
    verifyTokenHash: hashToken(req.params.token),
    verifyTokenExpires: { $gt: Date.now() }
  });

  if (!user) {
    return res.status(400).json({ message: "This verification link is invalid or has expired." });
  }

  // The token is kept, so opening the link twice still works
  user.isVerified = true;
  await user.save();

  res.json({ message: "Email verified! You can now log in." });
});

// ---------- Send the verification email again ----------
router.post("/resend-verification", async (req, res) => {
  const { email } = req.body;

  if (email) {
    const user = await User.findOne({ email: cleanEmail(email), role: ROLE_USER });

    if (user && !user.isVerified) {
      const token = createToken();
      user.verifyTokenHash = hashToken(token);
      user.verifyTokenExpires = Date.now() + VERIFY_TOKEN_HOURS * MS_PER_HOUR;
      await user.save();

      const link = process.env.CLIENT_URL + "/verify-email/" + token;
      await sendEmail(
        user.email,
        "Verify your email",
        "Hi " + user.name + ",\n\nHere is a new link to verify your email:\n" + link
      );
    }
  }

  // The same answer whether or not the account exists
  res.json({ message: "If that account needs verifying, a new link has been sent." });
});

// ---------- Login (one function for users and for the admin) ----------
async function login(req, res, requiredRole) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Please fill in all the fields." });
  }

  const user = await User.findOne({ email: cleanEmail(email) });

  // The same message for a wrong email and a wrong password
  const passwordIsRight = user && (await bcrypt.compare(password, user.passwordHash));
  if (!user || user.role !== requiredRole || !passwordIsRight) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }

  if (!user.isVerified) {
    return res.status(403).json({ message: "Please verify your email before logging in." });
  }

  res.json({
    token: createJwt(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role }
  });
}

router.post("/login", function (req, res) {
  return login(req, res, ROLE_USER);
});

router.post("/admin-login", function (req, res) {
  return login(req, res, ROLE_ADMIN);
});

// ---------- Forgot password ----------
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  if (email) {
    const user = await User.findOne({ email: cleanEmail(email), role: ROLE_USER });

    if (user) {
      const token = createToken();
      user.resetTokenHash = hashToken(token);
      user.resetTokenExpires = Date.now() + RESET_TOKEN_HOURS * MS_PER_HOUR;
      await user.save();

      const link = process.env.CLIENT_URL + "/reset-password/" + token;
      await sendEmail(
        user.email,
        "Reset your password",
        "Hi " + user.name + ",\n\nOpen this link to choose a new password:\n" + link +
          "\n\nIf you did not ask for this, you can ignore this email."
      );
    }
  }

  // The same answer whether or not the email exists
  res.json({ message: "If that email is registered, a reset link has been sent." });
});

// ---------- Reset password ----------
router.post("/reset-password/:token", async (req, res) => {
  const { password } = req.body;

  const passwordProblem = checkPassword(password);
  if (passwordProblem) {
    return res.status(400).json({ message: passwordProblem });
  }

  const user = await User.findOne({
    resetTokenHash: hashToken(req.params.token),
    resetTokenExpires: { $gt: Date.now() }
  });

  if (!user) {
    return res.status(400).json({ message: "This reset link is invalid or has expired." });
  }

  user.passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  res.json({ message: "Password changed! You can now log in." });
});

// ---------- Who am I ----------
router.get("/me", protect, function (req, res) {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  });
});

module.exports = router;
