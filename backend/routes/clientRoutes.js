const express = require('express');
const router = express.Router();
const { getClients, createClient, updateClient, deleteClient } = require('../controllers/clientController');
const { protect, enforceTenant } = require('../middleware/authMiddleware');

router.use(protect, enforceTenant);
router.route('/').get(getClients).post(createClient);
router.route('/:id').put(updateClient).delete(deleteClient);

module.exports = router;