// src/models/Evenement.js
const { pool } = require('../config/database');

class Evenement {
    // Créer un nouvel événement
    static async create(data) {
        const { id_universite, titre, date_debut, date_fin, contact, lieu, description, fichier } = data;

        const query = `
      INSERT INTO evenement (id_universite, titre, date_debut, date_fin, contact, lieu, description, fichier)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

        const values = [id_universite, titre, date_debut, date_fin, contact, lieu, description, fichier];
        const { rows } = await pool.query(query, values);
        return rows[0];
    }

    // Récupérer tous les événements
    static async findAll() {
        const query = `
      SELECT * FROM evenement
      ORDER BY date_ajout DESC
    `;

        const { rows } = await pool.query(query);
        return rows;
    }

    // Récupérer les événements d'une université
    static async findByUniversite(id_universite) {
        const query = `
      SELECT * FROM evenement
      WHERE id_universite = $1
      ORDER BY date_ajout DESC
    `;

        const { rows } = await pool.query(query, [id_universite]);
        return rows;
    }

    // Récupérer un événement par ID
    static async findById(id) {
        const query = `SELECT * FROM evenement WHERE id = $1`;
        const { rows } = await pool.query(query, [id]);
        return rows[0] || null;
    }

    // Mettre à jour un événement
    static async update(id, updates) {
        const allowedFields = ['titre', 'date_debut', 'date_fin', 'contact', 'lieu', 'description', 'fichier'];

        const fields = Object.keys(updates)
            .filter(key => allowedFields.includes(key) && updates[key] !== undefined);

        if (fields.length === 0) return { rowCount: 0 };

        const setClause = fields.map((field, i) => `${field} = $${i + 1}`).join(', ');
        const values = fields.map(field => updates[field]);

        const query = `
      UPDATE evenement 
      SET ${setClause}
      WHERE id = $${fields.length + 1}
      RETURNING *
    `;

        const { rows, rowCount } = await pool.query(query, [...values, id]);
        return { rowCount, updatedData: rows[0] || null };
    }

    // Supprimer un événement
    static async delete(id) {
        const query = `DELETE FROM evenement WHERE id = $1 RETURNING *`;
        const { rows, rowCount } = await pool.query(query, [id]);
        return { rowCount, deletedData: rows[0] || null };
    }

    // Rechercher des événements
    static async search(searchTerm) {
        const query = `
      SELECT * FROM evenement
      WHERE titre ILIKE $1 OR description ILIKE $1 OR lieu ILIKE $1
      ORDER BY date_ajout DESC
    `;

        const { rows } = await pool.query(query, [`%${searchTerm}%`]);
        return rows;
    }
}

module.exports = Evenement;
