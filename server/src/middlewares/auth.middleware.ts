import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/auth.service.js';

export function contextMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    req.ctx = { orgId: 'demo', user: null };
    return next();
  }

  const payload = verifyToken(token);

  if (!payload || payload.typ !== 'access') {
    req.ctx = null;
    req.authError = 'Session expired or invalid. Please sign in again.';
    return next();
  }

  req.ctx = {
    orgId: payload.orgId,
    user: {
      id: payload.sub,
      email: payload.email,
      orgId: payload.orgId,
      role: payload.role,
    },
  };

  next();
}

export function blockIfAuthError(req: Request, res: Response, next: NextFunction) {
  if (req.authError && !req.ctx) {
    return res.status(401).json({
      error: req.authError,
      code: 'session_invalid',
    });
  }
  next();
}
