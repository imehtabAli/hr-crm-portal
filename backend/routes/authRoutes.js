const express = require('express');
const router = express.Router();
const { register, login, getMe, createStaff, getUsers } = require('../controllers/authController');
const { protect, authorizeRoles, enforceTenant } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.post('/staff', protect, authorizeRoles('SUPER_ADMIN', 'CONSULTANCY_ADMIN'), enforceTenant, createStaff);
router.get('/users', protect, authorizeRoles('SUPER_ADMIN', 'CONSULTANCY_ADMIN'), enforceTenant, getUsers);

module.exports = router;