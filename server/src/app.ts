import crypto from 'node:crypto';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { contextMiddleware, asyncRoute } from './middlewares/auth.middleware.js';
import { errorMiddleware, notFoundMiddleware } from './middlewares/error.middleware.js';
import { rateLimit } from './lib/rateLimit.js';
import { metricsHandler, metricsMiddleware } from './lib/metrices.js';
import { checkDb } from './db/client.js';
import { redisHealth } from './lib/redis.js';
import { logger } from './lib/logger.js';

import authRoutes from './routes/auth.route.js';
import boardRoutes from './routes/board.route.js';
import demoRoutes from './routes/demo.route.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors());
  app.use(compression());
  app.use(express.json({ limit: '200kb' }));

  app.use((req, res, next) => {
    req.requestId =
      (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id']) ||
      crypto.randomUUID();
    res.setHeader('x-request-id', req.requestId);
    const started = Date.now();
    res.on('finish', () => {
      if (req.path === '/metrics' || req.path.startsWith('/health')) return;
      logger.info(
        {
          requestId: req.requestId,
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          ms: Date.now() - started,
        },
        'request'
      );
    });
    next();
  });

  app.use(metricsMiddleware);

  app.get('/health/live', (_req, res) => {
    res.status(200).json({ ok: true, service: 'rollrecover-api', version: '6.0.0' });
  });

  app.get(
    '/health/ready',
    asyncRoute(async (_req, res) => {
      const dbOk = await checkDb();
      const redis = await redisHealth();
      if (!dbOk) {
        res.status(503).json({ ok: false, db: 'down', redis });
        return;
      }
      res.status(200).json({ ok: true, db: 'up', redis });
    })
  );

  app.get('/metrics', metricsHandler);

  app.get(
    '/api/openapi.yaml',
    asyncRoute(async (_req, res) => {
      try {
        const file = await readFile(path.resolve(process.cwd(), 'openapi.yaml'), 'utf8');
        res.type('application/yaml').send(file);
      } catch {
        res.status(404).json({ error: 'OpenAPI spec is not available.', code: 'not_found' });
      }
    })
  );

  app.use('/api', rateLimit('api', 900, 60), contextMiddleware);

  app.use('/api/auth', authRoutes);
  app.use('/api/board', boardRoutes);
  app.use('/api/demo', demoRoutes);

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
