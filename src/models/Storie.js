// src/models/Storie.js
const { pool } = require('../config/database');

class Storie {
    // Créer une nouvelle story
    static async create(data) {
        const { id_universite, titre, description, fichier } = data;

        const query = `
      INSERT INTO storie (id_universite, titre, description, fichier)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

        const values = [id_universite, titre, description, fichier];
        const { rows } = await pool.query(query, values);
        return rows[0];
    }

    // Récupérer toutes les stories actives (moins de 24h)
    static async findAllActive() {
        const query = `
      SELECT s.*, lu.nom as universite_nom, u.profil as universite_logo
      FROM storie s
      LEFT JOIN universite u ON s.id_universite = u.id
      LEFT JOIN list_univ lu ON u.id_liste_univ = lu.id
      WHERE s.date_ajout > NOW() - INTERVAL '24 hours'
      ORDER BY s.date_ajout DESC
    `;

        const { rows } = await pool.query(query);
        return rows;
    }

    // Récupérer les stories d'une université (actives uniquement)
    static async findByUniversite(id_universite) {
        const query = `
      SELECT * FROM storie
      WHERE id_universite = $1 AND date_ajout > NOW() - INTERVAL '24 hours'
      ORDER BY date_ajout DESC
    `;

        const { rows } = await pool.query(query, [id_universite]);
        return rows;
    }

    // Récupérer une story par ID
    static async findById(id) {
        const query = `SELECT * FROM storie WHERE id = $1`;
        const { rows } = await pool.query(query, [id]);
        return rows[0] || null;
    }

    // Supprimer une story
    static async delete(id) {
        const query = `DELETE FROM storie WHERE id = $1 RETURNING *`;
        const { rows, rowCount } = await pool.query(query, [id]);
        return { rowCount, deletedData: rows[0] || null };
    }

    // Supprimer les stories expirées (plus de 24h) - pour cleanup automatique
    static async deleteExpired() {
        const query = `
      DELETE FROM storie 
      WHERE date_ajout <= NOW() - INTERVAL '24 hours'
      RETURNING *
    `;
        const { rows, rowCount } = await pool.query(query);
        return { rowCount, deletedData: rows };
    }

    // Vérifier si une story est expirée
    static async isExpired(id) {
        const query = `
      SELECT id FROM storie 
      WHERE id = $1 AND date_ajout <= NOW() - INTERVAL '24 hours'
    `;
        const { rows } = await pool.query(query, [id]);
        return rows.length > 0;
    }

    // Récupérer le temps restant pour une story
    static getTimeRemaining(dateAjout) {
        const created = new Date(dateAjout);
        const expiry = new Date(created.getTime() + 24 * 60 * 60 * 1000);
        const now = new Date();
        const remaining = expiry - now;

        if (remaining <= 0) return { expired: true, hours: 0, minutes: 0 };

        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));

        return { expired: false, hours, minutes };
    }
}

module.exports = Storie;
