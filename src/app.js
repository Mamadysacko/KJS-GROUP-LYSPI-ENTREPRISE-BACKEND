// src/app.js
require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const inscriptionRoutes = require('./routes/inscriptionRoutes');
const authRoutes = require('./routes/connexionRoutes');
const passwordResetRoutes = require('./routes/passwordResetRoutes');
const universiteRoutes = require('./routes/universiteRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

const API_BASE = process.env.API_BASE || '/api';

// Routes
app.use(`${API_BASE}/inscription`, inscriptionRoutes);
app.use(`${API_BASE}/connexion`, authRoutes);
app.use(`${API_BASE}/mot_de_passe_oublie`, passwordResetRoutes);
app.use(`${API_BASE}/universites`, universiteRoutes); // pluriel

// Route de test rapide
app.get('/test', (req, res) => {
  console.log('Test route appelée');
  res.json({ message: 'Backend fonctionne !' });
});

// 404
app.use((req, res, next) => {
  console.log(`Route non trouvée : ${req.method} ${req.originalUrl}`);
  res.status(404).json({ success: false, message: 'Route non trouvée.' });
});

// Gestion erreurs
app.use((err, req, res, next) => {
  console.error('ERREUR SERVEUR :', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Erreur interne du serveur',
  });
});

module.exports = app;