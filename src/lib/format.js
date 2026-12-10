const money = new Intl.NumberFormat('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatMoney = (n) => (n === null || n === undefined ? '—' : money.format(Number(n)));

/** "Maní tostado" -> "mani-tostado" (compatible con la regla alpha_dash del backend) */
export function slugify(text) {
  return text
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 30);
}
