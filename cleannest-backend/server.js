const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

app.use(helmet());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' },
}));


app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:3000',
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  credentials: true,
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api/auth', require('./routes/auth'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/admin', require('./routes/admin'));


app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'CleanNest API is running! 🏠',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Something went wrong.',
  });
});

// ─────────────────────────────────────
// Connect to MongoDB + Start Server
// ─────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB connected:', process.env.MONGO_URI);

    // Auto-create admin account if it doesn't exist
    const User = require('./models/User');
    const adminExists = await User.findOne({ email: 'admin@cleannest.in' });
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: 'admin@cleannest.in',
        password: 'admin123',
        role: 'admin',
      });
      console.log('✅ Admin account created → admin@cleannest.in / admin123');
    }

    app.listen(PORT, () => {
      console.log('');
      console.log('🚀 CleanNest Backend running!');
      console.log(`   Local:  http://localhost:${PORT}`);
      console.log(`   Health: http://localhost:${PORT}/api/health`);
      console.log('');
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Make sure MongoDB is running: mongod');
    process.exit(1);
  });