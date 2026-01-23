// src/controllers/formationController.js
const Formation = require('../models/Formation');
const path = require('path');
const fs = require('fs');

// ========================================
// CRÉER UNE NOUVELLE FORMATION
// ========================================
exports.createFormation = async (req, res) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[FORMATION] 📚 Début création formation...');
    console.log('[FORMATION] Données reçues:', {
        titre: req.body.titre,
        id_universite: req.body.id_universite,
        fichier: req.file ? req.file.filename : 'Aucun'
    });

    try {
        const { titre, description, date_debut, date_fin, contact, pre_requis, lieu, id_universite } = req.body;

        if (!titre || !description || !date_debut) {
            console.log('[FORMATION] ❌ Erreur: Champs obligatoires manquants');
            return res.status(400).json({
                success: false,
                message: 'Les champs titre, description et date_debut sont obligatoires'
            });
        }

        let fichierPath = null;
        if (req.file) {
            fichierPath = `/uploads/formations/${req.file.filename}`;
            console.log('[FORMATION] 📎 Fichier uploadé:', fichierPath);
        }

        const newFormation = await Formation.create({
            id_universite: id_universite || null,
            titre,
            date_debut,
            date_fin: date_fin || null,
            contact: contact || null,
            pre_requis: pre_requis || null,
            lieu: lieu || null,
            description,
            fichier: fichierPath
        });

        console.log('[FORMATION] ✅ Formation créée avec succès!');
        console.log('[FORMATION] ID:', newFormation.id);
        console.log('[FORMATION] Titre:', newFormation.titre);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.status(201).json({
            success: true,
            message: 'Formation créée avec succès',
            data: newFormation
        });
    } catch (error) {
        console.error('[FORMATION] ❌ ERREUR création:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER TOUTES LES FORMATIONS
// ========================================
exports.getAllFormations = async (req, res) => {
    console.log('[FORMATION] 📋 Récupération de toutes les formations...');

    try {
        const formations = await Formation.findAll();
        console.log(`[FORMATION] ✅ ${formations.length} formations récupérées`);

        res.json({
            success: true,
            count: formations.length,
            data: formations
        });
    } catch (error) {
        console.error('[FORMATION] ❌ ERREUR getAllFormations:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER LES FORMATIONS D'UNE UNIVERSITÉ
// ========================================
exports.getFormationsByUniversite = async (req, res) => {
    const id_universite = req.params.id_universite;
    console.log(`[FORMATION] 🏫 Récupération formations pour université ID: ${id_universite}`);

    try {
        if (!id_universite) {
            console.log('[FORMATION] ❌ ID université manquant');
            return res.status(400).json({
                success: false,
                message: 'ID université requis'
            });
        }

        const formations = await Formation.findByUniversite(id_universite);
        console.log(`[FORMATION] ✅ ${formations.length} formations trouvées`);

        res.json({
            success: true,
            count: formations.length,
            data: formations
        });
    } catch (error) {
        console.error('[FORMATION] ❌ ERREUR getFormationsByUniversite:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER UNE FORMATION PAR ID
// ========================================
exports.getFormationById = async (req, res) => {
    const { id } = req.params;
    console.log(`[FORMATION] 🔍 Recherche formation ID: ${id}`);

    try {
        const formation = await Formation.findById(id);

        if (!formation) {
            console.log(`[FORMATION] ❌ Formation ID ${id} non trouvée`);
            return res.status(404).json({
                success: false,
                message: 'Formation non trouvée'
            });
        }

        console.log(`[FORMATION] ✅ Formation trouvée: ${formation.titre}`);
        res.json({
            success: true,
            data: formation
        });
    } catch (error) {
        console.error('[FORMATION] ❌ ERREUR getFormationById:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// METTRE À JOUR UNE FORMATION
// ========================================
exports.updateFormation = async (req, res) => {
    const { id } = req.params;
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`[FORMATION] ✏️  Début modification formation ID: ${id}`);
    console.log('[FORMATION] Champs modifiés:', Object.keys(req.body).join(', '));

    try {
        const updates = { ...req.body };
        delete updates.id;

        const formation = await Formation.findById(id);
        if (!formation) {
            console.log(`[FORMATION] ❌ Formation ID ${id} non trouvée`);
            return res.status(404).json({
                success: false,
                message: 'Formation non trouvée'
            });
        }

        console.log(`[FORMATION] 📄 Formation actuelle: "${formation.titre}"`);

        if (req.file) {
            console.log('[FORMATION] 📎 Nouveau fichier uploadé:', req.file.filename);

            if (formation.fichier) {
                const oldFilePath = path.join(__dirname, '../../', formation.fichier);
                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath);
                    console.log('[FORMATION] 🗑️  Ancien fichier supprimé');
                }
            }
            updates.fichier = `/uploads/formations/${req.file.filename}`;
        }

        const result = await Formation.update(id, updates);

        if (result.rowCount === 0) {
            console.log('[FORMATION] ⚠️  Aucune modification effectuée');
            return res.status(400).json({
                success: false,
                message: 'Aucune modification effectuée'
            });
        }

        console.log('[FORMATION] ✅ Formation modifiée avec succès!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: 'Formation mise à jour avec succès',
            data: result.updatedData
        });
    } catch (error) {
        console.error('[FORMATION] ❌ ERREUR updateFormation:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// SUPPRIMER UNE FORMATION
// ========================================
exports.deleteFormation = async (req, res) => {
    const { id } = req.params;
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`[FORMATION] 🗑️  Début suppression formation ID: ${id}`);

    try {
        const formation = await Formation.findById(id);

        if (formation) {
            console.log(`[FORMATION] 📄 Formation à supprimer: "${formation.titre}"`);
        }

        const result = await Formation.delete(id);

        if (result.rowCount === 0) {
            console.log(`[FORMATION] ❌ Formation ID ${id} non trouvée`);
            return res.status(404).json({
                success: false,
                message: 'Formation non trouvée'
            });
        }

        if (formation && formation.fichier) {
            const filePath = path.join(__dirname, '../../', formation.fichier);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('[FORMATION] 🗑️  Fichier associé supprimé');
            }
        }

        console.log('[FORMATION] ✅ Formation supprimée avec succès!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: 'Formation supprimée avec succès',
            data: result.deletedData
        });
    } catch (error) {
        console.error('[FORMATION] ❌ ERREUR deleteFormation:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RECHERCHER DES FORMATIONS
// ========================================
exports.searchFormations = async (req, res) => {
    const { q } = req.query;
    console.log(`[FORMATION] 🔎 Recherche formations avec: "${q}"`);

    try {
        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Paramètre de recherche requis'
            });
        }

        const formations = await Formation.search(q);
        console.log(`[FORMATION] ✅ ${formations.length} résultats trouvés`);

        res.json({
            success: true,
            count: formations.length,
            data: formations
        });
    } catch (error) {
        console.error('[FORMATION] ❌ ERREUR searchFormations:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};
