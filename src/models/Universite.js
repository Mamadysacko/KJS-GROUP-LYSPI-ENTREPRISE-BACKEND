// src/models/Universite.js
const { pool } = require('../config/database'); // TON FICHIER DE CONNEXION
const bcrypt = require('bcryptjs');

class Universite {
  // Profil complet pour l'université connectée
  static async findById(id) {
    const query = `
   SELECT 
    u.id,
    u.email,
    u.tel,
    u.quartier,
    u.description,
    u.devise,
    u.profil,
    u.couverture,
    u.id_user AS nom_affiche, 
    u.date_ajout,

    lu.nom AS nom_univ,
    lu.sigle,

    cu.categorie,
    tu.type,

    co.nom AS commune,
    r.nom AS region

FROM universite u
LEFT JOIN list_univ lu ON u.id_liste_univ = lu.id
LEFT JOIN categorie cu ON lu.id_categorie = cu.id
LEFT JOIN type_univ tu ON lu.id_type_univ = tu.id
LEFT JOIN commune co ON lu.id_commune = co.id
LEFT JOIN region r ON co.id_region = r.id

WHERE u.id = ?;

    `;

    const { rows } = await pool.query(query, [id]);
    return rows[0] || null;
  }

  // Profil public (par ID ou sigle)
  static async findPublicByIdentifier(identifier) {
    const query = `
      SELECT 
        u.id, u.tel, u.quartier, u.description, u.devise,
        u.profil, u.couverture, u.id_user AS "nom_affiché",
        lu.nom AS nom_univ, lu.sigle,
        cu.categorie, tu.type,
        co.nom AS commune, r.nom AS region
      FROM universite u
      LEFT JOIN list_univ lu ON u.id_liste_univ = lu.id
      LEFT JOIN categorie cu ON lu.id_categorie = cu.id
      LEFT JOIN type_univ tu ON lu.id_type_univ = tu.id
      LEFT JOIN commune co ON lu.id_commune = co.id
      LEFT JOIN region r ON co.id_region = r.id
      WHERE u.id = $1 OR UPPER(lu.sigle) = UPPER($1)
      LIMIT 1
    `;

    const { rows } = await pool.query(query, [identifier]);
    return rows[0] || null;
  }

  // Mise à jour du profil
  static async update(id, updates) {
    const allowedFields = [
      'tel', 'quartier', 'description', 'devise',
      'profil', 'couverture', 'id_user', 'mot_de_passe'
    ];

    const fields = Object.keys(updates)
      .filter(key => allowedFields.includes(key) && updates[key] != null);

    if (fields.length === 0) return { rowCount: 0 };

    // Hachage du mot de passe si présent
    if (updates.mot_de_passe) {
      updates.mot_de_passe = await bcrypt.hash(updates.mot_de_passe, 10);
    }

    const setClause = fields.map((field, i) => `${field} = $${i + 1}`).join(', ');
    const values = fields.map(field => updates[field]);

    const query = `
      UPDATE universite 
      SET ${setClause}
      WHERE id = $${fields.length + 1}
      RETURNING id, tel, quartier, description, devise, profil, couverture, id_user AS "nom_affiché"
    `;

    const { rows, rowCount } = await pool.query(query, [...values, id]);
    return { rowCount, updatedData: rows[0] || null };
  }
}

module.exports = Universite;