// routes/universiteRoutes.js
const express = require('express');
const router = express.Router();
const universiteController = require('../controllers/inscriptionController');

router.get('/liste', universiteController.getUniversites);
router.post('/inscription', universiteController.registerUniversite);
router.post('/verify', universiteController.verifyCode);
router.post('/resend', universiteController.resendCode);
router.post('/cancel', universiteController.cancelRegistration);

module.exports = router;