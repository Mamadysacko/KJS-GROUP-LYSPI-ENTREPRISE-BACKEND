// src/controllers/programmesController.js
const Programmes = require('../models/Programmes');

exports.getDepartements = async (req, res) => {
    try {
        const depts = await Programmes.findAllDepartements();
        res.json({ success: true, data: depts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getUnivDepartements = async (req, res) => {
    const { univId } = req.params;
    try {
        const depts = await Programmes.findDepartementsByUniv(univId);
        res.json({ success: true, data: depts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.addDeptToUniv = async (req, res) => {
    const { univId, deptId } = req.body;
    try {
        const result = await Programmes.addDepartementToUniv(univId, deptId);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.removeDeptFromUniv = async (req, res) => {
    const { univId, deptId } = req.params;
    try {
        await Programmes.removeDepartementFromUniv(univId, deptId);
        res.json({ success: true, message: "Département retiré" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getUnivFilieres = async (req, res) => {
    const { univId } = req.params;
    try {
        const filieres = await Programmes.findFilieresByUniv(univId);
        res.json({ success: true, data: filieres });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createFiliere = async (req, res) => {
    try {
        const result = await Programmes.createFiliere(req.body);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateFiliere = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await Programmes.updateFiliere(id, req.body);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteFiliere = async (req, res) => {
    const { id, univId } = req.params;
    try {
        await Programmes.deleteFiliere(id, univId);
        res.json({ success: true, message: "Filière supprimée" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getLicences = async (req, res) => {
    try {
        const licences = await Programmes.findAllLicences();
        res.json({ success: true, data: licences });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
