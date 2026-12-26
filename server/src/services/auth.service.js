const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userModel = require('../models/users.model');
const organisationModel = require('../models/organisations.model');
const HttpError = require('../utils/httpError.util');
const { seedDemo } = require('../seed');

const ACCESS_MINUTES = 15;
const REFRESH_DAYS = 30;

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

function verifyToken(token) {
  try {
    return jwt.verify(token, secret());
  } catch {
    return null;
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

async function issueRefresh(userId) {
  const raw = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + REFRESH_DAYS * 86_400_000);

  await userModel.updateOne(
    { _id: userId },
    {
      $push: {
        refreshTokens: {
          $each: [{ tokenHash: sha256(raw), expiresAt, createdAt: now }],
          $slice: -5,
        },
      },
    }
  );

  return raw;
}

async function sessionFor(user) {
  const token = signToken(user);
  const refreshToken = await issueRefresh(user._id);

  return {
    token,
    refreshToken,
    expiresIn: ACCESS_MINUTES * 60,
    user: publicUser(user),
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
    name: String(name || cleanEmail.split('@')[0]).slice(0, 80),
    email: cleanEmail,
    passwordHash,
    role: 'admin',
  });

  await seedDemo(orgID);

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

  return sessionFor(user);
}

async function refreshSession({ refreshToken } = {}) {
  const hash = sha256(refreshToken || '');
  const user = await userModel.findOne({ 'refreshTokens.tokenHash': hash });

  if (!user) {
    throw new HttpError(401, 'Session expired. Please sign in again.', 'invalid_refresh');
  }

  const now = new Date();
  const entry = user.refreshTokens.find(
    token => token.tokenHash === hash && new Date(token.expiresAt) > now
  );

  if (!entry) {
    user.refreshTokens = [];
    await user.save();
    throw new HttpError(401, 'Session expired. Please sign in again.', 'invalid_refresh');
  }

  const raw = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(now.getTime() + REFRESH_DAYS * 86_400_000);

  user.refreshTokens = user.refreshTokens.filter(token => token.tokenHash !== hash);
  user.refreshTokens.push({ tokenHash: sha256(raw), expiresAt, createdAt: now });
  await user.save();

  return {
    token: signToken(user),
    refreshToken: raw,
    expiresIn: ACCESS_MINUTES * 60,
    user: publicUser(user),
  };
}

async function logoutUser({ refreshToken } = {}) {
  if (refreshToken) {
    const tokenHash = sha256(refreshToken);

    await userModel.updateOne(
      { 'refreshTokens.tokenHash': tokenHash },
      { $pull: { refreshTokens: { tokenHash } } }
    );
  }

  return { ok: true };
}

async function getMe(ctx) {
  if (!ctx || !ctx.user) {
    return { user: null, mode: 'demo', orgId: 'demo' };
  }

  const org = await organisationModel.findOne({ orgID: ctx.orgId }).lean();

  return {
    user: ctx.user,
    mode: 'account',
    org: org ? { orgID: org.orgID, name: org.name, settings: org.settings } : null,
  };
}

module.exports = {
  registerUser,
  loginUser,
  refreshSession,
  logoutUser,
  getMe,
  signToken,
  verifyToken,
  publicUser,
};