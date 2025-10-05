const { JsonStore } = require('./jsonStore');
const bcrypt = require('bcryptjs');

const usersStore = new JsonStore('users.json');

async function createUser({ name, email, password }) {
  const existing = usersStore.findOne(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    const err = new Error('User already exists');
    err.code = 'USER_EXISTS';
    throw err;
  }
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  const user = usersStore.insert({ name, email: email.toLowerCase(), password: hash });
  // Do not expose password
  const { password: _pw, ...safe } = user;
  return safe;
}

async function findByEmail(email) {
  return usersStore.findOne(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

async function findById(id) {
  return usersStore.findById(id) || null;
}

async function verifyPassword(user, candidatePassword) {
  return bcrypt.compare(candidatePassword, user.password);
}

module.exports = {
  createUser,
  findByEmail,
  findById,
  verifyPassword,
};


