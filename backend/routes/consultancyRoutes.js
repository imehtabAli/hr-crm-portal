const express = require('express');
const router = express.Router();
const {
  createConsultancy,
  getConsultancies,
  deleteConsultancy
} = require('../controllers/consultancyController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('SUPER_ADMIN'));

router.route('/')
  .post(createConsultancy)
  .get(getConsultancies);

router.delete('/:id', deleteConsultancy);

module.exports = router;