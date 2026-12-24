const Post = require('../models/Post');

// POST /api/posts (Super Admin only)
const createPost = async (req, res) => {
  try {
    const { title, content, visibility, targetConsultancies, hiddenConsultancies } = req.body;
    const post = await Post.create({
      title,
      content,
      createdBy: req.user._id,
      visibility: visibility || 'ALL',
      targetConsultancies: targetConsultancies || [],
      hiddenConsultancies: hiddenConsultancies || []
    });
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/posts
// Super Admin sees all; Consultancy Admin/Staff sees only allowed posts
const getPosts = async (req, res) => {
  try {
    if (req.user.role === 'SUPER_ADMIN') {
      const posts = await Post.find()
        .populate('createdBy', 'name')
        .populate('targetConsultancies', 'name')
        .populate('hiddenConsultancies', 'name')
        .sort({ createdAt: -1 });
      return res.json(posts);
    }

    const cId = req.user.consultancyId;
    const posts = await Post.find({
      $or: [
        { visibility: 'ALL' },
        { visibility: 'SPECIFIC', targetConsultancies: cId },
        { visibility: 'EXCLUDE', hiddenConsultancies: { $ne: cId } }
      ]
    })
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/posts/:id/visibility (Super Admin toggles hide/unhide)
const updatePostVisibility = async (req, res) => {
  try {
    const { visibility, targetConsultancies, hiddenConsultancies } = req.body;
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        ...(visibility && { visibility }),
        ...(targetConsultancies !== undefined && { targetConsultancies }),
        ...(hiddenConsultancies !== undefined && { hiddenConsultancies })
      },
      { new: true }
    )
      .populate('targetConsultancies', 'name')
      .populate('hiddenConsultancies', 'name');

    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/posts/:id (Super Admin only)
const deletePost = async (req, res) => {
  try {
    const deleted = await Post.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Post not found' });
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPost, getPosts, updatePostVisibility, deletePost };