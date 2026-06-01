const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Post = require('../models/Post');
const authMiddleware = require('../middleware/auth');

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) cb(null, true);
    else cb(new Error('Only image files are allowed.'));
  }
});

// GET /api/posts — paginated public feed
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Post.countDocuments();
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (err) {
    console.error('Get posts error:', err);
    res.status(500).json({ message: 'Server error fetching posts.' });
  }
});

// POST /api/posts — create post (auth required)
router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const { text } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    // At least one of text or image required
    if (!text && !imageUrl) {
      return res.status(400).json({ message: 'Post must have text or an image.' });
    }

    const post = await Post.create({
      author: {
        _id: req.user.userId,
        username: req.user.username
      },
      text: text || null,
      imageUrl,
      likes: [],
      comments: []
    });

    res.status(201).json({ message: 'Post created!', post });
  } catch (err) {
    console.error('Create post error:', err);
    res.status(500).json({ message: 'Server error creating post.' });
  }
});

// PUT /api/posts/:id/like — toggle like (auth required)
router.put('/:id/like', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const alreadyLiked = post.likes.findIndex(
      like => like.userId.toString() === req.user.userId
    );

    if (alreadyLiked > -1) {
      // Unlike
      post.likes.splice(alreadyLiked, 1);
    } else {
      // Like
      post.likes.push({ userId: req.user.userId, username: req.user.username });
    }

    await post.save();
    res.json({ likes: post.likes, liked: alreadyLiked === -1 });
  } catch (err) {
    console.error('Like error:', err);
    res.status(500).json({ message: 'Server error toggling like.' });
  }
});

// POST /api/posts/:id/comment — add comment (auth required)
router.post('/:id/comment', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const comment = {
      userId: req.user.userId,
      username: req.user.username,
      text: text.trim(),
      createdAt: new Date()
    };

    post.comments.push(comment);
    await post.save();

    res.status(201).json({
      message: 'Comment added!',
      comment: post.comments[post.comments.length - 1],
      comments: post.comments
    });
  } catch (err) {
    console.error('Comment error:', err);
    res.status(500).json({ message: 'Server error adding comment.' });
  }
});

module.exports = router;
