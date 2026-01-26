// src/routes/publicationRoutes.js
const express = require('express');
const { getRecentPublications } = require('../controllers/publicationController');

const router = express.Router();

router.get('/recent', getRecentPublications);

module.exports = router;
