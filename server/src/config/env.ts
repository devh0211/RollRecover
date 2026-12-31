import 'dotenv/config';

function num(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && value !== '' && value !== undefined ? n : fallback;
}

function bool(value: string | undefined): boolean {
  return String(value || '').toLowerCase() === 'true';
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: num(process.env.PORT, 3000),
  DATABASE_URL:
    process.env.DATABASE_URL || 'postgres://rollrecover:rollrecover@127.0.0.1:5432/rollrecover',
  REDIS_URL: process.env.REDIS_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'rollrecover-dev-secret-change-in-production',
  ACCESS_TTL_MIN: num(process.env.ACCESS_TTL_MIN, 15),
  REFRESH_TTL_DAYS: num(process.env.REFRESH_TTL_DAYS, 30),
  AI_API_KEY: process.env.AI_API_KEY || '',
  AI_BASE_URL: (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
  AI_MODEL: process.env.AI_MODEL || 'gpt-4o-mini',
  AI_TIMEOUT_MS: num(process.env.AI_TIMEOUT_MS, 15000),
  AI_HISTORY_LIMIT: Math.max(0, Math.round(num(process.env.AI_HISTORY_LIMIT, 20))),
  AI_INLINE: bool(process.env.AI_INLINE),
  RATE_LIMIT_DISABLED: bool(process.env.RATE_LIMIT_DISABLED),
};

export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';