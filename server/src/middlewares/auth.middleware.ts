import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { verifyAccessToken } from '../lib/jwt.js';
import { HttpError } from '../utils/httpError.util.js';

export interface Ctx {
  orgId: string;
  demo: boolean;
  user: {
    id: string;
    email: string;
    name: string;
    orgId: string;
    role: string;
  } | null;
}

declare global {
  namespace Express {
    interface Request {
      ctx: Ctx;
      requestId?: string;
    }
  }
}

export function contextMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    req.ctx = { orgId: 'demo', demo: true, user: null };
    return next();
  }

  const payload = verifyAccessToken(token);
  if (!payload) {
    return next(new HttpError(401, 'Session expired or invalid. Please sign in again.', 'session_invalid'));
  }

  req.ctx = {
    orgId: payload.orgId,
    demo: false,
    user: {
      id: payload.sub,
      email: payload.email,
      name: payload.name || '',
      orgId: payload.orgId,
      role: payload.role,
    },
  };
  return next();
}

export function requireWriteAccess(req: Request, _res: Response, next: NextFunction) {
  if (req.ctx.demo) return next();
  const role = req.ctx.user?.role;
  if (role === 'admin' || role === 'manager') return next();
  return next(new HttpError(403, 'Your role can view data but cannot change plans.', 'forbidden_role'));
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.ctx.user) {
    return next(new HttpError(401, 'Sign in to continue.', 'auth_required'));
  }
  return next();
}

export function actorLabel(req: Request): string {
  return req.ctx.user?.email || 'demo';
}

export function asyncRoute(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}
