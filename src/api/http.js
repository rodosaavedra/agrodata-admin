// Cliente HTTP del admin: token Bearer, errores normalizados y manejo de sesión vencida.
const BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '');
const TOKEN_KEY = 'agrodata_admin_token';

// sessionStorage: el token se borra al cerrar la pestaña (más seguro que localStorage para un panel admin).
export const tokenStore = {
  get() { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set(token) { try { sessionStorage.setItem(TOKEN_KEY, token); } catch { /* sin storage */ } },
  clear() { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* sin storage */ } },
};

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
    this.errors = payload?.errors ?? {};
  }
  /** Mensaje del primer campo inválido (errores 422 de Laravel). */
  firstError() {
    const first = Object.values(this.errors)[0];
    return Array.isArray(first) ? first[0] : this.message;
  }
}

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

function buildUrl(path, params) {
  const url = new URL(`${BASE}${path}`, window.location.origin);
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });
  return url.toString();
}

export async function http(path, { method = 'GET', body, params, signal } = {}) {
  const token = tokenStore.get();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method, headers, signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Revisa tu conexión.', 0, null);
  }

  if (res.status === 204) return null;
  const payload = await res.json().catch(() => null);

  if (!res.ok) {
    // Sesión vencida o token inválido (no aplica al intento de login)
    if (res.status === 401 && token) onUnauthorized?.();
    throw new ApiError(payload?.message ?? `Error ${res.status}`, res.status, payload);
  }
  return payload;
}
