import { Redis } from 'ioredis';
import { env } from '../config/env.js';
import { logger } from './logger.js';

let client: Redis | null = null;
let downUntil = 0;
let warned = false;

export function hasRedisConfig(): boolean {
  return Boolean(env.REDIS_URL);
}

export function getRedis(): Redis | null {
  if (!env.REDIS_URL) return null;
  if (Date.now() < downUntil) return null;
  if (!client) {
    client = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      lazyConnect: true,
      connectTimeout: 1500,
      retryStrategy: (times) => Math.min(times * 500, 5000),
    });
    client.on('error', (error) => {
      if (!warned) {
        warned = true;
        logger.warn({ err: error.message }, 'Redis unavailable, using in-memory fallback');
      }
    });
    client.on('ready', () => {
      warned = false;
    });
  }
  return client;
}

export function createDedicatedRedis(): Redis | null {
  if (!env.REDIS_URL) return null;
  return new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableOfflineQueue: true,
    connectTimeout: 3000,
  });
}

export async function redisCall<T>(
  fn: (r: Redis) => Promise<T>,
  fallback: () => T | Promise<T>
): Promise<T> {
  const r = getRedis();
  if (!r) return fallback();
  try {
    if (r.status === 'wait') await r.connect();
    return await fn(r);
  } catch (error) {
    downUntil = Date.now() + 5000;
    if (!warned) {
      warned = true;
      logger.warn({ err: (error as Error).message }, 'Redis call failed, using in-memory fallback');
    }
    return fallback();
  }
}

export async function redisHealth(): Promise<'up' | 'down' | 'disabled'> {
  if (!env.REDIS_URL) return 'disabled';
  const r = getRedis();
  if (!r) return 'down';
  try {
    if (r.status === 'wait') await r.connect();
    const pong = await r.ping();
    return pong === 'PONG' ? 'up' : 'down';
  } catch {
    return 'down';
  }
}

export async function closeRedis(): Promise<void> {
  if (!client) return;
  try {
    await client.quit();
  } catch {
    client.disconnect();
  }
  client = null;
}