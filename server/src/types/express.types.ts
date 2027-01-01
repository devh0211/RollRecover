import 'express';

declare global {
  namespace Express {
    interface Request {
      ctx: { orgId: string; user: any } | null;
      authError?: string;
    }
  }
}