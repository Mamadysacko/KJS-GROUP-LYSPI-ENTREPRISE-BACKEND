// src/routes/storieRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const {
    createStorie,
    getAllStories,
    getStoriesByUniversite,
    getStorieById,
    deleteStorie,
    cleanupExpiredStories
} = require('../controllers/storieController');

const router = express.Router();

// Configuration multer pour stories
const uploadDir = path.join(__dirname, '../../uploads/stories');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `story-${uniqueSuffix}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 25 * 1024 * 1024 }, // 25 Mo pour vidéos
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
            'video/mp4', 'video/webm', 'video/quicktime'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Type de fichier non autorisé. Images et vidéos uniquement.'), false);
        }
    }
});

// Route cleanup (peut être appelée par un cron job)
router.delete('/cleanup', cleanupExpiredStories);      // DELETE /api/stories/cleanup

// Routes par université
router.get('/universite/:id_universite', getStoriesByUniversite);  // GET /api/stories/universite/5

// Routes CRUD
router.get('/', getAllStories);                          // GET /api/stories (actives uniquement)
router.get('/:id', getStorieById);                       // GET /api/stories/1
router.post('/', upload.single('fichier'), createStorie);           // POST /api/stories
router.delete('/:id', deleteStorie);                     // DELETE /api/stories/1

module.exports = router;
