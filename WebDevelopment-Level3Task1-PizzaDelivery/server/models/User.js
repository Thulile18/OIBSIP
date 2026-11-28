const mongoose = require("mongoose");
const { ROLE_USER, ROLE_ADMIN } = require("../constants");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: [ROLE_USER, ROLE_ADMIN], default: ROLE_USER },
    isVerified: { type: Boolean, default: false },
    verifyTokenHash: String,
    verifyTokenExpires: Date,
    resetTokenHash: String,
    resetTokenExpires: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
