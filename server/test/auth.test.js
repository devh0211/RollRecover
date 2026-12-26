require('dotenv').config();

process.env.MONGO_URI =
  process.env.MONGO_URI_TEST;
process.env.JWT_SECRET = process.env.JWT_SECRET;

const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

const { connectDB, disconnectDB } = require('../src/db/db');
const userModel = require('../src/models/users.model');
const organisationModel = require('../src/models/organisations.model');
const vesselModel = require('../src/models/vessels.model');
const shipmentModel = require('../src/models/shipments.model');
const requestModel = require('../src/models/requests.model');
const stateModel = require('../src/models/state.model');
const {
  registerUser,
  loginUser,
  refreshSession,
} = require('../src/services/auth.service');

const prefix = 'test-' + Date.now() + '-';
const email = prefix + 'user@example.com';

before(async () => {
  await connectDB();
});

beforeEach(async () => {
  await userModel.deleteMany({ email: { $regex: '^' + prefix } });
  await organisationModel.deleteMany({ orgID: { $regex: '^org-' } });
  await vesselModel.deleteMany({ orgId: { $regex: '^org-' } });
  await shipmentModel.deleteMany({ orgId: { $regex: '^org-' } });
  await requestModel.deleteMany({ orgId: { $regex: '^org-' } });
  await stateModel.deleteMany({ key: { $regex: '^org-' } });
});

after(async () => {
  await disconnectDB();
});

test('register hashes the password', async () => {
  const out = await registerUser({ email, password: 'secret123', name: 'Test' });

  assert.equal(out.user.email, email);
  assert.equal(out.user.role, 'admin');

  const saved = await userModel.findOne({ email }).select('+passwordHash');

  assert.notEqual(saved.passwordHash, 'secret123');
  assert.ok(saved.passwordHash.startsWith('$2'));
});

test('duplicate email is rejected', async () => {
  await registerUser({ email, password: 'secret123', name: 'Test' });

  await assert.rejects(
    () => registerUser({ email, password: 'secret123', name: 'Test' }),
    (error) => error.status === 409
  );
});

test('short password is rejected', async () => {
  await assert.rejects(
    () => registerUser({ email, password: '123' }),
    (error) => error.status === 400
  );
});

test('login works and wrong password is rejected', async () => {
  await registerUser({ email, password: 'secret123', name: 'Test' });
  const session = await loginUser({ email, password: 'secret123' });

  assert.ok(session.token);
  assert.ok(session.refreshToken);

  await assert.rejects(
    () => loginUser({ email, password: 'wrongpass' }),
    (error) => error.status === 401
  );
});

test('refresh rotates the token and rejects reuse', async () => {
  await registerUser({ email, password: 'secret123', name: 'Test' });

  const session = await loginUser({ email, password: 'secret123' });
  const next = await refreshSession({ refreshToken: session.refreshToken });

  assert.notEqual(next.refreshToken, session.refreshToken);

  await assert.rejects(
    () => refreshSession({ refreshToken: session.refreshToken }),
    (error) => error.status === 401
  );
});