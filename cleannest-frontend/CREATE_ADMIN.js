// ============================================================
// HOW TO CREATE ADMIN ACCOUNT
// ============================================================
// Run this ONE TIME in your browser console (F12 → Console)
// after opening the app at http://localhost:5173
// ============================================================

const users = JSON.parse(localStorage.getItem('cleannest_users') || '[]');
const exists = users.find(u => u.email === 'admin@cleannest.in');
if (!exists) {
  users.push({
    name: 'Admin',
    email: 'admin@cleannest.in',
    password: 'admin123',
    role: 'admin'
  });
  localStorage.setItem('cleannest_users', JSON.stringify(users));
  console.log('%c✅ Admin account created!', 'color: green; font-size: 16px');
  console.log('Email: admin@cleannest.in');
  console.log('Password: admin123');
  console.log('Now login with these credentials and visit /admin');
} else {
  console.log('%cAdmin already exists!', 'color: orange');
}
