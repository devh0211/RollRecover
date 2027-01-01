import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/client.js';
import { users, organisations } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { HttpError } from '../utils/httpError.util.js';
import { seedDemo } from '../db/seed.js';

const ACCESS_MINUTES = 15;
const REFRESH_DAYS = 30;

function secret(): string {
  return process.env.JWT_SECRET || 'rollrecover-dev-secret-change-in-production';
}

function publicUser(user: any) {
  return {
    id: String(user.id),
    email: user.email,
    name: user.name || '',
    orgId: user.orgId,
    role: user.role,
  };
}

function signToken(user: any): string {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
      orgId: user.orgId,
      role: user.role,
      typ: 'access',
    },
    secret(),
    { expiresIn: `${ACCESS_MINUTES}m` }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, secret());
  } catch {
    return null;
  }
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

async function issueRefresh(userId: string): Promise<string> {
  const raw = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + REFRESH_DAYS * 86_400_000);

  const [user] = await db.select().from(users).where(eq(users.id, userId));
  const tokens = Array.isArray(user?.refreshTokens) ? user.refreshTokens : [];
  tokens.push({ tokenHash: sha256(raw), expiresAt, createdAt: now });
  const sliced = tokens.slice(-5);

  await db.update(users).set({ refreshTokens: sliced as any }).where(eq(users.id, userId));

  return raw;
}

async function sessionFor(user: any) {
  const token = signToken(user);
  const refreshToken = await issueRefresh(user.id);

  return {
    token,
    refreshToken,
    expiresIn: ACCESS_MINUTES * 60,
    user: publicUser(user),
  };
}

export async function registerUser({ email, password, name = '' }: any = {}) {
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254) {
    throw new HttpError(400, 'Enter a valid email address.', 'invalid_email');
  }

  if (!password || String(password).length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters.', 'weak_password');
  }

  const existing = await db.select().from(users).where(eq(users.email, cleanEmail));
  if (existing.length) {
    throw new HttpError(409, 'An account with this email already exists.', 'email_taken');
  }

  const orgId = 'org-' + crypto.randomBytes(6).toString('hex');

  await db.insert(organisations).values({
    id: orgId,
    orgId,
    name: cleanEmail.split('@')[0] + "'s organisation",
    settings: {},
  });

  const passwordHash = await bcrypt.hash(String(password), 10);

  const id = crypto.randomUUID();
  const [user] = await db
    .insert(users)
    .values({
      id,
      orgId,
      name: String(name || cleanEmail.split('@')[0]).slice(0, 80),
      email: cleanEmail,
      passwordHash,
      role: 'admin',
      refreshTokens: [],
    })
    .returning();

  await seedDemo(orgId);

  return { user: publicUser(user) };
}

export async function loginUser({ email, password }: any = {}) {
  const cleanEmail = String(email || '').trim().toLowerCase();

  const rows = await db.select().from(users).where(eq(users.email, cleanEmail));
  const user = rows[0];

  const ok = user ? await bcrypt.compare(String(password || ''), user.passwordHash) : false;

  if (!ok) {
    throw new HttpError(401, 'Email or password is incorrect.', 'invalid_credentials');
  }

  return sessionFor(user);
}

export async function refreshSession({ refreshToken }: any = {}) {
  const hash = sha256(refreshToken || '');
  const allUsers = await db.select().from(users);
  const user = allUsers.find((u: any) =>
    Array.isArray(u.refreshTokens) && u.refreshTokens.some((t: any) => t.tokenHash === hash)
  );

  if (!user) {
    throw new HttpError(401, 'Session expired. Please sign in again.', 'invalid_refresh');
  }

  const now = new Date();
  const entry = (user.refreshTokens || []).find(
    (t: any) => t.tokenHash === hash && new Date(t.expiresAt) > now
  );

  if (!entry) {
    await db.update(users).set({ refreshTokens: [] }).where(eq(users.id, user.id));
    throw new HttpError(401, 'Session expired. Please sign in again.', 'invalid_refresh');
  }

  const raw = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(now.getTime() + REFRESH_DAYS * 86_400_000);

  const newTokens = (user.refreshTokens || []).filter((t: any) => t.tokenHash !== hash);
  newTokens.push({ tokenHash: sha256(raw), expiresAt, createdAt: now });

  await db.update(users).set({ refreshTokens: newTokens as any }).where(eq(users.id, user.id));

  return {
    token: signToken(user),
    refreshToken: raw,
    expiresIn: ACCESS_MINUTES * 60,
    user: publicUser(user),
  };
}

export async function logoutUser({ refreshToken }: any = {}) {
  if (refreshToken) {
    const tokenHash = sha256(refreshToken);
    const allUsers = await db.select().from(users);
    const user = allUsers.find((u: any) =>
      Array.isArray(u.refreshTokens) && u.refreshTokens.some((t: any) => t.tokenHash === tokenHash)
    );
    if (user) {
      const newTokens = (user.refreshTokens || []).filter((t: any) => t.tokenHash !== tokenHash);
      await db.update(users).set({ refreshTokens: newTokens as any }).where(eq(users.id, user.id));
    }
  }
  return { ok: true };
}

export async function getMe(ctx: any) {
  if (!ctx || !ctx.user) {
    return { user: null, mode: 'demo', orgId: 'demo' };
  }

  const orgRows = await db.select().from(organisations).where(eq(organisations.orgId, ctx.orgId));
  const org = orgRows[0];

  return {
    user: ctx.user,
    mode: 'account',
    org: org ? { orgID: org.orgId, name: org.name, settings: org.settings } : null,
  };
}