// src/routes/universiteRoutes.js
const express = require('express');
const { getMonProfilDev, updateMonProfilDev, getProfilPublic } = require('../controllers/universiteController');

const router = express.Router();

// Routes de DEV (SANS TOKEN)
router.get('/moi', getMonProfilDev);        // http://localhost:3000/api/universites/moi?id=5
router.put('/moi', updateMonProfilDev);     // même chose en PUT

// Route publique (inchangée)
router.get('/:identifier', getProfilPublic);

module.exports = router;