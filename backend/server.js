const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (err) {
  console.warn('DNS override failed:', err);
}

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'SocialApp API is running!' });
});

// MongoDB connection
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/socialapp';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected');
    // Seed sample data on first run
    await seedIfEmpty();
  })
  .catch(err => console.error('MongoDB error:', err));

async function seedIfEmpty() {
  const Post = require('./models/Post');
  const User = require('./models/User');
  const bcrypt = require('bcryptjs');

  const count = await Post.countDocuments();
  if (count > 0) return;

  console.log('Seeding sample data...');

  const hashedPw = await bcrypt.hash('password123', 10);

  const user1 = await User.create({ username: 'taskplanet', email: 'demo@taskplanet.com', password: hashedPw });
  const user2 = await User.create({ username: 'nitin3w', email: 'nitin@taskplanet.com', password: hashedPw });

  await Post.create([
    {
      author: { _id: user1._id, username: 'taskplanet' },
      text: '🎉 Welcome to SocialApp! Create posts, like, and comment with your community. Earn points every day!',
      likes: [],
      comments: [{ userId: user2._id, username: 'nitin3w', text: 'Awesome platform! Loving it 🔥', createdAt: new Date() }]
    },
    {
      author: { _id: user2._id, username: 'nitin3w' },
      text: '🚀 Create Post and Earn Points!\n💰 Reward: 100 Points for each valid post.\n📈 Daily Earning Potential: Up to 1000 Points.\n🏆 Weekly Potential: Up to 10,000 Points.',
      likes: [{ userId: user1._id, username: 'taskplanet' }],
      comments: []
    },
    {
      author: { _id: user1._id, username: 'taskplanet' },
      text: '✨ Refer your friends and earn up to 100 points daily from active referrals! The more you share, the more you earn. 💫',
      likes: [],
      comments: []
    }
  ]);

  console.log('Sample data seeded!');
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
