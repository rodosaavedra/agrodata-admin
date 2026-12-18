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

// Solicitudes de productos: rutas del backend prdagrodata (SolicitudProductoController)
export const productRequestsApi = {
  list: (params, signal) => http('/admin/solicitudes-productos', { params, signal }),
  users: (id, params, signal) => http(`/admin/solicitudes-productos/${id}/usuarios`, { params, signal }),
  // Supuesto: el cuerpo es { estado: 'aprobado' | 'rechazado' }. Si tu controlador pide otro campo, se ajusta aquí.
  changeStatus: (id, estado) => http(`/admin/solicitudes-productos/${id}/estado`, { method: 'PATCH', body: { estado } }),
};

// Moderación de reportes de precio (Admin\ReportModerationController)
export const reportsApi = {
  list: (params, signal) => http('/admin/reports', { params, signal }),
  // Supuesto: el cuerpo es { status: 'active' | 'rejected', status_reason }. Se ajusta aquí si el controlador pide otra cosa.
  moderate: (id, body) => http(`/admin/reports/${id}`, { method: 'PATCH', body }),
};
