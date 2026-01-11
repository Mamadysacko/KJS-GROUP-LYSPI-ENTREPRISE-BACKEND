// utils/mailer.js
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: { rejectUnauthorized: false }
}, {
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000
});

const sendVerificationEmail = async (email, code) => {
  const mailOptions = {
    from: `"LYPSI Université" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Votre code de vérification LYPSI',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 12px; background:#f9f9f9;">
        <h2 style="color: #4f46e5; text-align: center;">LYPSI Université</h2>
        <p>Bonjour,</p>
        <p>Voici votre code de vérification à 6 chiffres :</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #4f46e5; background:#eef2ff; padding:10px 20px; border-radius:8px;">
            ${code}
          </span>
        </div>
        <p>Ce code expire dans <strong>10 minutes</strong>.</p>
        <p style="color: #666; font-size: 12px;">Si vous n'avez pas demandé ce code, ignorez cet email.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email envoyé à ${email}`);
  } catch (error) {
    console.log("Échec envoi email:", error.message);
    throw new Error("Impossible d'envoyer l'email. Vérifiez votre connexion ou réessayez.");
  }
};

module.exports = { sendVerificationEmail };