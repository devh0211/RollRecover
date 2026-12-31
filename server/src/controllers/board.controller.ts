import type { Request, Response } from 'express';
import { fetchBoard } from '../services/board.service.js';

export async function getBoard(req: Request, res: Response) {
  const board = await fetchBoard(req.ctx?.orgId || 'demo');
  return res.status(200).json(board);
}