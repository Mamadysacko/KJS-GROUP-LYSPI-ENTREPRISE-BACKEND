// src/models/Offre.js
const { pool } = require('../config/database');

class Offre {
    // Créer une nouvelle offre
    static async create(data) {
        const { titre, id_universite, description, date_fin, mot_cle, fichier, id_type_offre } = data;

        const query = `
      INSERT INTO offre (titre, id_universite, description, date_fin, mot_cle, fichier, id_type_offre)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

        const values = [titre, id_universite, description, date_fin, mot_cle, fichier, id_type_offre];
        const { rows } = await pool.query(query, values);
        return rows[0];
    }

    // Récupérer toutes les offres
    static async findAll() {
        const query = `
      SELECT o.*, to_type.type AS type_offre_nom
      FROM offre o
      LEFT JOIN type_offre to_type ON o.id_type_offre = to_type.id
      ORDER BY o.date_ajout DESC
    `;

        const { rows } = await pool.query(query);
        return rows;
    }

    // Récupérer les offres d'une université spécifique
    static async findByUniversite(id_universite) {
        const query = `
      SELECT o.*, to_type.type AS type_offre_nom
      FROM offre o
      LEFT JOIN type_offre to_type ON o.id_type_offre = to_type.id
      WHERE o.id_universite = $1
      ORDER BY o.date_ajout DESC
    `;

        const { rows } = await pool.query(query, [id_universite]);
        return rows;
    }

    // Récupérer une offre par son ID
    static async findById(id) {
        const query = `
      SELECT o.*, to_type.type AS type_offre_nom
      FROM offre o
      LEFT JOIN type_offre to_type ON o.id_type_offre = to_type.id
      WHERE o.id = $1
    `;

        const { rows } = await pool.query(query, [id]);
        return rows[0] || null;
    }

    // Mettre à jour une offre
    static async update(id, updates) {
        const allowedFields = ['titre', 'description', 'date_fin', 'mot_cle', 'fichier', 'id_type_offre'];

        const fields = Object.keys(updates)
            .filter(key => allowedFields.includes(key) && updates[key] !== undefined);

        if (fields.length === 0) return { rowCount: 0 };

        const setClause = fields.map((field, i) => `${field} = $${i + 1}`).join(', ');
        const values = fields.map(field => updates[field]);

        const query = `
      UPDATE offre 
      SET ${setClause}
      WHERE id = $${fields.length + 1}
      RETURNING *
    `;

        const { rows, rowCount } = await pool.query(query, [...values, id]);
        return { rowCount, updatedData: rows[0] || null };
    }

    // Supprimer une offre
    static async delete(id) {
        const query = `
      DELETE FROM offre 
      WHERE id = $1
      RETURNING *
    `;

        const { rows, rowCount } = await pool.query(query, [id]);
        return { rowCount, deletedData: rows[0] || null };
    }

    // Rechercher des offres par mot-clé
    static async search(searchTerm) {
        const query = `
      SELECT o.*, to_type.type AS type_offre_nom
      FROM offre o
      LEFT JOIN type_offre to_type ON o.id_type_offre = to_type.id
      WHERE o.titre ILIKE $1 OR o.description ILIKE $1 OR o.mot_cle ILIKE $1
      ORDER BY o.date_ajout DESC
    `;

        const { rows } = await pool.query(query, [`%${searchTerm}%`]);
        return rows;
    }
}

// Classe pour les types d'offres
class TypeOffre {
    // Récupérer tous les types d'offres
    static async findAll() {
        const query = `SELECT * FROM type_offre ORDER BY id`;
        const { rows } = await pool.query(query);
        return rows;
    }

    // Créer un type d'offre
    static async create(type) {
        const query = `
      INSERT INTO type_offre (type)
      VALUES ($1)
      RETURNING *
    `;
        const { rows } = await pool.query(query, [type]);
        return rows[0];
    }
}

module.exports = { Offre, TypeOffre };
