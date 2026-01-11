// services/authService.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Universite } = require('../models/inscription');

const JWT_SECRET = process.env.JWT_SECRET || 'lypsi_universite_secret_2025';
const JWT_EXPIRES_IN = '7d';

const loginRateLimit = new Map();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 min

// Nettoyage rate limit
setInterval(() => {
  const now = Date.now();
  console.log(`[CLEANUP] Nettoyage rate limit login à ${new Date(now).toLocaleString()} (GN)`);
  let cleaned = 0;
  for (const [email, record] of loginRateLimit) {
    if (now > record.resetAt) {
      loginRateLimit.delete(email);
      cleaned++;
    }
  }
  if (cleaned > 0) console.log(`[CLEANUP] ${cleaned} entrées expirées supprimées.`);
}, 15 * 60 * 1000);

class AuthService {
  static async login(email, password) {
    email = email.toLowerCase().trim();

    const startTime = Date.now();
    console.log(`\n[LOGIN] Tentative de connexion pour: ${email} | ${new Date(startTime).toLocaleString()} (GN)`);

    // Rate limiting
    const now = Date.now();
    let record = loginRateLimit.get(email);

    if (record && now < record.resetAt && record.count >= MAX_LOGIN_ATTEMPTS) {
      const minutesLeft = Math.ceil((record.resetAt - now) / 60000);
      console.log(`[BLOQUÉ] ${email} | Tentatives: ${record.count} | Débloque dans ${minutesLeft} min`);
      throw new Error(`Compte bloqué. Réessayez dans ${minutesLeft} minute(s).`);
    }

    if (record) {
      console.log(`[RATE] ${email} | Tentative ${record.count}/${MAX_LOGIN_ATTEMPTS}`);
    }

    // Recherche utilisateur
    console.log(`[DB] Recherche utilisateur avec email: ${email}`);
    const universite = await Universite.findByEmail(email);

    if (!universite) {
      this.incrementLoginAttempt(email);
      console.log(`[ÉCHEC] Email non trouvé: ${email}`);
      throw new Error("Email ou mot de passe incorrect.");
    }

    console.log(`[SUCCÈS] Utilisateur trouvé: ID=${universite.id}, Nom=${universite.id_user}`);

    // Vérification email vérifié
    if (!universite.is_verified) {
      console.log(`[BLOQUÉ] Email non vérifié: ${email}`);
      throw new Error("Veuillez d'abord vérifier votre email.");
    }

    console.log(`[VÉRIF] Email vérifié pour: ${email}`);

    // Comparaison mot de passe
    console.log(`[HASH] Comparaison du mot de passe...`);
    const isMatch = await bcrypt.compare(password, universite.mot_de_passe);

    if (!isMatch) {
      this.incrementLoginAttempt(email);
      console.log(`[ÉCHEC] Mot de passe incorrect pour: ${email}`);
      throw new Error("Email ou mot de passe incorrect.");
    }

    console.log(`[SUCCÈS] Mot de passe correct !`);

    // Reset rate limit sur succès
    loginRateLimit.delete(email);
    console.log(`[RATE] Rate limit réinitialisé pour: ${email}`);

    // Génération JWT
    const token = jwt.sign(
      { id: universite.id, email: universite.email, role: 'universite' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`[TOKEN] JWT généré | Durée: ${duration}s | Expire dans 7 jours`);
    console.log(`[LOGIN] Connexion réussie pour: ${email}\n`);

    return {
      token,
      universite: {
        id: universite.id,
        email: universite.email,
        nom: universite.id_user
      }
    };
  }

  static incrementLoginAttempt(email) {
    const now = Date.now();
    const record = loginRateLimit.get(email) || { count: 0, resetAt: now + LOCKOUT_DURATION };
    record.count++;
    record.resetAt = now + LOCKOUT_DURATION;
    loginRateLimit.set(email, record);

    console.log(`[RATE] Tentative échouée #${record.count} pour ${email} | Bloqué jusqu'à ${new Date(record.resetAt).toLocaleString()}`);
  }
}

module.exports = AuthService;