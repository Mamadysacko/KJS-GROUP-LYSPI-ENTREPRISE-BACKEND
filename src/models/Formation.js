// src/models/Formation.js
const { pool } = require('../config/database');

class Formation {
    // Créer une nouvelle formation
    static async create(data) {
        const { id_universite, titre, date_debut, date_fin, contact, pre_requis, lieu, description, fichier } = data;

        const query = `
      INSERT INTO formation (id_universite, titre, date_debut, date_fin, contact, pre_requis, lieu, description, fichier)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

        const values = [id_universite, titre, date_debut, date_fin, contact, pre_requis, lieu, description, fichier];
        const { rows } = await pool.query(query, values);
        return rows[0];
    }

    // Récupérer toutes les formations
    static async findAll() {
        const query = `
      SELECT * FROM formation
      ORDER BY date_ajout DESC
    `;

        const { rows } = await pool.query(query);
        return rows;
    }

    // Récupérer les formations d'une université
    static async findByUniversite(id_universite) {
        const query = `
      SELECT * FROM formation
      WHERE id_universite = $1
      ORDER BY date_ajout DESC
    `;

        const { rows } = await pool.query(query, [id_universite]);
        return rows;
    }

    // Récupérer une formation par ID
    static async findById(id) {
        const query = `SELECT * FROM formation WHERE id = $1`;
        const { rows } = await pool.query(query, [id]);
        return rows[0] || null;
    }

    // Mettre à jour une formation
    static async update(id, updates) {
        const allowedFields = ['titre', 'date_debut', 'date_fin', 'contact', 'pre_requis', 'lieu', 'description', 'fichier'];

        const fields = Object.keys(updates)
            .filter(key => allowedFields.includes(key) && updates[key] !== undefined);

        if (fields.length === 0) return { rowCount: 0 };

        const setClause = fields.map((field, i) => `${field} = $${i + 1}`).join(', ');
        const values = fields.map(field => updates[field]);

        const query = `
      UPDATE formation 
      SET ${setClause}
      WHERE id = $${fields.length + 1}
      RETURNING *
    `;

        const { rows, rowCount } = await pool.query(query, [...values, id]);
        return { rowCount, updatedData: rows[0] || null };
    }

    // Supprimer une formation
    static async delete(id) {
        const query = `DELETE FROM formation WHERE id = $1 RETURNING *`;
        const { rows, rowCount } = await pool.query(query, [id]);
        return { rowCount, deletedData: rows[0] || null };
    }

    // Rechercher des formations
    static async search(searchTerm) {
        const query = `
      SELECT * FROM formation
      WHERE titre ILIKE $1 OR description ILIKE $1 OR lieu ILIKE $1
      ORDER BY date_ajout DESC
    `;

        const { rows } = await pool.query(query, [`%${searchTerm}%`]);
        return rows;
    }
}

module.exports = Formation;
