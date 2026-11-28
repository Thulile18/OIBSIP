const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { ROLE_ADMIN, ROLE_USER } = require("../constants");

// Checks the token that the frontend sends with every request
async function protect(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Please log in first." });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "Please log in again." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Your session has expired. Please log in again." });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== ROLE_ADMIN) {
    return res.status(403).json({ message: "Only the admin can do this." });
  }
  next();
}

function userOnly(req, res, next) {
  if (req.user.role !== ROLE_USER) {
    return res.status(403).json({ message: "Only customers can place orders." });
  }
  next();
}

module.exports = { protect, adminOnly, userOnly };
