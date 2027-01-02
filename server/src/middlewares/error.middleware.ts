import type { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/httpError.util.js';
import { logger } from '../lib/logger.js';

export function notFoundMiddleware(req: Request, res: Response) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}`, code: 'not_found' });
}

export function errorMiddleware(error: any, req: Request, res: Response, _next: NextFunction) {
  if (res.headersSent) return;

  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON body', code: 'invalid_json' });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message, code: error.code });
    return;
  }

  if (error?.code === '23505') {
    res.status(409).json({ error: 'This record already exists.', code: 'conflict' });
    return;
  }

  logger.error({ err: error, requestId: req.requestId, path: req.path }, 'unhandled error');
  res.status(500).json({ error: 'Internal server error', code: 'server_error' });
}