import type { Request, Response, NextFunction } from 'express';
import { collectDefaultMetrics, Counter, Histogram, Registry } from 'prom-client';
import { env } from '../config/env.js';

export const registry = new Registry();
registry.setDefaultLabels({ service: 'rollrecover-api' });

if (env.NODE_ENV !== 'test') {
  collectDefaultMetrics({ register: registry });
}

export const httpRequests = new Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status'] as const,
  registers: [registry],
});

export const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [registry],
});

export function metricsMiddleware(req: Request, res: Response, next: NextFunction) {
  const started = process.hrtime.bigint();
  res.on('finish', () => {
    const route = `${req.baseUrl || ''}${req.route?.path || req.path}` || req.path;
    const labels = {
      method: req.method,
      route,
      status: String(res.statusCode),
    };
    httpRequests.inc(labels);
    httpDuration.observe(labels, Number(process.hrtime.bigint() - started) / 1e9);
  });
  next();
}

export function metricsHandler(_req: Request, res: Response) {
  res.setHeader('Content-Type', registry.contentType);
  registry
    .metrics()
    .then((body) => res.send(body))
    .catch(() => res.status(500).send('metrics unavailable'));
}