// routes/universiteRoutes.js
const express = require('express');
const router = express.Router();
const universiteController = require('../controllers/incriptionController');

router.get('/liste', universiteController.getUniversites);
router.post('/inscription', universiteController.registerUniversite);
router.post('/verify', universiteController.verifyCode);

module.exports = router;