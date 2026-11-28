const crypto = require("crypto");
const { TOKEN_BYTES } = require("../constants");

// Makes a random token to put in an email link
function createToken() {
  return crypto.randomBytes(TOKEN_BYTES).toString("hex");
}

// Only the hash of the token is saved in the database
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

module.exports = { createToken, hashToken };
