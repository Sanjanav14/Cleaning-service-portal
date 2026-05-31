const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('✅ MongoDB connected');

  const User = require('./models/User');

  await User.deleteOne({ email: 'admin@cleannest.in' });
  console.log('🗑 Old admin deleted');

  const hashed = await bcrypt.hash('admin123', 10);
  await User.create({
    name: 'Admin',
    email: 'admin@cleannest.in',
    password: hashed,
    role: 'admin',
  });

  console.log('✅ Admin reset done!');
  console.log('   Email: admin@cleannest.in');
  console.log('   Password: admin123');
  process.exit(0);
}).catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});