// controllers/universiteController.js
const UniversiteService = require('../services/inscriptionService');

const getUniversites = async (req, res) => {
  try {
    const universites = await UniversiteService.getAllUniversites();
    res.json({ success: true, count: universites.length, data: universites });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Erreur serveur." });
  }
};

const registerUniversite = async (req, res) => {
  const { universite_nom, email, password, confirmPassword } = req.body;

  if (!universite_nom || !email || !password || !confirmPassword)
    return res.status(400).json({ success: false, message: "Tous les champs sont requis." });

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ success: false, message: "Email invalide." });

  if (password.length < 6)
    return res.status(400).json({ success: false, message: "Mot de passe trop court (6+)." });

  if (password !== confirmPassword)
    return res.status(400).json({ success: false, message: "Mots de passe différents." });

  try {
    const result = await UniversiteService.registerUniversite({
      universite_nom: universite_nom.trim(),
      email: email.toLowerCase().trim(),
      password
    });

    res.status(201).json({
      success: true,
      message: "Inscription réussie ! Vérifiez votre email.",
      data: result
    });
  } catch (error) {
    const status = error.message.includes("utilisé") || error.message.includes("tentatives") ? 400 : 500;
    res.status(status).json({ success: false, message: error.message });
  }
};

const verifyCode = async (req, res) => {
  const { univId, code } = req.body;
  if (!univId || !code) return res.status(400).json({ success: false, message: "ID et code requis." });

  const id = parseInt(univId, 10);
  if (isNaN(id) || id <= 0) return res.status(400).json({ success: false, message: "ID invalide." });

  if (!/^\d{6}$/.test(code)) return res.status(400).json({ success: false, message: "Code : 6 chiffres." });

  try {
    const result = await UniversiteService.verifyCode(id, code);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const resendCode = async (req, res) => {
  const { univId } = req.body;
  if (!univId) return res.status(400).json({ success: false, message: "ID requis." });

  const id = parseInt(univId, 10);
  if (isNaN(id) || id <= 0) return res.status(400).json({ success: false, message: "ID invalide." });

  try {
    const result = await UniversiteService.resendCode(id);
    res.json(result);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const cancelRegistration = async (req, res) => {
  const { univId } = req.body;
  if (!univId) return res.status(400).json({ success: false, message: "ID requis." });

  const id = parseInt(univId, 10);
  if (isNaN(id) || id <= 0) return res.status(400).json({ success: false, message: "ID invalide." });

  try {
    await UniversiteService.deleteRegistration(id);
    res.json({ success: true, message: "Inscription annulée et compte supprimé." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Erreur lors de l'annulation." });
  }
};

module.exports = { getUniversites, registerUniversite, verifyCode, resendCode, cancelRegistration };