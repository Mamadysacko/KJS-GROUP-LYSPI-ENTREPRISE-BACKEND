// services/universiteService.js
const bcrypt = require('bcrypt');
const { ListUniv, VerificationCode } = require('../models/inscription');
const Universite = require('../models/inscription').Universite;
const { sendVerificationEmail } = require('./mailer');

const emailRateLimit = new Map();
const RATE_LIMIT_DURATION = 10 * 60 * 1000;
const MAX_ATTEMPTS = 3;

setInterval(() => {
  const now = Date.now();
  for (const [email, { resetAt }] of emailRateLimit) {
    if (now > resetAt) emailRateLimit.delete(email);
  }
}, 15 * 60 * 1000);

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

class UniversiteService {
  static async getAllUniversites() {
    return await ListUniv.findAll();
  }

  static async registerUniversite({ universite_nom, email, password }) {
    const trimmedNom = universite_nom.trim();
    const listUniv = await ListUniv.findByNom(trimmedNom);
    if (!listUniv) throw new Error("Université non reconnue dans la liste officielle.");

    const existing = await Universite.findByEmail(email);
    if (existing) throw new Error("Cet email est déjà utilisé.");

    const now = Date.now();
    let record = emailRateLimit.get(email);

    if (!record || now > record.resetAt) {
      record = { count: 1, resetAt: now + RATE_LIMIT_DURATION };
    } else if (record.count >= MAX_ATTEMPTS) {
      const minutes = Math.ceil((record.resetAt - now) / 60000);
      throw new Error(`Trop de tentatives. Réessayez dans ${minutes} minute(s).`);
    } else {
      record.count++;
    }
    emailRateLimit.set(email, record);

    const hashedPassword = await hashPassword(password);
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(now + RATE_LIMIT_DURATION);

    const id_user = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
    const newUniv = await Universite.create({
      id_liste_univ: listUniv.id,
      email,
      mot_de_passe: hashedPassword,
      id_user
    });

    await VerificationCode.save(newUniv.id, code, expiresAt);
    await sendVerificationEmail(email, code);

    return {
      id: newUniv.id,
      email: newUniv.email,
      universite: listUniv.nom,
      sigle: listUniv.sigle
    };
  }

  static async verifyCode(univId, code) {
    const isValid = await VerificationCode.verify(univId, code);
    if (!isValid) throw new Error("Code invalide, expiré ou déjà utilisé.");
    return { message: "Compte vérifié avec succès !" };
  }
}

module.exports = UniversiteService;