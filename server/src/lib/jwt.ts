import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AccessPayload {
  sub: string;
  email: string;
  name?: string;
  orgId: string;
  role: string;
  typ: 'access';
}

export function signAccessToken(input: Omit<AccessPayload, 'typ'>): string {
  const payload: AccessPayload = { ...input, typ: 'access' };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: `${env.ACCESS_TTL_MIN}m` });
}

export function verifyAccessToken(token: string): AccessPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded !== 'object' || decoded === null) return null;
    const payload = decoded as AccessPayload;
    if (payload.typ !== 'access' || !payload.sub || !payload.orgId) return null;
    return payload;
  } catch {
    return null;
  }
}