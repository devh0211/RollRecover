import 'dotenv/config';

function num(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && value !== '' && value !== undefined ? n : fallback;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: num(process.env.PORT, 3000),
  DATABASE_URL: process.env.DATABASE_URL || 'postgres://rollrecover:rollrecover@127.0.0.1:5432/rollrecover',
  JWT_SECRET: process.env.JWT_SECRET || 'rollrecover-dev-secret-change-in-production',
  ACCESS_TTL_MIN: num(process.env.ACCESS_TTL_MIN, 15),
  REFRESH_TTL_DAYS: num(process.env.REFRESH_TTL_DAYS, 30),
};

export const isProduction = env.NODE_ENV === 'production';