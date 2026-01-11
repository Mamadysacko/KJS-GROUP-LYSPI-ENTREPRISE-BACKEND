// routes/passwordResetRoutes.js
const express = require('express');
const router = express.Router();
const {
  requestReset,
  verifyResetCode,
  resetPassword
} = require('../controllers/passwordResetController');

router.post('/request', requestReset);
router.post('/verify', verifyResetCode);
router.post('/reset', resetPassword);

module.exports = router;