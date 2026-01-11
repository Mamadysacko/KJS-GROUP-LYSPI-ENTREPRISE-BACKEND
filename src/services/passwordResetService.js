// services/passwordResetService.js
const bcrypt = require('bcrypt');
const { Universite, VerificationCode } = require('../models/inscription');
const { sendVerificationEmail } = require('./mailer');

const resetRateLimit = new Map();
const MAX_RESET_ATTEMPTS = 3;
const RESET_CODE_DURATION = 10 * 60 * 1000; // 10 min

// Nettoyage périodique
setInterval(() => {
  const now = Date.now();
  for (const [email, record] of resetRateLimit) {
    if (now > record.resetAt) resetRateLimit.delete(email);
  }
}, 15 * 60 * 1000);

class PasswordResetService {
  // Étape 1 : Envoyer le code// Étape 1 : Envoyer le code
static async requestReset(email) {
  email = email.toLowerCase().trim();
  const universite = await Universite.findByEmail(email);
  if (!universite) throw new Error("Aucun compte trouvé avec cet email.");

  const now = Date.now();
  let record = resetRateLimit.get(email);

  if (record && now < record.resetAt && record.count >= MAX_RESET_ATTEMPTS) {
    const minutesLeft = Math.ceil((record.resetAt - now) / 60000);
    throw new Error(`Trop de tentatives. Réessayez dans ${minutesLeft} minute(s).`);
  }

  if (!record || now > record.resetAt) {
    record = { count: 1, resetAt: now + RESET_CODE_DURATION };
  } else {
    record.count++;
  }
  resetRateLimit.set(email, record);

  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(now + RESET_CODE_DURATION);

  // === AJOUT : Remettre is_verified à FALSE et écraser l'ancien code ===
  await require('../config/database').pool.query(
    `UPDATE universite 
     SET verification_code = $1, 
         code_expires_at = $2, 
         is_verified = FALSE 
     WHERE id = $3`,
    [code, expiresAt, universite.id]
  );

  await sendVerificationEmail(email, code);

  return { message: "Code envoyé avec succès !" };
}
  // Étape 2 : Vérifier le code
  static async verifyResetCode(email, code) {
    email = email.toLowerCase().trim();
    const universite = await Universite.findByEmail(email);
    if (!universite) throw new Error("Email invalide.");

    const isValid = await VerificationCode.verify(universite.id, code);
    if (!isValid) throw new Error("Code invalide, expiré ou déjà utilisé.");

    return { message: "Code vérifié !" };
  }

  // Étape 3 : Changer le mot de passe
  static async resetPassword(email, newPassword) {
    email = email.toLowerCase().trim();
    const universite = await Universite.findByEmail(email);
    if (!universite) throw new Error("Email invalide.");

    // Vérifie que le code a été utilisé (is_verified = true mais code encore présent ?)
    const { rows } = await require('../config/database').pool.query(
      `SELECT 1 FROM universite WHERE id = $1 AND verification_code IS NULL AND is_verified = true`,
      [universite.id]
    );
    if (rows.length === 0) throw new Error("Code non vérifié ou déjà utilisé.");

    const hashed = await bcrypt.hash(newPassword, 10);
    await require('../config/database').pool.query(
      `UPDATE universite SET mot_de_passe = $1, verification_code = NULL, code_expires_at = NULL WHERE id = $2`,
      [hashed, universite.id]
    );

    resetRateLimit.delete(email);
    return { message: "Mot de passe réinitialisé avec succès !" };
  }
}

module.exports = PasswordResetService;