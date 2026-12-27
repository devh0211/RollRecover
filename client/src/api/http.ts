import { getToken } from '../lib/storage';

export type ApiError = Error & { status?: number; code?: string };

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || 'Request failed with status ' + res.status) as ApiError;
    err.status = res.status;
    err.code = data.code;
    throw err;
  }

  return data as T;
}