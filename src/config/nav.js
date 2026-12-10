import {
  LayoutDashboard, ClipboardCheck, AlertTriangle, BadgeCheck, ScrollText,
  Package, CalendarRange, Route as RouteIcon, Users, SlidersHorizontal,
} from 'lucide-react';
import { STAFF, ADMIN_ONLY } from './roles';

// Una sola fuente para el menú, el dashboard y las rutas.
export const NAV_GROUPS = [
  {
    title: 'Resumen',
    items: [
      { to: '/', label: 'Inicio', icon: LayoutDashboard, roles: STAFF, end: true },
    ],
  },
  {
    title: 'Moderación',
    items: [
      { to: '/reportes', label: 'Reportes en revisión', icon: ClipboardCheck, roles: STAFF,
        hint: 'Precios que quedaron en revisión por salirse del rango.' },
      { to: '/anomalias', label: 'Anomalías', icon: AlertTriangle, roles: STAFF,
        hint: 'Alertas de comportamiento sospechoso.' },
      { to: '/verificaciones', label: 'Verificación de usuarios', icon: BadgeCheck, roles: STAFF,
        hint: 'Solicitudes de verificación pendientes.' },
      { to: '/auditoria', label: 'Auditoría', icon: ScrollText, roles: STAFF,
        hint: 'Quién cambió qué y cuándo.' },
    ],
  },
  {
    title: 'Catálogo',
    items: [
      { to: '/productos', label: 'Productos', icon: Package, roles: ADMIN_ONLY,
        hint: 'Habilitar, deshabilitar y editar los productos visibles.' },
      { to: '/rangos-precio', label: 'Rangos de precio', icon: CalendarRange, roles: ADMIN_ONLY,
        hint: 'Mínimos y máximos de venta y compra por fechas.' },
      { to: '/rutas', label: 'Rutas', icon: RouteIcon, roles: ADMIN_ONLY,
        hint: 'Tramos de carretera del mapa de rutas.' },
    ],
  },
  {
    title: 'Plataforma',
    items: [
      { to: '/usuarios', label: 'Usuarios', icon: Users, roles: ADMIN_ONLY,
        hint: 'Buscar, bloquear y desbloquear usuarios.' },
      { to: '/configuracion', label: 'Configuración', icon: SlidersHorizontal, roles: ADMIN_ONLY,
        hint: 'Pesos, rangos y umbrales del sistema.' },
    ],
  },
];

export function navForRole(role) {
  return NAV_GROUPS
    .map((g) => ({ ...g, items: g.items.filter((i) => i.roles.includes(role)) }))
    .filter((g) => g.items.length > 0);
}
