const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');

const userModel = require('../models/users.model');
const organisationModel = require('../models/organisations.model');
const HttpError = require('../utils/httpError.util');

function publicUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name || '',
    orgId: user.orgID,
    role: user.role,
  };
}

async function registerUser({ email, password, name = '' } = {}) {
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254) {
    throw new HttpError(400, 'Enter a valid email address.', 'invalid_email');
  }

  if (!password || String(password).length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters.', 'weak_password');
  }

  const existing = await userModel.findOne({ email: cleanEmail });

  if (existing) {
    throw new HttpError(409, 'An account with this email already exists.', 'email_taken');
  }

  const orgID = 'org-' + crypto.randomBytes(6).toString('hex');

  await organisationModel.create({
    orgID,
    name: cleanEmail.split('@')[0] + "'s organisation",
  });

  const passwordHash = await bcrypt.hash(String(password), 10);

  const user = await userModel.create({
    orgID,
    name: String(name || '').slice(0, 80),
    email: cleanEmail,
    passwordHash,
    role: 'admin',
  });

  return { user: publicUser(user) };
}

module.exports = { registerUser, publicUser };