// src/routes/formationRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const {
    createFormation,
    getAllFormations,
    getFormationsByUniversite,
    getFormationById,
    updateFormation,
    deleteFormation,
    searchFormations
} = require('../controllers/formationController');

const router = express.Router();

// Configuration multer pour formations
const uploadDir = path.join(__dirname, '../../uploads/formations');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `formation-${uniqueSuffix}${ext}`);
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
router.get('/search', searchFormations);          // GET /api/formations/search?q=keyword

// Routes par université
router.get('/universite/:id_universite', getFormationsByUniversite);  // GET /api/formations/universite/5

// Routes CRUD
router.get('/', getAllFormations);                          // GET /api/formations
router.get('/:id', getFormationById);                       // GET /api/formations/1
router.post('/', upload.single('fichier'), createFormation);           // POST /api/formations
router.put('/:id', upload.single('fichier'), updateFormation);         // PUT /api/formations/1
router.delete('/:id', deleteFormation);                     // DELETE /api/formations/1

module.exports = router;
