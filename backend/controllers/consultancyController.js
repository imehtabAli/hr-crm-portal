const bcrypt = require('bcryptjs');
const Consultancy = require('../models/Consultancy');
const User = require('../models/User');

// POST /api/consultancies (Super Admin only)
const createConsultancy = async (req, res) => {
  try {
    const { name, email, phone, address, adminName, adminEmail, adminPassword } = req.body;

    const existing = await Consultancy.findOne({ $or: [{ name }, { email: email.toLowerCase() }] });
    if (existing) {
      return res.status(400).json({ message: 'Consultancy name or email already exists' });
    }

    const consultancy = await Consultancy.create({
      name,
      email: email.toLowerCase(),
      phone,
      address,
      createdBy: req.user._id
    });

    // Optional: Agar admin credentials bheje hain toh consultancy admin bhi create kar do
    let adminUser = null;
    if (adminEmail && adminPassword) {
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      adminUser = await User.create({
        name: adminName || `${name} Admin`,
        email: adminEmail.toLowerCase(),
        password: hashedPassword,
        role: 'CONSULTANCY_ADMIN',
        consultancyId: consultancy._id
      });
    }

    res.status(201).json({
      consultancy,
      adminUser: adminUser ? { id: adminUser._id, email: adminUser.email, role: adminUser.role } : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/consultancies (Super Admin only)
const getConsultancies = async (req, res) => {
  try {
    const consultancies = await Consultancy.find().sort({ createdAt: -1 });
    res.json(consultancies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/consultancies/:id (Super Admin only)
const deleteConsultancy = async (req, res) => {
  try {
    const deleted = await Consultancy.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Consultancy not found' });
    }
    res.json({ message: 'Consultancy deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createConsultancy, getConsultancies, deleteConsultancy };