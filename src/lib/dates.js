// Fechas como texto "AAAA-MM-DD" (sin zona horaria) para evitar desfases de un día.
const toUTC = (iso) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return Date.UTC(y, m - 1, d); };

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const formatDate = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—');
export const addDays = (iso, n) => new Date(toUTC(iso) + n * 86_400_000).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 86_400_000);

/** current | upcoming | expired | inactive */
export function rangeStatus(range, today = todayISO()) {
  if (!range.is_active) return 'inactive';
  if (today < range.valid_from.slice(0, 10)) return 'upcoming';
  if (today > range.valid_to.slice(0, 10)) return 'expired';
  return 'current';
}

/** Primer rango activo del mismo alcance (nacional o mismo departamento) que se cruza con las fechas dadas. */
export function findOverlap(ranges, { id, departmentId, from, to }) {
  if (!from || !to || from > to) return null;
  return ranges.find((r) =>
    r.id !== id &&
    r.is_active &&
    (r.department_id ?? null) === (departmentId ?? null) &&
    r.valid_from.slice(0, 10) <= to &&
    r.valid_to.slice(0, 10) >= from
  ) ?? null;
}

/** Fecha y hora local de una marca de tiempo del servidor (UTC). */
export const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';
