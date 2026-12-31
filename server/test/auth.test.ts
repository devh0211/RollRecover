import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { db, closeDb } from '../src/db/client.js';
import { users, organisations, vessels, shipments, requests, state, ports } from '../src/db/schema.js';
import { eq, like } from 'drizzle-orm';
import { runMigrations } from '../src/db/migrate.js';
import * as authService from '../src/services/auth.service.js';

const prefix = 'test-' + Date.now() + '-';
const email = prefix + 'user@example.com';

before(async () => {
  await runMigrations();
});

beforeEach(async () => {
  await db.delete(users).where(like(users.email, prefix + '%'));
});

after(async () => {
  await closeDb();
});

test('register hashes the password', async () => {
  const out = await authService.registerUser({ email, password: 'secret123', name: 'Test' });
  assert.equal(out.user.email, email);
  assert.equal(out.user.role, 'admin');

  const rows = await db.select().from(users).where(eq(users.email, email));
  const saved = rows[0];
  assert.notEqual(saved.passwordHash, 'secret123');
  assert.ok(saved.passwordHash.startsWith('$2'));
});

test('duplicate email is rejected', async () => {
  await authService.registerUser({ email, password: 'secret123', name: 'Test' });
  await assert.rejects(
    () => authService.registerUser({ email, password: 'secret123', name: 'Test' }),
    (error: any) => error.status === 409
  );
});

test('short password is rejected', async () => {
  await assert.rejects(
    () => authService.registerUser({ email: 'short-' + email, password: '123' }),
    (error: any) => error.status === 400
  );
});

test('login works and wrong password is rejected', async () => {
  await authService.registerUser({ email, password: 'secret123', name: 'Test' });
  const session = await authService.loginUser({ email, password: 'secret123' });
  assert.ok(session.token);
  assert.ok(session.refreshToken);

  await assert.rejects(
    () => authService.loginUser({ email, password: 'wrongpass' }),
    (error: any) => error.status === 401
  );
});

test('refresh rotates the token and rejects reuse', async () => {
  await authService.registerUser({ email, password: 'secret123', name: 'Test' });
  const session = await authService.loginUser({ email, password: 'secret123' });
  const next = await authService.refreshSession({ refreshToken: session.refreshToken });
  assert.notEqual(next.refreshToken, session.refreshToken);

  await assert.rejects(
    () => authService.refreshSession({ refreshToken: session.refreshToken }),
    (error: any) => error.status === 401
  );
});