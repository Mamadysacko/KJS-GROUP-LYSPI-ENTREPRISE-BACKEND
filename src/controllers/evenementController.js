// src/controllers/evenementController.js
const Evenement = require('../models/Evenement');
const path = require('path');
const fs = require('fs');

// ========================================
// CRÉER UN NOUVEL ÉVÉNEMENT
// ========================================
exports.createEvenement = async (req, res) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[ÉVÉNEMENT] 📅 Début création événement...');
    console.log('[ÉVÉNEMENT] Données reçues:', {
        titre: req.body.titre,
        id_universite: req.body.id_universite,
        fichier: req.file ? req.file.filename : 'Aucun'
    });

    try {
        const { titre, description, date_debut, date_fin, contact, lieu, id_universite } = req.body;

        if (!titre || !description || !date_debut) {
            console.log('[ÉVÉNEMENT] ❌ Erreur: Champs obligatoires manquants');
            return res.status(400).json({
                success: false,
                message: 'Les champs titre, description et date_debut sont obligatoires'
            });
        }

        let fichierPath = null;
        if (req.file) {
            fichierPath = `/uploads/evenements/${req.file.filename}`;
            console.log('[ÉVÉNEMENT] 📎 Fichier uploadé:', fichierPath);
        }

        const newEvenement = await Evenement.create({
            id_universite: id_universite || null,
            titre,
            date_debut,
            date_fin: date_fin || null,
            contact: contact || null,
            lieu: lieu || null,
            description,
            fichier: fichierPath
        });

        console.log('[ÉVÉNEMENT] ✅ Événement créé avec succès!');
        console.log('[ÉVÉNEMENT] ID:', newEvenement.id);
        console.log('[ÉVÉNEMENT] Titre:', newEvenement.titre);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.status(201).json({
            success: true,
            message: 'Événement créé avec succès',
            data: newEvenement
        });
    } catch (error) {
        console.error('[ÉVÉNEMENT] ❌ ERREUR création:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER TOUS LES ÉVÉNEMENTS
// ========================================
exports.getAllEvenements = async (req, res) => {
    console.log('[ÉVÉNEMENT] 📋 Récupération de tous les événements...');

    try {
        const evenements = await Evenement.findAll();
        console.log(`[ÉVÉNEMENT] ✅ ${evenements.length} événements récupérés`);

        res.json({
            success: true,
            count: evenements.length,
            data: evenements
        });
    } catch (error) {
        console.error('[ÉVÉNEMENT] ❌ ERREUR getAllEvenements:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER LES ÉVÉNEMENTS D'UNE UNIVERSITÉ
// ========================================
exports.getEvenementsByUniversite = async (req, res) => {
    const id_universite = req.params.id_universite;
    console.log(`[ÉVÉNEMENT] 🏫 Récupération événements pour université ID: ${id_universite}`);

    try {
        if (!id_universite) {
            console.log('[ÉVÉNEMENT] ❌ ID université manquant');
            return res.status(400).json({
                success: false,
                message: 'ID université requis'
            });
        }

        const evenements = await Evenement.findByUniversite(id_universite);
        console.log(`[ÉVÉNEMENT] ✅ ${evenements.length} événements trouvés`);

        res.json({
            success: true,
            count: evenements.length,
            data: evenements
        });
    } catch (error) {
        console.error('[ÉVÉNEMENT] ❌ ERREUR getEvenementsByUniversite:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER UN ÉVÉNEMENT PAR ID
// ========================================
exports.getEvenementById = async (req, res) => {
    const { id } = req.params;
    console.log(`[ÉVÉNEMENT] 🔍 Recherche événement ID: ${id}`);

    try {
        const evenement = await Evenement.findById(id);

        if (!evenement) {
            console.log(`[ÉVÉNEMENT] ❌ Événement ID ${id} non trouvé`);
            return res.status(404).json({
                success: false,
                message: 'Événement non trouvé'
            });
        }

        console.log(`[ÉVÉNEMENT] ✅ Événement trouvé: ${evenement.titre}`);
        res.json({
            success: true,
            data: evenement
        });
    } catch (error) {
        console.error('[ÉVÉNEMENT] ❌ ERREUR getEvenementById:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// METTRE À JOUR UN ÉVÉNEMENT
// ========================================
exports.updateEvenement = async (req, res) => {
    const { id } = req.params;
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`[ÉVÉNEMENT] ✏️  Début modification événement ID: ${id}`);
    console.log('[ÉVÉNEMENT] Champs modifiés:', Object.keys(req.body).join(', '));

    try {
        const updates = { ...req.body };
        delete updates.id;

        const evenement = await Evenement.findById(id);
        if (!evenement) {
            console.log(`[ÉVÉNEMENT] ❌ Événement ID ${id} non trouvé`);
            return res.status(404).json({
                success: false,
                message: 'Événement non trouvé'
            });
        }

        console.log(`[ÉVÉNEMENT] 📄 Événement actuel: "${evenement.titre}"`);

        if (req.file) {
            console.log('[ÉVÉNEMENT] 📎 Nouveau fichier uploadé:', req.file.filename);

            if (evenement.fichier) {
                const oldFilePath = path.join(__dirname, '../../', evenement.fichier);
                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath);
                    console.log('[ÉVÉNEMENT] 🗑️  Ancien fichier supprimé');
                }
            }
            updates.fichier = `/uploads/evenements/${req.file.filename}`;
        }

        const result = await Evenement.update(id, updates);

        if (result.rowCount === 0) {
            console.log('[ÉVÉNEMENT] ⚠️  Aucune modification effectuée');
            return res.status(400).json({
                success: false,
                message: 'Aucune modification effectuée'
            });
        }

        console.log('[ÉVÉNEMENT] ✅ Événement modifié avec succès!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: 'Événement mis à jour avec succès',
            data: result.updatedData
        });
    } catch (error) {
        console.error('[ÉVÉNEMENT] ❌ ERREUR updateEvenement:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// SUPPRIMER UN ÉVÉNEMENT
// ========================================
exports.deleteEvenement = async (req, res) => {
    const { id } = req.params;
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`[ÉVÉNEMENT] 🗑️  Début suppression événement ID: ${id}`);

    try {
        const evenement = await Evenement.findById(id);

        if (evenement) {
            console.log(`[ÉVÉNEMENT] 📄 Événement à supprimer: "${evenement.titre}"`);
        }

        const result = await Evenement.delete(id);

        if (result.rowCount === 0) {
            console.log(`[ÉVÉNEMENT] ❌ Événement ID ${id} non trouvé`);
            return res.status(404).json({
                success: false,
                message: 'Événement non trouvé'
            });
        }

        if (evenement && evenement.fichier) {
            const filePath = path.join(__dirname, '../../', evenement.fichier);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('[ÉVÉNEMENT] 🗑️  Fichier associé supprimé');
            }
        }

        console.log('[ÉVÉNEMENT] ✅ Événement supprimé avec succès!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: 'Événement supprimé avec succès',
            data: result.deletedData
        });
    } catch (error) {
        console.error('[ÉVÉNEMENT] ❌ ERREUR deleteEvenement:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RECHERCHER DES ÉVÉNEMENTS
// ========================================
exports.searchEvenements = async (req, res) => {
    const { q } = req.query;
    console.log(`[ÉVÉNEMENT] 🔎 Recherche événements avec: "${q}"`);

    try {
        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Paramètre de recherche requis'
            });
        }

        const evenements = await Evenement.search(q);
        console.log(`[ÉVÉNEMENT] ✅ ${evenements.length} résultats trouvés`);

        res.json({
            success: true,
            count: evenements.length,
            data: evenements
        });
    } catch (error) {
        console.error('[ÉVÉNEMENT] ❌ ERREUR searchEvenements:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};
