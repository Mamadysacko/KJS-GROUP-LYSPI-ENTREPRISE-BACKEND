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

const sendContactEmail = async (senderEmail, message) => {
  const mailOptions = {
    from: `"Support LYSPI" <${process.env.EMAIL_USER}>`,
    to: 'kjsgrouplyspi@gmail.com',
    subject: `Nouveau message de contact - ${senderEmail}`,
    replyTo: senderEmail,
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 40px; border: 1px solid #eef2ff; border-radius: 24px; background: #ffffff; color: #1e293b; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); border-radius: 16px; color: #ffffff; font-weight: 800; font-size: 24px; letter-spacing: -0.025em;">LYSPI</div>
        </div>
        
        <h2 style="color: #0f172a; text-align: center; margin-bottom: 30px; font-weight: 800; font-size: 20px;">Nouveau message de contact</h2>
        
        <div style="background: #f8fafc; padding: 24px; border-radius: 16px; border: 1px solid #f1f5f9; margin-bottom: 30px;">
          <p style="margin: 0 0 16px 0;"><strong>Expéditeur :</strong> <a href="mailto:${senderEmail}" style="color: #4f46e5; text-decoration: none;">${senderEmail}</a></p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
          <p style="margin: 0; line-height: 1.6; color: #334155;">${message.replace(/\n/g, '<br/>')}</p>
        </div>
        
        <div style="text-align: center; color: #94a3b8; font-size: 12px; font-weight: 500;">
          <p>© 2025 KJS GROUP - LYSPI Université</p>
          <p>Ce message a été envoyé via le formulaire de contact du site.</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email de contact de ${senderEmail} envoyé à kjsgrouplyspi@gmail.com`);
  } catch (error) {
    console.error("Échec envoi email contact:", error.message);
    throw new Error("Impossible d'envoyer votre message pour le moment.");
  }
};

const sendVerificationEmail = async (email, code) => {
  const mailOptions = {
    from: `"LYSPI Université" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Votre code de vérification LYSPI',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 12px; background:#f9f9f9;">
        <h2 style="color: #4f46e5; text-align: center;">LYSPI Université</h2>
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

module.exports = { sendContactEmail, sendVerificationEmail };