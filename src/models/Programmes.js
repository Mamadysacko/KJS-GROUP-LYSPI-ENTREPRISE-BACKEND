// src/models/Programmes.js
const { pool } = require('../config/database');

class Programmes {
    // === DÉPARTEMENTS ===
    static async findAllDepartements() {
        const { rows } = await pool.query('SELECT * FROM departement ORDER BY nom ASC');
        return rows;
    }

    static async findDepartementsByUniv(univId) {
        const query = `
      SELECT d.* 
      FROM departement d
      JOIN departement_universite du ON d.id = du.id_departement
      WHERE du.id_universite = $1
      ORDER BY d.nom ASC
    `;
        const { rows } = await pool.query(query, [univId]);
        return rows;
    }

    static async addDepartementToUniv(univId, deptId) {
        const query = `
      INSERT INTO departement_universite (id_universite, id_departement)
      VALUES ($1, $2)
      ON CONFLICT (id_universite, id_departement) DO NOTHING
      RETURNING *
    `;
        const { rows } = await pool.query(query, [univId, deptId]);
        return rows[0];
    }

    static async removeDepartementFromUniv(univId, deptId) {
        const query = `
      DELETE FROM departement_universite 
      WHERE id_universite = $1 AND id_departement = $2
    `;
        const { rowCount } = await pool.query(query, [univId, deptId]);
        return rowCount > 0;
    }

    // === FILIÈRES ===
    static async findFilieresByUniv(univId) {
        const query = `
      SELECT f.*, d.nom AS departement_nom, l.nom AS licence_nom
      FROM filiere f
      LEFT JOIN departement d ON f.id_departement = d.id
      LEFT JOIN licence l ON f.id_licence = l.id
      WHERE f.id_universite = $1
      ORDER BY f.nom ASC
    `;
        const { rows } = await pool.query(query, [univId]);
        return rows;
    }

    static async createFiliere(data) {
        const { nom, id_departement, id_universite, id_licence } = data;
        const query = `
      INSERT INTO filiere (nom, id_departement, id_universite, id_licence)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
        const { rows } = await pool.query(query, [nom, id_departement, id_universite, id_licence]);
        return rows[0];
    }

    static async updateFiliere(id, data) {
        const { nom, id_departement, id_licence } = data;
        const query = `
      UPDATE filiere 
      SET nom = $1, id_departement = $2, id_licence = $3
      WHERE id = $4
      RETURNING *
    `;
        const { rows } = await pool.query(query, [nom, id_departement, id_licence, id]);
        return rows[0];
    }

    static async deleteFiliere(id, univId) {
        const query = `DELETE FROM filiere WHERE id = $1 AND id_universite = $2`;
        const { rowCount } = await pool.query(query, [id, univId]);
        return rowCount > 0;
    }

    // === LICENCES ===
    static async findAllLicences() {
        const { rows } = await pool.query('SELECT * FROM licence ORDER BY nom ASC');
        return rows;
    }
}

module.exports = Programmes;
