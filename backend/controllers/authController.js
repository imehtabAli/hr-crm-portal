const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Consultancy = require('../models/Consultancy');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, consultancyName } = req.body;

    if (!name || !email || !password || !consultancyName) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const consultancy = await Consultancy.create({
      name: consultancyName.trim(),
      email: email.toLowerCase(),
    });
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'CONSULTANCY_ADMIN',
      consultancyId: consultancy._id
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        consultancy: { _id: consultancy._id, name: consultancy.name }
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('consultancyId', 'name');

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        consultancy: user.consultancyId || null
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('consultancyId', 'name');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/staff
const createStaff = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const consultancyId = req.tenantId;

    if (!consultancyId) {
      return res.status(400).json({ message: 'consultancyId is required' });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const assignedRole =
      req.user.role === 'SUPER_ADMIN' && role === 'CONSULTANCY_ADMIN'
        ? 'CONSULTANCY_ADMIN'
        : 'STAFF';

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: assignedRole,
      consultancyId
    });

    res.status(201).json({
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      consultancyId: newUser.consultancyId
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/auth/users
const getUsers = async (req, res) => {
  try {
    const filter = req.tenantId ? { consultancyId: req.tenantId } : {};
    const users = await User.find(filter)
      .select('-password')
      .populate('consultancyId', 'name')
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getMe, createStaff, getUsers };