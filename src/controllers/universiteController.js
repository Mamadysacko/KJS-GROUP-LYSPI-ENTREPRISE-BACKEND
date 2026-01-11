// src/controllers/universiteController.js
const Universite = require('../models/Universite');

// VERSION DÉVELOPPEMENT SANS TOKEN
exports.getMonProfilDev = async (req, res) => {
  console.log('getMonProfilDev appelée');
  const id = req.query.id || req.body.id;

  if (!id) {
    console.log('ID manquant dans la requête');
    return res.status(400).json({ success: false, message: 'ID requis (query ?id=5)' });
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
        nom_affiché: univ.nom_affiché,
        date_ajout: univ.date_ajout,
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
  console.log('updateMonProfilDev appelée');
  console.log('Body reçu :', req.body);

  const id = req.query.id || req.body.id;
  if (!id) {
    console.log('ID manquant pour mise à jour');
    return res.status(400).json({ success: false, message: 'ID requis' });
  }

  const updates = { ...req.body };
  delete updates.id; // sécurité

  try {
    console.log(`Mise à jour université ID=${id} avec :`, updates);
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
        nom_affiché: univ.nom_affiché,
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