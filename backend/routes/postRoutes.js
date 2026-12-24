const express = require('express');
const router = express.Router();
const { createPost, getPosts, updatePostVisibility, deletePost } = require('../controllers/postController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getPosts).post(authorizeRoles('SUPER_ADMIN'), createPost);
router.patch('/:id/visibility', authorizeRoles('SUPER_ADMIN'), updatePostVisibility);
router.delete('/:id', authorizeRoles('SUPER_ADMIN'), deletePost);

module.exports = router;