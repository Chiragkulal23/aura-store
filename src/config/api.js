export const API_BASE = import.meta.env.VITE_API_URL;

/**
 * Returns the API base URL used by the frontend.
 * - In production: set `VITE_API_URL` to your deployed `/api` endpoint
 * - In local dev: set `VITE_API_URL` to your local backend `/api` endpoint
 * - If not set, it falls back to same-origin `/api` (useful with a Vite proxy).
 */
export function getApiBase() {
  return API_BASE || '/api';
}

/**
 * Returns the app origin for sockets by stripping a trailing `/api` from the API base.
 * If API base is relative (`/api`), returns empty string to use same-origin sockets.
 */
export function getSocketBase() {
  const base = getApiBase();
  if (base.startsWith('/')) return '';
  return base.replace(/\/api\/?$/, '');
}
