// controllers/passwordResetController.js
const PasswordResetService = require('../services/passwordResetService');

const requestReset = async (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: "Email invalide." });
  }

  try {
    const result = await PasswordResetService.requestReset(email);
    res.json({ success: true, ...result });
  } catch (error) {
    const status = error.message.includes("tentatives") ? 429 : 400;
    res.status(status).json({ success: false, message: error.message });
  }
};

const verifyResetCode = async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code || !/^\d{6}$/.test(code)) {
    return res.status(400).json({ success: false, message: "Données invalides." });
  }

  try {
    const result = await PasswordResetService.verifyResetCode(email, code);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const resetPassword = async (req, res) => {
  const { email, newPassword, confirmPassword } = req.body;

  if (!email || !newPassword || newPassword !== confirmPassword) {
    return res.status(400).json({ success: false, message: "Données invalides." });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ success: false, message: "8 caractères minimum." });
  }

  try {
    const result = await PasswordResetService.resetPassword(email, newPassword);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { requestReset, verifyResetCode, resetPassword };