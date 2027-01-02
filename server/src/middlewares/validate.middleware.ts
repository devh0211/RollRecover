import { z } from 'zod';
import type { RequestHandler } from 'express';

export const registerSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  name: z.string().trim().max(80).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(254),
  password: z.string().min(1, 'Password is required.').max(128),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1).max(256).optional(),
});

export const planSchema = z.object({
  optionId: z.string().min(1).max(200),
});

export const requestActionSchema = z.object({
  action: z.enum(['confirm', 'reject']),
  note: z.string().trim().max(500).optional(),
});

export const holdSchema = z.object({
  hold: z.boolean(),
  reason: z.string().trim().max(200).optional(),
});

export const askSchema = z.object({
  question: z.string().trim().min(2, 'Ask a short question.').max(500),
});

export function validateBody<T extends z.ZodTypeAny>(schema: T): RequestHandler {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      res.status(400).json({
        error: first?.message || 'Invalid request body.',
        code: 'validation_error',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
      return;
    }
    req.body = parsed.data;
    next();
  };
}
