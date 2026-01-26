// src/app.js
require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const inscriptionRoutes = require('./routes/inscriptionRoutes');
const authRoutes = require('./routes/connexionRoutes');
const passwordResetRoutes = require('./routes/passwordResetRoutes');
const universiteRoutes = require('./routes/universiteRoutes');
const offreRoutes = require('./routes/offreRoutes');
const formationRoutes = require('./routes/formationRoutes');
const evenementRoutes = require('./routes/evenementRoutes');
const storieRoutes = require('./routes/storieRoutes');
const programmesRoutes = require('./routes/programmesRoutes');
const publicationRoutes = require('./routes/publicationRoutes');
const contactRoutes = require('./routes/contactRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Servir les fichiers statiques (uploads)
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

const API_BASE = process.env.API_BASE || '/api';

// Routes
app.use(`${API_BASE}/inscription`, inscriptionRoutes);
app.use(`${API_BASE}/connexion`, authRoutes);
app.use(`${API_BASE}/mot_de_passe_oublie`, passwordResetRoutes);
app.use(`${API_BASE}/universites`, universiteRoutes);
app.use(`${API_BASE}/offres`, offreRoutes);
app.use(`${API_BASE}/formations`, formationRoutes);
app.use(`${API_BASE}/evenements`, evenementRoutes);
app.use(`${API_BASE}/stories`, storieRoutes);
app.use(`${API_BASE}/programmes`, programmesRoutes);
app.use(`${API_BASE}/publications`, publicationRoutes);
app.use(`${API_BASE}/contact`, contactRoutes);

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