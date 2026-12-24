const Company = require('../models/Company');

const getCompanies = async (req, res) => {
  try {
    const filter = req.tenantId ? { consultancyId: req.tenantId } : {};
    const companies = await Company.find(filter)
      .populate('consultancyId', 'name')
      .sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCompany = async (req, res) => {
  try {
    if (!req.tenantId) return res.status(400).json({ message: 'consultancyId is required' });
    const company = await Company.create({
      ...req.body,
      consultancyId: req.tenantId,
      createdBy: req.user._id
    });
    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCompany = async (req, res) => {
  try {
    const query = req.tenantId
      ? { _id: req.params.id, consultancyId: req.tenantId }
      : { _id: req.params.id };
    const updated = await Company.findOneAndUpdate(query, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Company not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCompany = async (req, res) => {
  try {
    const query = req.tenantId
      ? { _id: req.params.id, consultancyId: req.tenantId }
      : { _id: req.params.id };
    const deleted = await Company.findOneAndDelete(query);
    if (!deleted) return res.status(404).json({ message: 'Company not found' });
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCompanies, createCompany, updateCompany, deleteCompany };