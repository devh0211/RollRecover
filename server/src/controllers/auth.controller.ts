import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';

export async function postRegister(req: Request, res: Response) {
  const result = await authService.registerUser(req.body || {});
  return res.status(201).json(result);
}

export async function postLogin(req: Request, res: Response) {
  const result = await authService.loginUser(req.body || {});
  return res.status(200).json(result);
}

export async function postRefresh(req: Request, res: Response) {
  const result = await authService.refreshSession(req.body || {});
  return res.status(200).json(result);
}

export async function postLogout(req: Request, res: Response) {
  const result = await authService.logoutUser(req.body || {});
  return res.status(200).json(result);
}

export async function getMe(req: Request, res: Response) {
  const result = await authService.getMe(req.ctx);
  return res.status(200).json(result);
}