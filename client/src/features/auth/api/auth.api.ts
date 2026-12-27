import type { Me, Session, User } from '../../../types/api';
import { clearSession, getRefreshToken } from '../../../lib/storage';
import { request } from '../../../lib/http';

export const login = (email: string, password: string) =>
  request<Session>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
    { skipRefresh: true }
  );

export const register = (body: { email: string; password: string; name: string }) =>
  request<{ user: User }>(
    '/api/auth/register',
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
    { skipRefresh: true }
  );

export const getMe = () => request<Me>('/api/auth/me');

export async function logout() {
  const refreshToken = getRefreshToken();

  try {
    await request(
      '/api/auth/logout',
      {
        method: 'POST',
        body: JSON.stringify({ refreshToken: refreshToken || undefined }),
      },
      { skipRefresh: true }
    );
  } catch {
    /* local sign-out still happens */
  }

  clearSession();
}
