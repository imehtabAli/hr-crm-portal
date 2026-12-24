const express = require('express');
const router = express.Router();
const { getCompanies, createCompany, updateCompany, deleteCompany } = require('../controllers/companyController');
const { protect, enforceTenant } = require('../middleware/authMiddleware');

router.use(protect, enforceTenant);
router.route('/').get(getCompanies).post(createCompany);
router.route('/:id').put(updateCompany).delete(deleteCompany);

module.exports = router;