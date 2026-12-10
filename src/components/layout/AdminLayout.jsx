import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LogOut, Menu, Sprout, X } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { navForRole } from '@/config/nav';
import { ROLE_LABEL } from '@/config/roles';

function SidebarContent({ groups, onNavigate }) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Principal">
      {groups.map((group) => (
        <div key={group.title} className="mt-6 first:mt-2">
          <p className="px-3 pb-1 text-xs font-medium text-white/50">{group.title}</p>
          <ul className="space-y-0.5">
            {group.items.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md border-l-2 px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'border-wheat bg-white/10 font-medium text-white'
                        : 'border-transparent text-white/75 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2 px-6 py-5 text-white">
      <Sprout className="h-6 w-6 text-wheat" aria-hidden="true" />
      <div className="leading-tight">
        <p className="text-base font-semibold">AgroData</p>
        <p className="text-xs text-white/60">Panel administrador</p>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const groups = navForRole(user.role);

  // Cierra el menú móvil al cambiar de página
  useEffect(() => { setOpen(false); }, [location.pathname]);

  return (
    <div className="flex h-full">
      {/* Menú fijo en escritorio */}
      <aside className="hidden w-64 shrink-0 flex-col bg-ink lg:flex">
        <Brand />
        <SidebarContent groups={groups} />
      </aside>

      {/* Menú deslizable en móvil */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-72 max-w-[85%] flex-col bg-ink">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1 text-white/70 hover:text-white"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            <Brand />
            <SidebarContent groups={groups} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-md p-2 text-ink hover:bg-paper lg:hidden"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-4">
            <div className="text-right leading-tight">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-mute">{ROLE_LABEL[user.role] ?? user.role}</p>
            </div>
            <button type="button" onClick={logout} className="btn btn-ghost px-3">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
