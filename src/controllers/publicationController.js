// src/controllers/publicationController.js
const PublicationService = require('../services/publicationService');

exports.getRecentPublications = async (req, res) => {
    try {
        const publications = await PublicationService.getRecentPublications(15);
        res.json({
            success: true,
            count: publications.length,
            data: publications
        });
    } catch (error) {
        console.error("ERREUR getRecentPublications:", error);
        res.status(500).json({
            success: false,
            message: "Erreur lors de la récupération des publications"
        });
    }
};
