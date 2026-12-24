const Client = require('../models/Client');

const getClients = async (req, res) => {
  try {
    const filter = req.tenantId ? { consultancyId: req.tenantId } : {};
    const clients = await Client.find(filter)
      .populate('consultancyId', 'name')
      .sort({ createdAt: -1 });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createClient = async (req, res) => {
  try {
    if (!req.tenantId) return res.status(400).json({ message: 'consultancyId is required' });
    const client = await Client.create({
      ...req.body,
      consultancyId: req.tenantId,
      createdBy: req.user._id
    });
    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateClient = async (req, res) => {
  try {
    const query = req.tenantId
      ? { _id: req.params.id, consultancyId: req.tenantId }
      : { _id: req.params.id };
    const updated = await Client.findOneAndUpdate(query, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Client not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteClient = async (req, res) => {
  try {
    const query = req.tenantId
      ? { _id: req.params.id, consultancyId: req.tenantId }
      : { _id: req.params.id };
    const deleted = await Client.findOneAndDelete(query);
    if (!deleted) return res.status(404).json({ message: 'Client not found' });
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getClients, createClient, updateClient, deleteClient };