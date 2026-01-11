// controllers/authController.js
const AuthService = require('../services/conexionService');

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email et mot de passe requis."
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Email invalide."
    });
  }

  try {
    const { token, universite } = await AuthService.login(email, password);

    res.json({
      success: true,
      message: "Connexion réussie !",
      token,
      universite
    });
  } catch (error) {
    const status = error.message.includes("bloqué") || error.message.includes("incorrect") ? 401 : 400;
    res.status(status).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { login };