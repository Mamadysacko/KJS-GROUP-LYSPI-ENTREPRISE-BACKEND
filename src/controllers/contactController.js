// src/controllers/contactController.js
const { sendContactEmail } = require('../services/mailer');

exports.submitContactForm = async (req, res) => {
    const { email, message } = req.body;

    if (!email || !message) {
        return res.status(400).json({
            success: false,
            message: "L'email et le message sont requis."
        });
    }

    try {
        await sendContactEmail(email, message);
        res.json({
            success: true,
            message: "Votre message a été envoyé avec succès !"
        });
    } catch (error) {
        console.error("ERREUR submitContactForm:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Une erreur est survenue lors de l'envoi."
        });
    }
};
