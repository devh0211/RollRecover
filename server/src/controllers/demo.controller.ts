import type { Request, Response } from 'express';
import { resetDemo } from '../services/board.service.js';

export async function postDemoReset(req: Request, res: Response) {
  const board = await resetDemo(req.ctx?.orgId || 'demo');
  return res.status(200).json(board);
}