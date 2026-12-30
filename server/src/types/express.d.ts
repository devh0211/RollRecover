import 'express';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      ctx: { orgId: string; user: any } | null;
      authError?: string;
    }
  }
}