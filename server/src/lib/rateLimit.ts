import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { env } from '../config/env.js';
import { redisCall } from './redis.js';

const mem = new Map<string, { count: number; resetAt: number }>();

function memIncr(key: string, windowSec: number): number {
  const now = Date.now();
  const hit = mem.get(key);
  if (!hit || hit.resetAt < now) {
    mem.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    return 1;
  }
  hit.count += 1;
  return hit.count;
}

export function rateLimit(bucket: string, limit: number, windowSec: number): RequestHandler {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (env.RATE_LIMIT_DISABLED) return next();

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `rr:rl:${bucket}:${ip}`;
    const count = await redisCall(
      async (r) => {
        const n = await r.incr(key);
        if (n === 1) await r.expire(key, windowSec);
        return n;
      },
      () => memIncr(key, windowSec)
    );

    if (count > limit) {
      res.setHeader('Retry-After', String(windowSec));
      res.status(429).json({ error: 'Too many requests. Try again later.', code: 'rate_limited' });
      return;
    }
    next();
  };
}