const crypto = require("crypto");
const bcrypt = require("bcrypt");
const User = require("../models/users");

const generateResetToken = () => {
  // Generate secure random token (hex string)
  return crypto.randomBytes(32).toString("hex");
};

const saveResetToken = async (userId, token) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const expires = Date.now() + 15 * 60 * 1000; // 15 minutes
  await User.findByIdAndUpdate(userId, {
    passwordResetToken: hashedToken,
    passwordResetExpires: expires
  });
  return token; // return plain token for email link
};

const verifyResetToken = async (token) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() }
  });
  return user || null;
};

const resetPassword = async (token, newPassword) => {
  const user = await verifyResetToken(token);
  if (!user) return null;

  user.password = await bcrypt.hash(newPassword, 10);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();
  return user;
};

module.exports = { generateResetToken, saveResetToken, verifyResetToken, resetPassword };
