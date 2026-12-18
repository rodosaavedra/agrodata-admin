import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, PackagePlus, Users, X } from 'lucide-react';
import { useChangeRequestStatus, useProductRequests } from '@/api/queries';
import { formatDateTime } from '@/lib/dates';
import PageHeader from '@/components/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import RequestersModal from './RequestersModal';

const ESTADO = {
  pendiente: { tone: 'warn', label: 'Pendiente' },
  aprobado: { tone: 'success', label: 'Aprobado' },
  rechazado: { tone: 'danger', label: 'Rechazado' },
};

export default function ProductRequestsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState(null); // { request, estado }

  const { data, isLoading, isFetching, error } = useProductRequests({ page, per_page: 20 });
  const change = useChangeRequestStatus();

  async function confirmDecision() {
    const { request, estado } = decision;
    try {
      await change.mutateAsync({ id: request.id, estado });
      toast.success(estado === 'aprobado'
        ? `«${request.producto_nombre}» aprobado. Usa «Crear categoria» para agregarlo.`
        : `«${request.producto_nombre}» rechazado.`);
    } catch (err) {
      toast.error(err.firstError ? err.firstError() : err.message || 'No se pudo cambiar el estado.');
    } finally {
      setDecision(null);
    }
  }

  const columns = [
    { key: 'name', header: 'Producto solicitado', className: 'min-w-40', cell: (r) => <span className="font-medium">{r.producto_nombre}</span> },
    {
      key: 'count', header: 'Solicitudes', className: 'text-right',
      cell: (r) => <Badge tone={r.total_solicitudes > 1 ? 'success' : 'muted'}>{r.total_solicitudes}</Badge>,
    },
    { key: 'first', header: 'Primera solicitud', cell: (r) => <span className="whitespace-nowrap">{formatDateTime(r.primera_solicitud)}</span> },
    { key: 'user', header: 'Primer solicitante', cell: (r) => r.usuario_inicial ?? <span className="text-mute">—</span> },
    {
      key: 'estado', header: 'Estado',
      cell: (r) => { const e = ESTADO[r.estado] ?? { tone: 'muted', label: r.estado }; return <Badge tone={e.tone}>{e.label}</Badge>; },
    },
    {
      key: 'actions', header: <span className="sr-only">Acciones</span>, className: 'text-right',
      cell: (r) => (
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-ghost px-3 py-1.5" onClick={() => setSelected(r)}>
            <Users className="h-4 w-4" aria-hidden="true" /> Ver solicitantes
          </button>
          {r.estado === 'pendiente' && (
            <>
              <button type="button" className="btn btn-primary px-3 py-1.5" onClick={() => setDecision({ request: r, estado: 'aprobado' })}>
                <Check className="h-4 w-4" aria-hidden="true" /> Aprobar
              </button>
              <button type="button" className="btn btn-ghost px-3 py-1.5 text-danger" onClick={() => setDecision({ request: r, estado: 'rechazado' })}>
                <X className="h-4 w-4" aria-hidden="true" /> Rechazar
              </button>
            </>
          )}
          {r.estado === 'aprobado' && (
            <button
              type="button" className="btn btn-primary px-3 py-1.5"
              onClick={() => navigate('/productos', { state: { newProductName: r.producto_nombre } })}
            >
              <PackagePlus className="h-4 w-4" aria-hidden="true" /> Crear categoria
            </button>
          )}
        </div>
      ),
    },
  ];

  const approving = decision?.estado === 'aprobado';

  return (
    <>
      <PageHeader
        title="Solicitudes de categorias"
        description="Categorias que los usuarios piden que se agreguen. Si varios piden el mismo, se suma una solicitud más. Aprueba una solicitud y luego créala en Productos."
      />

      <DataTable
        columns={columns} rows={data?.data} loading={isLoading} fetching={isFetching} error={error?.message}
        empty="Todavía nadie ha solicitado productos nuevos."
        footer={<Pagination meta={data} onPage={setPage} noun="productos solicitados" />}
      />

      <RequestersModal request={selected} onClose={() => setSelected(null)} />

      <ConfirmDialog
        open={Boolean(decision)}
        title={approving ? 'Aprobar solicitud' : 'Rechazar solicitud'}
        message={decision
          ? approving
            ? `«${decision.request.producto_nombre}» (${decision.request.total_solicitudes} ${decision.request.total_solicitudes === 1 ? 'solicitud' : 'solicitudes'}) quedará aprobado y podrás crearlo en Productos.`
            : `«${decision.request.producto_nombre}» quedará marcado como rechazado.`
          : ''}
        confirmLabel={approving ? 'Aprobar' : 'Rechazar'}
        busy={change.isPending}
        onConfirm={confirmDecision}
        onCancel={() => setDecision(null)}
      />
    </>
  );
}
