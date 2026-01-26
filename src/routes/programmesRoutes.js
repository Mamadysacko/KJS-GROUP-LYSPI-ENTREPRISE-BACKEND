// src/routes/programmesRoutes.js
const express = require('express');
const router = express.Router();
const programmesController = require('../controllers/programmesController');

// Départements globaux
router.get('/departements', programmesController.getDepartements);

// Licences globales
router.get('/licences', programmesController.getLicences);

// Programmes par université
router.get('/univ/:univId/departements', programmesController.getUnivDepartements);
router.post('/univ/departements', programmesController.addDeptToUniv);
router.delete('/univ/:univId/departements/:deptId', programmesController.removeDeptFromUniv);

router.get('/univ/:univId/filieres', programmesController.getUnivFilieres);
router.post('/filieres', programmesController.createFiliere);
router.put('/filieres/:id', programmesController.updateFiliere);
router.delete('/filieres/:id/univ/:univId', programmesController.deleteFiliere);

module.exports = router;
