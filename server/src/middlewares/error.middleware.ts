import type { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/httpError.util.js';

export function errorMiddleware(error: any, req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) {
    return next(error);
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON body',
      code: 'invalid_json',
    });
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: error.message,
      code: error.code,
    });
  }

  console.error('[server]', error?.message || error);

  return res.status(500).json({
    error: 'Internal server error',
    code: 'server_error',
  });
}