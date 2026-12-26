import type { Me, Session, User } from '../types/api';
import { request } from './http';

export const login = (email: string, password: string) =>
  request<Session>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const register = (body: { email: string; password: string; name: string }) =>
  request<{ user: User }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  });

export const getMe = () => request<Me>('/api/auth/me');