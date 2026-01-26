const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getMonProfilDev, updateMonProfilDev, getProfilPublic } = require('../controllers/universiteController');

const router = express.Router();

// Config Multer pour profil et couverture
const uploadDir = path.join(__dirname, '../../uploads/universite');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 Mo
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Format d\'image non supporté'), false);
        }
    }
});

// Routes de DEV (SANS TOKEN)
router.get('/moi', getMonProfilDev);
router.put('/moi', upload.fields([
    { name: 'profil', maxCount: 1 },
    { name: 'couverture', maxCount: 1 }
]), updateMonProfilDev);

// Route publique
router.get('/:identifier', getProfilPublic);

module.exports = router;