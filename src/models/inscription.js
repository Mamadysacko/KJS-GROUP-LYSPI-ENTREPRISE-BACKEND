// models/Universite.js
const { pool } = require('../config/database');

const Universite = {
  async findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT * FROM universite WHERE email = $1',
      [email]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const { rows } = await pool.query(
      'SELECT * FROM universite WHERE id = $1',
      [id]
    );
    return rows[0] || null;
  },

  async create({ id_liste_univ, email, mot_de_passe, id_user }) {
    const { rows } = await pool.query(
      `INSERT INTO universite (id_liste_univ, email, mot_de_passe, id_user, is_verified)
       VALUES ($1, $2, $3, $4, false)
       RETURNING id, email, is_verified`,
      [id_liste_univ, email, mot_de_passe, id_user]
    );
    return rows[0];
  },

  async updateVerificationStatus(id, status) {
    const { rows } = await pool.query(
      'UPDATE universite SET is_verified = $1 WHERE id = $2 RETURNING id, email, is_verified',
      [status, id]
    );
    return rows[0];
  },
};

const VerificationCode = {
  async save(univId, code, expiresAt) {
    await pool.query(
      `UPDATE universite 
       SET verification_code = $1, code_expires_at = $2 
       WHERE id = $3`,
      [code, expiresAt, univId]
    );
  },

  async verify(univId, code) {
    const { rows } = await pool.query(
      `SELECT 1 FROM universite 
       WHERE id = $1 
         AND verification_code = $2 
         AND code_expires_at > NOW() 
         AND is_verified = false`,
      [univId, code]
    );

    if (rows.length === 0) return false;

    await pool.query(
      `UPDATE universite 
       SET is_verified = true, verification_code = NULL, code_expires_at = NULL 
       WHERE id = $1`,
      [univId]
    );

    return true;
  },
};

const ListUniv = {
  async findAll() {
    const { rows } = await pool.query(`
      SELECT id, nom, sigle 
      FROM list_univ 
      ORDER BY nom ASC
    `);
    return rows;
  },

  async findByNom(nom) {
    const { rows } = await pool.query(
      `SELECT * FROM list_univ WHERE LOWER(nom) = LOWER($1)`,
      [nom.trim()]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT * FROM list_univ WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  },
};

module.exports = { Universite, VerificationCode, ListUniv };