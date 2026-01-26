// src/services/publicationService.js
const { pool } = require('../config/database');

class PublicationService {
    static async getRecentPublications(limit = 15) {
        const query = `
      (
        SELECT 
          o.id, 
          o.titre, 
          o.description, 
          NULL as date_debut,
          o.date_fin, 
          NULL as contact,
          NULL as lieu,
          o.fichier, 
          o.date_ajout, 
          'Offre' as type_pub,
          lu.nom as nom_univ,
          lu.sigle as sigle_univ,
          u.profil as profil_univ
        FROM offre o
        LEFT JOIN universite u ON o.id_universite = u.id
        LEFT JOIN list_univ lu ON u.id_list_univ = lu.id
      )
      UNION ALL
      (
        SELECT 
          f.id, 
          f.titre, 
          f.description, 
          f.date_debut,
          f.date_fin, 
          f.contact,
          f.lieu,
          f.fichier, 
          f.date_ajout, 
          'Formation' as type_pub,
          lu.nom as nom_univ,
          lu.sigle as sigle_univ,
          u.profil as profil_univ
        FROM formation f
        LEFT JOIN universite u ON f.id_universite = u.id
        LEFT JOIN list_univ lu ON u.id_list_univ = lu.id
      )
      UNION ALL
      (
        SELECT 
          e.id, 
          e.titre, 
          e.description, 
          e.date_debut,
          e.date_fin, 
          e.contact,
          e.lieu,
          e.fichier, 
          e.date_ajout, 
          'Événement' as type_pub,
          lu.nom as nom_univ,
          lu.sigle as sigle_univ,
          u.profil as profil_univ
        FROM evenement e
        LEFT JOIN universite u ON e.id_universite = u.id
        LEFT JOIN list_univ lu ON u.id_list_univ = lu.id
      )
      ORDER BY date_ajout DESC
      LIMIT $1;
    `;

        const { rows } = await pool.query(query, [limit]);
        return rows;
    }
}

module.exports = PublicationService;
