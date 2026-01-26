// src/controllers/universiteController.js
const Universite = require('../models/Universite');

// VERSION DÉVELOPPEMENT SANS TOKEN
exports.getMonProfilDev = async (req, res) => {
  const id = req.query.id || (req.user && req.user.id);

  if (!id) {
    return res.status(400).json({ success: false, message: 'ID Université manquant' });
  }

  try {
    console.log(`Recherche université ID = ${id}`);
    const univ = await Universite.findById(id);

    if (!univ) {
      console.log(`Université ID=${id} non trouvée`);
      return res.status(404).json({ success: false, message: "Université non trouvée" });
    }

    console.log(`Profil trouvé : ${univ.nom_univ} (${univ.sigle})`);

    res.json({
      success: true,
      profil: {
        id: univ.id,
        email: univ.email,
        tel: univ.tel,
        quartier: univ.quartier,
        description: univ.description,
        devise: univ.devise,
        profil: univ.profil,
        couverture: univ.couverture,
        universite: {
          nom: univ.nom_univ,
          sigle: univ.sigle,
          categorie: univ.categorie,
          type: univ.type,
          commune: univ.commune,
          region: univ.region,
        },
      },
    });
  } catch (error) {
    console.error("ERREUR getMonProfilDev:", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};

exports.updateMonProfilDev = async (req, res) => {
  const id = req.query.id || (req.user && req.user.id);

  if (!id) {
    return res.status(400).json({ success: false, message: 'ID Université manquant' });
  }

  const updates = { ...req.body };
  delete updates.id; // sécurité

  // Si des fichiers ont été uploadés par multer
  if (req.files) {
    if (req.files.profil) {
      updates.profil = `/uploads/universite/${req.files.profil[0].filename}`;
    }
    if (req.files.couverture) {
      updates.couverture = `/uploads/universite/${req.files.couverture[0].filename}`;
    }
  }

  try {
    // Vérification du mot de passe si changement demandé
    if (updates.nouveau_mot_de_passe) {
      if (!updates.ancien_mot_de_passe) {
        return res.status(400).json({ success: false, message: "L'ancien mot de passe est requis pour le changement." });
      }

      const univWithPass = await Universite.findWithPassword(id);
      if (!univWithPass) {
        return res.status(404).json({ success: false, message: "Université non trouvée" });
      }

      const bcrypt = require('bcryptjs');
      const isMatch = await bcrypt.compare(updates.ancien_mot_de_passe, univWithPass.mot_de_passe);

      if (!isMatch) {
        return res.status(401).json({ success: false, message: "L'ancien mot de passe est incorrect." });
      }

      // On remplace le champ pour que le Model le traite
      updates.mot_de_passe = updates.nouveau_mot_de_passe;
      delete updates.ancien_mot_de_passe;
      delete updates.nouveau_mot_de_passe;
    }

    console.log(`Mise à jour université ID=${id} avec :`, Object.keys(updates));
    const result = await Universite.update(id, updates);

    if (result.rowCount === 0) {
      console.log(`Aucune mise à jour effectuée pour ID=${id}`);
      return res.status(404).json({ success: false, message: "Aucune modification" });
    }

    console.log('Mise à jour réussie !');
    res.json({
      success: true,
      message: "Profil mis à jour avec succès",
      data: result.updatedData,
    });
  } catch (error) {
    console.error("ERREUR updateMonProfilDev:", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};

// Profil public (inchangé)
exports.getProfilPublic = async (req, res) => {
  try {
    const { identifier } = req.params;
    console.log(`Recherche publique pour identifier : ${identifier}`);

    const univ = await Universite.findPublicByIdentifier(identifier);
    if (!univ) {
      console.log(`Profil public non trouvé : ${identifier}`);
      return res.status(404).json({ success: false, message: "Université non trouvée" });
    }

    res.json({
      success: true,
      profil: {
        id: univ.id,
        tel: univ.tel,
        quartier: univ.quartier,
        description: univ.description,
        devise: univ.devise,
        profil: univ.profil,
        couverture: univ.couverture,
        universite: {
          nom: univ.nom_univ,
          sigle: univ.sigle,
          categorie: univ.categorie,
          type: univ.type,
          commune: univ.commune,
          region: univ.region,
        },
      },
    });
  } catch (error) {
    console.error("Erreur getProfilPublic:", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};