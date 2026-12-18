const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function seedAdmin() {
  const adminExists = await User.exists({ role: 'admin' });
  if (adminExists) return;

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD to seed the first administrator.');
  }
  if (ADMIN_PASSWORD.length < 8) throw new Error('ADMIN_PASSWORD must be at least 8 characters.');

  const email = ADMIN_EMAIL.trim().toLowerCase();
  const existingUser = await User.findOne({ email });
  if (existingUser) throw new Error('ADMIN_EMAIL belongs to an existing non-admin account.');

  await User.create({
    name: ADMIN_NAME.trim(),
    email,
    password: await bcrypt.hash(ADMIN_PASSWORD, 12),
    role: 'admin'
  });
  console.log(`Initial administrator seeded: ${email}`);
}

module.exports = seedAdmin;
