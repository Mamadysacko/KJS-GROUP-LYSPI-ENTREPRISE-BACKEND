// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { login } = require('../controllers/connexionController');

router.post('/connexion', login);

module.exports = router;