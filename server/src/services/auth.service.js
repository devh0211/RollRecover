const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userModel = require('../models/users.model');
const organisationModel = require('../models/organisations.model');
const HttpError = require('../utils/httpError.util');

const ACCESS_MINUTES = 15;

function secret() {
  return process.env.JWT_SECRET || 'rollrecover-dev-secret-change-in-production';
}

function publicUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name || '',
    orgId: user.orgID,
    role: user.role,
  };
}

function signToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      orgId: user.orgID,
      role: user.role,
      typ: 'access',
    },
    secret(),
    { expiresIn: `${ACCESS_MINUTES}m` }
  );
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

async function loginUser({ email, password } = {}) {
  const cleanEmail = String(email || '').trim().toLowerCase();

  const user = await userModel.findOne({ email: cleanEmail }).select('+passwordHash');

  const ok = user
    ? await bcrypt.compare(String(password || ''), user.passwordHash)
    : false;

  if (!ok) {
    throw new HttpError(401, 'Email or password is incorrect.', 'invalid_credentials');
  }

  return {
    token: signToken(user),
    expiresIn: ACCESS_MINUTES * 60,
    user: publicUser(user),
  };
}

module.exports = {
  registerUser,
  loginUser,
  signToken,
  publicUser,
};