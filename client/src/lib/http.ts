import { clearSession, getRefreshToken, getToken, saveSession } from './storage';
import { API_BASE } from '../config';

export type ApiError = Error & { status?: number; code?: string };

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(API_BASE + '/api/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });

        if (!res.ok) {
          clearSession();
          return false;
        }

        const data = await res.json();
        if (!data?.token) {
          clearSession();
          return false;
        }

        saveSession({ token: data.token, refreshToken: data.refreshToken || undefined });
        return true;
      } catch {
        return false;
      } finally {
        setTimeout(() => {
          refreshInFlight = null;
        }, 0);
      }
    })();
  }

  return refreshInFlight;
}

async function rawRequest(path: string, options: RequestInit): Promise<Response> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  return fetch(API_BASE + path, { ...options, headers });
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
  opts: { skipRefresh?: boolean } = {}
): Promise<T> {
  let res = await rawRequest(path, options);

  if (res.status === 401 && !opts.skipRefresh) {
    const refreshed = await tryRefresh();

    if (refreshed) res = await rawRequest(path, options);
    else clearSession();
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || 'Request failed with status ' + res.status) as ApiError;
    err.status = res.status;
    err.code = data.code;
    throw err;
  }

  return data as T;
}
