// src/controllers/offreController.js
const { Offre, TypeOffre } = require('../models/Offre');
const path = require('path');
const fs = require('fs');

// ========================================
// CRÉER UNE NOUVELLE OFFRE
// ========================================
exports.createOffre = async (req, res) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[OFFRE] 📝 Début création offre...');
    console.log('[OFFRE] Données reçues:', {
        titre: req.body.titre,
        id_type_offre: req.body.id_type_offre,
        id_universite: req.body.id_universite,
        fichier: req.file ? req.file.filename : 'Aucun'
    });

    try {
        const { titre, description, date_fin, mot_cle, id_type_offre, id_universite } = req.body;

        if (!titre || !description || !date_fin || !id_type_offre) {
            console.log('[OFFRE] ❌ Erreur: Champs obligatoires manquants');
            return res.status(400).json({
                success: false,
                message: 'Les champs titre, description, date_fin et id_type_offre sont obligatoires'
            });
        }

        let fichierPath = null;
        if (req.file) {
            fichierPath = `/uploads/offres/${req.file.filename}`;
            console.log('[OFFRE] 📎 Fichier uploadé:', fichierPath);
        }

        const newOffre = await Offre.create({
            titre,
            id_universite: id_universite || null,
            description,
            date_fin,
            mot_cle: mot_cle || null,
            fichier: fichierPath,
            id_type_offre: parseInt(id_type_offre)
        });

        console.log('[OFFRE] ✅ Offre créée avec succès!');
        console.log('[OFFRE] ID:', newOffre.id);
        console.log('[OFFRE] Titre:', newOffre.titre);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.status(201).json({
            success: true,
            message: 'Offre créée avec succès',
            data: newOffre
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR création:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER TOUTES LES OFFRES
// ========================================
exports.getAllOffres = async (req, res) => {
    console.log('[OFFRE] 📋 Récupération de toutes les offres...');

    try {
        const offres = await Offre.findAll();
        console.log(`[OFFRE] ✅ ${offres.length} offres récupérées`);

        res.json({
            success: true,
            count: offres.length,
            data: offres
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR getAllOffres:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER LES OFFRES D'UNE UNIVERSITÉ
// ========================================
exports.getOffresByUniversite = async (req, res) => {
    const id_universite = req.user?.id || req.params.id_universite;
    console.log(`[OFFRE] 🏫 Récupération offres pour université ID: ${id_universite}`);

    try {
        if (!id_universite) {
            console.log('[OFFRE] ❌ ID université manquant');
            return res.status(400).json({
                success: false,
                message: 'ID université requis'
            });
        }

        const offres = await Offre.findByUniversite(id_universite);
        console.log(`[OFFRE] ✅ ${offres.length} offres trouvées pour université ${id_universite}`);

        res.json({
            success: true,
            count: offres.length,
            data: offres
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR getOffresByUniversite:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER UNE OFFRE PAR ID
// ========================================
exports.getOffreById = async (req, res) => {
    const { id } = req.params;
    console.log(`[OFFRE] 🔍 Recherche offre ID: ${id}`);

    try {
        const offre = await Offre.findById(id);

        if (!offre) {
            console.log(`[OFFRE] ❌ Offre ID ${id} non trouvée`);
            return res.status(404).json({
                success: false,
                message: 'Offre non trouvée'
            });
        }

        console.log(`[OFFRE] ✅ Offre trouvée: ${offre.titre}`);
        res.json({
            success: true,
            data: offre
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR getOffreById:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// METTRE À JOUR UNE OFFRE
// ========================================
exports.updateOffre = async (req, res) => {
    const { id } = req.params;
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`[OFFRE] ✏️  Début modification offre ID: ${id}`);
    console.log('[OFFRE] Champs modifiés:', Object.keys(req.body).join(', '));

    try {
        const updates = { ...req.body };
        delete updates.id;

        const offre = await Offre.findById(id);
        if (!offre) {
            console.log(`[OFFRE] ❌ Offre ID ${id} non trouvée pour modification`);
            return res.status(404).json({
                success: false,
                message: 'Offre non trouvée'
            });
        }

        console.log(`[OFFRE] 📄 Offre actuelle: "${offre.titre}"`);

        // Gestion du nouveau fichier
        if (req.file) {
            console.log('[OFFRE] 📎 Nouveau fichier uploadé:', req.file.filename);

            // Supprimer l'ancien fichier
            if (offre.fichier) {
                const oldFilePath = path.join(__dirname, '../../', offre.fichier);
                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath);
                    console.log('[OFFRE] 🗑️  Ancien fichier supprimé:', offre.fichier);
                }
            }
            updates.fichier = `/uploads/offres/${req.file.filename}`;
        }

        const result = await Offre.update(id, updates);

        if (result.rowCount === 0) {
            console.log('[OFFRE] ⚠️  Aucune modification effectuée');
            return res.status(400).json({
                success: false,
                message: 'Aucune modification effectuée'
            });
        }

        console.log('[OFFRE] ✅ Offre modifiée avec succès!');
        console.log('[OFFRE] Nouveau titre:', updates.titre || offre.titre);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: 'Offre mise à jour avec succès',
            data: result.updatedData
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR updateOffre:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// SUPPRIMER UNE OFFRE
// ========================================
exports.deleteOffre = async (req, res) => {
    const { id } = req.params;
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`[OFFRE] 🗑️  Début suppression offre ID: ${id}`);

    try {
        const offre = await Offre.findById(id);

        if (offre) {
            console.log(`[OFFRE] 📄 Offre à supprimer: "${offre.titre}"`);
        }

        const result = await Offre.delete(id);

        if (result.rowCount === 0) {
            console.log(`[OFFRE] ❌ Offre ID ${id} non trouvée pour suppression`);
            return res.status(404).json({
                success: false,
                message: 'Offre non trouvée'
            });
        }

        // Supprimer le fichier associé
        if (offre && offre.fichier) {
            const filePath = path.join(__dirname, '../../', offre.fichier);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('[OFFRE] 🗑️  Fichier associé supprimé:', offre.fichier);
            }
        }

        console.log('[OFFRE] ✅ Offre supprimée avec succès!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: 'Offre supprimée avec succès',
            data: result.deletedData
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR deleteOffre:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RECHERCHER DES OFFRES
// ========================================
exports.searchOffres = async (req, res) => {
    const { q } = req.query;
    console.log(`[OFFRE] 🔎 Recherche offres avec: "${q}"`);

    try {
        if (!q) {
            console.log('[OFFRE] ❌ Paramètre de recherche manquant');
            return res.status(400).json({
                success: false,
                message: 'Paramètre de recherche requis'
            });
        }

        const offres = await Offre.search(q);
        console.log(`[OFFRE] ✅ ${offres.length} résultats trouvés pour "${q}"`);

        res.json({
            success: true,
            count: offres.length,
            data: offres
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR searchOffres:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER TOUS LES TYPES D'OFFRES
// ========================================
exports.getTypesOffres = async (req, res) => {
    console.log('[OFFRE] 📋 Récupération des types d\'offres...');

    try {
        const types = await TypeOffre.findAll();
        console.log(`[OFFRE] ✅ ${types.length} types récupérés`);

        res.json({
            success: true,
            data: types
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR getTypesOffres:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// CRÉER UN TYPE D'OFFRE
// ========================================
exports.createTypeOffre = async (req, res) => {
    const { type } = req.body;
    console.log(`[OFFRE] ➕ Création type d'offre: "${type}"`);

    try {
        if (!type) {
            console.log('[OFFRE] ❌ Champ type manquant');
            return res.status(400).json({
                success: false,
                message: 'Le champ type est obligatoire'
            });
        }

        const newType = await TypeOffre.create(type);
        console.log(`[OFFRE] ✅ Type créé avec ID: ${newType.id}`);

        res.status(201).json({
            success: true,
            message: 'Type d\'offre créé avec succès',
            data: newType
        });
    } catch (error) {
        console.error('[OFFRE] ❌ ERREUR createTypeOffre:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};
