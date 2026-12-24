const express = require('express');
const multer = require('multer');
const router = express.Router();
const {
  getCandidates,
  createCandidate,
  bulkUploadCandidates,
  updateCandidate,
  deleteCandidate
} = require('../controllers/candidateController');
const { protect, enforceTenant } = require('../middleware/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });

router.use(protect, enforceTenant);

router.post('/bulk-upload', upload.single('file'), bulkUploadCandidates);
router.route('/').get(getCandidates).post(createCandidate);
router.route('/:id').put(updateCandidate).delete(deleteCandidate);

module.exports = router;