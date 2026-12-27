// App-wide settings. Vite reads VITE_API_URL from client/.env when it is set.
// Leave it empty to use the dev proxy in vite.config.ts (or the same origin).
export const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
