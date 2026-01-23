// src/routes/evenementRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const {
    createEvenement,
    getAllEvenements,
    getEvenementsByUniversite,
    getEvenementById,
    updateEvenement,
    deleteEvenement,
    searchEvenements
} = require('../controllers/evenementController');

const router = express.Router();

// Configuration multer pour événements
const uploadDir = path.join(__dirname, '../../uploads/evenements');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `evenement-${uniqueSuffix}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'video/mp4', 'video/webm'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Type de fichier non autorisé'), false);
        }
    }
});

// Route de recherche
router.get('/search', searchEvenements);          // GET /api/evenements/search?q=keyword

// Routes par université
router.get('/universite/:id_universite', getEvenementsByUniversite);  // GET /api/evenements/universite/5

// Routes CRUD
router.get('/', getAllEvenements);                          // GET /api/evenements
router.get('/:id', getEvenementById);                       // GET /api/evenements/1
router.post('/', upload.single('fichier'), createEvenement);           // POST /api/evenements
router.put('/:id', upload.single('fichier'), updateEvenement);         // PUT /api/evenements/1
router.delete('/:id', deleteEvenement);                     // DELETE /api/evenements/1

module.exports = router;
