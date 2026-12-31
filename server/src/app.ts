import express from 'express';
import { contextMiddleware, blockIfAuthError } from './middlewares/auth.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

import authRoutes from './routes/auth.route.js';
import boardRoutes from './routes/board.route.js';
import demoRoutes from './routes/demo.route.js';

export function createApp() {
  const app = express();

  app.use(express.json());

  app.use(contextMiddleware);
  app.use('/api', blockIfAuthError);

  app.use('/api/auth', authRoutes);
  app.use('/api/board', boardRoutes);
  app.use('/api/demo', demoRoutes);

  app.use(errorMiddleware);

  return app;
}
