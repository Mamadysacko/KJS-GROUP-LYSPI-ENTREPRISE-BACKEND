// src/routes/offreRoutes.js
const express = require('express');
const upload = require('../middlewares/upload');
const {
    createOffre,
    getAllOffres,
    getOffresByUniversite,
    getOffreById,
    updateOffre,
    deleteOffre,
    searchOffres,
    getTypesOffres,
    createTypeOffre
} = require('../controllers/offreController');

const router = express.Router();

// Routes pour les types d'offres
router.get('/types', getTypesOffres);         // GET /api/offres/types
router.post('/types', createTypeOffre);       // POST /api/offres/types

// Route de recherche
router.get('/search', searchOffres);          // GET /api/offres/search?q=keyword

// Routes pour les offres d'une université spécifique
router.get('/universite/:id_universite', getOffresByUniversite);  // GET /api/offres/universite/5
router.get('/mes-offres', getOffresByUniversite);                 // GET /api/offres/mes-offres

// Routes CRUD principales (avec upload de fichier pour POST et PUT)
router.get('/', getAllOffres);                                    // GET /api/offres
router.get('/:id', getOffreById);                                 // GET /api/offres/1
router.post('/', upload.single('fichier'), createOffre);          // POST /api/offres (avec fichier)
router.put('/:id', upload.single('fichier'), updateOffre);        // PUT /api/offres/1 (avec fichier)
router.delete('/:id', deleteOffre);                               // DELETE /api/offres/1

module.exports = router;
