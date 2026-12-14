import { useState } from 'react';
import { Ban, Search, ShieldCheck } from 'lucide-react';
import { useUnblockUser, useUsers } from '@/api/queries';
import { useAuth } from '@/lib/AuthContext';
import { useDebounce } from '@/lib/useDebounce';
import { formatDate } from '@/lib/dates';
import PageHeader from '@/components/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import BlockUserModal from './BlockUserModal';

const ROLES = { admin: 'Administrador', moderator: 'Moderador', user: 'Usuario' };
const STATUS = { active: { tone: 'success', label: 'Activo' }, blocked: { tone: 'danger', label: 'Bloqueado' } };
const VERIFICATION = { none: 'Sin verificar', pending: 'Pendiente', verified: 'Verificado', rejected: 'Rechazado' };
const capitalize = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : '—');

export default function UsersPage() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [verification, setVerification] = useState('');
  const [page, setPage] = useState(1);
  const [toBlock, setToBlock] = useState(null);
  const [toUnblock, setToUnblock] = useState(null);

  const debouncedSearch = useDebounce(search);
  const { data, isLoading, isFetching, error } = useUsers({
    search: debouncedSearch, role, status, verification_status: verification, page, per_page: 20,
  });
  const unblock = useUnblockUser();

  const reset = (setter) => (e) => { setter(e.target.value); setPage(1); };

  async function confirmUnblock() {
    try {
      await unblock.mutateAsync(toUnblock.id);
      toast.success(`${toUnblock.name} fue desbloqueado.`);
    } catch (err) {
      toast.error(err.message || 'No se pudo desbloquear.');
    } finally {
      setToUnblock(null);
    }
  }

  const columns = [
    {
      key: 'user', header: 'Usuario', className: 'min-w-52',
      cell: (u) => (
        <div>
          <p className="font-medium">{u.name}</p>
          <p className="text-xs text-mute">{u.email}</p>
          {u.whatsapp && <p className="text-xs text-mute">{u.whatsapp}</p>}
        </div>
      ),
    },
    { key: 'role', header: 'Rol', cell: (u) => (u.role === 'user' ? <span className="text-mute">{ROLES.user}</span> : <Badge tone="warn">{ROLES[u.role] ?? u.role}</Badge>) },
    {
      key: 'profile', header: 'Perfil',
      cell: (u) => (
        <div className="text-sm">
          <p>{capitalize(u.participant_type)}</p>
          <p className="text-xs text-mute">{u.department?.name ?? 'Sin departamento'}</p>
        </div>
      ),
    },
    { key: 'verification', header: 'Verificación', cell: (u) => <span className="text-mute">{VERIFICATION[u.verification_status] ?? u.verification_status}</span> },
    { key: 'reports', header: 'Reportes', className: 'text-right', cell: (u) => u.total_reports ?? 0 },
    { key: 'created', header: 'Registro', cell: (u) => <span className="whitespace-nowrap">{formatDate(u.created_at)}</span> },
    { key: 'login', header: 'Último ingreso', cell: (u) => <span className="whitespace-nowrap text-mute">{formatDate(u.last_login_at)}</span> },
    {
      key: 'status', header: 'Estado', className: 'min-w-36',
      cell: (u) => {
        const s = STATUS[u.status] ?? { tone: 'muted', label: u.status };
        return (
          <div>
            <Badge tone={s.tone}>{s.label}</Badge>
            {u.status === 'blocked' && u.blocked_reason && (
              <p className="mt-1 max-w-48 text-xs text-mute" title={u.blocked_reason}>{u.blocked_reason}</p>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions', header: <span className="sr-only">Acciones</span>, className: 'text-right',
      cell: (u) => {
        if (u.status === 'blocked') {
          return (
            <button type="button" className="btn btn-ghost px-3 py-1.5" onClick={() => setToUnblock(u)}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Desbloquear
            </button>
          );
        }
        const protectedUser = u.id === me.id || u.role === 'admin';
        return (
          <button
            type="button" className="btn btn-ghost px-3 py-1.5 text-danger" disabled={protectedUser}
            title={u.id === me.id ? 'No puedes bloquearte a ti mismo' : u.role === 'admin' ? 'No se puede bloquear a un administrador' : undefined}
            onClick={() => setToBlock(u)}
          >
            <Ban className="h-4 w-4" aria-hidden="true" /> Bloquear
          </button>
        );
      },
    },
  ];

  const filtered = Boolean(debouncedSearch || role || status || verification);

  return (
    <>
      <PageHeader title="Usuarios" description="Busca usuarios y bloquea o desbloquea su acceso. Un usuario bloqueado pierde sus sesiones y no puede volver a ingresar hasta que lo desbloquees." />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
          <input
            type="search" className="input pl-9" placeholder="Nombre, correo, WhatsApp o empresa"
            aria-label="Buscar usuario" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="input w-auto" aria-label="Filtrar por rol" value={role} onChange={reset(setRole)}>
          <option value="">Todos los roles</option>
          {Object.entries(ROLES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select className="input w-auto" aria-label="Filtrar por estado" value={status} onChange={reset(setStatus)}>
          <option value="">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="blocked">Bloqueados</option>
        </select>
        <select className="input w-auto" aria-label="Filtrar por verificación" value={verification} onChange={reset(setVerification)}>
          <option value="">Toda verificación</option>
          {Object.entries(VERIFICATION).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={data?.data}
        loading={isLoading}
        fetching={isFetching}
        error={error?.message}
        rowClassName={(u) => (u.status === 'blocked' ? 'bg-danger-tint/40' : '')}
        empty={filtered ? 'No hay usuarios con ese filtro.' : 'Todavía no hay usuarios.'}
        footer={<Pagination meta={data} onPage={setPage} noun="usuarios" />}
      />

      <BlockUserModal user={toBlock} onClose={() => setToBlock(null)} />

      <ConfirmDialog
        open={Boolean(toUnblock)}
        title="Desbloquear usuario"
        message={toUnblock ? `${toUnblock.name} podrá volver a ingresar y usar AgroData. Sus sesiones anteriores no se restauran: tendrá que iniciar sesión de nuevo.` : ''}
        confirmLabel="Desbloquear"
        busy={unblock.isPending}
        onConfirm={confirmUnblock}
        onCancel={() => setToUnblock(null)}
      />
    </>
  );
}
