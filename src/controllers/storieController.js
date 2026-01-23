// src/controllers/storieController.js
const Storie = require('../models/Storie');
const path = require('path');
const fs = require('fs');

// ========================================
// CRÉER UNE NOUVELLE STORY
// ========================================
exports.createStorie = async (req, res) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[STORY] 📸 Début création story...');
    console.log('[STORY] Données reçues:', {
        titre: req.body.titre,
        id_universite: req.body.id_universite,
        fichier: req.file ? req.file.filename : 'Aucun (texte uniquement)'
    });

    try {
        const { titre, description, id_universite } = req.body;

        if (!titre || !description) {
            console.log('[STORY] ❌ Erreur: Titre et description obligatoires');
            return res.status(400).json({
                success: false,
                message: 'Le titre et la description sont obligatoires'
            });
        }

        let fichierPath = null;
        if (req.file) {
            fichierPath = `/uploads/stories/${req.file.filename}`;
            console.log('[STORY] 📎 Fichier uploadé:', fichierPath);
        } else {
            console.log('[STORY] 📝 Story texte uniquement');
        }

        const newStorie = await Storie.create({
            id_universite: id_universite || null,
            titre,
            description,
            fichier: fichierPath
        });

        console.log('[STORY] ✅ Story créée avec succès!');
        console.log('[STORY] ID:', newStorie.id);
        console.log('[STORY] Expire dans 24h');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.status(201).json({
            success: true,
            message: 'Story créée avec succès (expire dans 24h)',
            data: newStorie
        });
    } catch (error) {
        console.error('[STORY] ❌ ERREUR création:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER TOUTES LES STORIES ACTIVES
// ========================================
exports.getAllStories = async (req, res) => {
    console.log('[STORY] 📋 Récupération des stories actives (< 24h)...');

    try {
        // D'abord, nettoyer les stories expirées
        const cleanupResult = await Storie.deleteExpired();
        if (cleanupResult.rowCount > 0) {
            console.log(`[STORY] 🗑️  ${cleanupResult.rowCount} stories expirées supprimées`);

            // Supprimer les fichiers associés
            for (const story of cleanupResult.deletedData) {
                if (story.fichier) {
                    const filePath = path.join(__dirname, '../../', story.fichier);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log('[STORY] 🗑️  Fichier supprimé:', story.fichier);
                    }
                }
            }
        }

        const stories = await Storie.findAllActive();
        console.log(`[STORY] ✅ ${stories.length} stories actives récupérées`);

        // Ajouter le temps restant à chaque story
        const storiesWithTimeRemaining = stories.map(story => ({
            ...story,
            time_remaining: Storie.getTimeRemaining(story.date_ajout)
        }));

        res.json({
            success: true,
            count: stories.length,
            data: storiesWithTimeRemaining
        });
    } catch (error) {
        console.error('[STORY] ❌ ERREUR getAllStories:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER LES STORIES D'UNE UNIVERSITÉ
// ========================================
exports.getStoriesByUniversite = async (req, res) => {
    const id_universite = req.params.id_universite;
    console.log(`[STORY] 🏫 Récupération stories pour université ID: ${id_universite}`);

    try {
        if (!id_universite) {
            return res.status(400).json({
                success: false,
                message: 'ID université requis'
            });
        }

        const stories = await Storie.findByUniversite(id_universite);
        console.log(`[STORY] ✅ ${stories.length} stories trouvées`);

        const storiesWithTimeRemaining = stories.map(story => ({
            ...story,
            time_remaining: Storie.getTimeRemaining(story.date_ajout)
        }));

        res.json({
            success: true,
            count: stories.length,
            data: storiesWithTimeRemaining
        });
    } catch (error) {
        console.error('[STORY] ❌ ERREUR getStoriesByUniversite:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// RÉCUPÉRER UNE STORY PAR ID
// ========================================
exports.getStorieById = async (req, res) => {
    const { id } = req.params;
    console.log(`[STORY] 🔍 Recherche story ID: ${id}`);

    try {
        const story = await Storie.findById(id);

        if (!story) {
            console.log(`[STORY] ❌ Story ID ${id} non trouvée`);
            return res.status(404).json({
                success: false,
                message: 'Story non trouvée ou expirée'
            });
        }

        // Vérifier si expirée
        const timeRemaining = Storie.getTimeRemaining(story.date_ajout);
        if (timeRemaining.expired) {
            console.log(`[STORY] ⏰ Story ID ${id} expirée, suppression...`);
            await Storie.delete(id);
            return res.status(404).json({
                success: false,
                message: 'Story expirée'
            });
        }

        console.log(`[STORY] ✅ Story trouvée, expire dans ${timeRemaining.hours}h ${timeRemaining.minutes}min`);
        res.json({
            success: true,
            data: { ...story, time_remaining: timeRemaining }
        });
    } catch (error) {
        console.error('[STORY] ❌ ERREUR getStorieById:', error.message);
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// SUPPRIMER UNE STORY
// ========================================
exports.deleteStorie = async (req, res) => {
    const { id } = req.params;
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`[STORY] 🗑️  Début suppression story ID: ${id}`);

    try {
        const story = await Storie.findById(id);

        if (!story) {
            console.log(`[STORY] ❌ Story ID ${id} non trouvée`);
            return res.status(404).json({
                success: false,
                message: 'Story non trouvée'
            });
        }

        console.log(`[STORY] 📄 Story à supprimer: "${story.titre}"`);

        const result = await Storie.delete(id);

        // Supprimer le fichier associé
        if (story.fichier) {
            const filePath = path.join(__dirname, '../../', story.fichier);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
                console.log('[STORY] 🗑️  Fichier associé supprimé');
            }
        }

        console.log('[STORY] ✅ Story supprimée avec succès!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: 'Story supprimée avec succès',
            data: result.deletedData
        });
    } catch (error) {
        console.error('[STORY] ❌ ERREUR deleteStorie:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};

// ========================================
// NETTOYER LES STORIES EXPIRÉES (CRON)
// ========================================
exports.cleanupExpiredStories = async (req, res) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[STORY] 🧹 Nettoyage automatique des stories expirées...');

    try {
        const result = await Storie.deleteExpired();

        if (result.rowCount > 0) {
            console.log(`[STORY] 🗑️  ${result.rowCount} stories expirées supprimées`);

            // Supprimer les fichiers associés
            for (const story of result.deletedData) {
                if (story.fichier) {
                    const filePath = path.join(__dirname, '../../', story.fichier);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                        console.log('[STORY] 🗑️  Fichier supprimé:', story.fichier);
                    }
                }
            }
        } else {
            console.log('[STORY] ✨ Aucune story expirée à supprimer');
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        res.json({
            success: true,
            message: `${result.rowCount} stories expirées supprimées`,
            count: result.rowCount
        });
    } catch (error) {
        console.error('[STORY] ❌ ERREUR cleanup:', error.message);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        res.status(500).json({ success: false, message: 'Erreur serveur' });
    }
};
