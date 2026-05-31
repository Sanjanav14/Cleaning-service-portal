const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const hash = await bcrypt.hash('admin123', 12);
  await mongoose.connection.collection('users').updateOne(
    { email: 'admin@cleannest.in' },
    { $set: { password: hash } }
  );
  console.log('Fixed! Now login with admin123');
  process.exit(0);
});