// Utilidades para leer respuestas del backend sin depender de un formato exacto.
export const first = (...vals) => vals.find((v) => v !== undefined && v !== null && v !== '');
export const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

/** La lista puede venir como arreglo, como { data: [...] } o dentro de otra propiedad. */
export function extractRows(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.data)) return data.data.data;
  if (data && typeof data === 'object') return Object.values(data).find(Array.isArray) ?? null;
  return null;
}

/** Metadatos de paginación de Laravel (current_page, last_page, total), si existen. */
export function extractMeta(data) {
  if (data?.last_page) return data;
  if (data?.data?.last_page) return data.data;
  if (data?.meta?.last_page) return data.meta;
  return null;
}

/** Solo dígitos; un número boliviano de 8 dígitos recibe el prefijo 591. */
export function waNumber(raw) {
  let d = String(raw).replace(/\D/g, '');
  if (d.length === 8) d = `591${d}`;
  return d;
}
