import { redisCall } from './redis.js';

const mem = new Map<string, { exp: number; val: string }>();

function memGet(key: string): string | null {
  const hit = mem.get(key);
  if (!hit) return null;
  if (hit.exp < Date.now()) {
    mem.delete(key);
    return null;
  }
  return hit.val;
}

function memSet(key: string, val: string, ttlSec: number): void {
  if (mem.size > 5000) {
    const now = Date.now();
    for (const [k, v] of mem) if (v.exp < now) mem.delete(k);
  }
  mem.set(key, { val, exp: Date.now() + ttlSec * 1000 });
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const raw = await redisCall(
    (r) => r.get(key),
    () => memGet(key)
  );
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSec: number): Promise<void> {
  const raw = JSON.stringify(value);
  await redisCall(
    (r) => r.set(key, raw, 'EX', ttlSec),
    () => {
      memSet(key, raw, ttlSec);
      return 'OK';
    }
  );
}

export async function cacheDel(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  for (const key of keys) mem.delete(key);
  await redisCall(
    (r) => r.del(...keys),
    () => 0
  );
}

export async function cacheGetOrSet<T>(
  key: string,
  ttlSec: number,
  producer: () => Promise<T>
): Promise<T> {
  const hit = await cacheGet<T>(key);
  if (hit !== null) return hit;
  const value = await producer();
  await cacheSet(key, value, ttlSec);
  return value;
}

export const boardCacheKey = (orgId: string) => `rr:board:${orgId}`;
export const insightsCacheKey = (orgId: string) => `rr:insights:${orgId}`;

export async function invalidateOrg(orgId: string): Promise<void> {
  await cacheDel(boardCacheKey(orgId), insightsCacheKey(orgId));
}
