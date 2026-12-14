import { http } from './http';

export const authApi = {
  login: (credentials) => http('/admin/auth/login', { method: 'POST', body: credentials }),
  me: () => http('/me'),
  logout: () => http('/auth/logout', { method: 'POST' }),
};

/** Unidades y departamentos para los selectores de los formularios. */
export const lookupsApi = {
  get: () => http('/admin/lookups'),
};

export const productsApi = {
  list: (params, signal) => http('/admin/products', { params, signal }),
  create: (data) => http('/admin/products', { method: 'POST', body: data }),
  update: (id, data) => http(`/admin/products/${id}`, { method: 'PATCH', body: data }),
  toggle: (id) => http(`/admin/products/${id}/toggle`, { method: 'PATCH' }),
};

export const priceRangesApi = {
  list: (params, signal) => http('/admin/price-ranges', { params, signal }),
  create: (data) => http('/admin/price-ranges', { method: 'POST', body: data }),
  update: (id, data) => http(`/admin/price-ranges/${id}`, { method: 'PATCH', body: data }),
  remove: (id) => http(`/admin/price-ranges/${id}`, { method: 'DELETE' }),
};

export const usersApi = {
  list: (params, signal) => http('/admin/users', { params, signal }),
  block: (id, reason) => http(`/admin/users/${id}/block`, { method: 'PATCH', body: { reason } }),
  unblock: (id) => http(`/admin/users/${id}/unblock`, { method: 'PATCH' }),
};
