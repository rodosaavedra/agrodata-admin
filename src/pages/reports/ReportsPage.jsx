import { useState } from 'react';
import { Check, Eye, X } from 'lucide-react';
import { useLookups, useModerateReport, useProductOptions, useReports } from '@/api/queries';
import { extractMeta, extractRows } from '@/lib/apiData';
import { formatDateTime } from '@/lib/dates';
import { formatMoney } from '@/lib/format';
import PageHeader from '@/components/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge from '@/components/ui/Badge';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { normalizeReport } from './normalize';
import ReportDetailModal from './ReportDetailModal';
import RejectReportModal from './RejectReportModal';

const STATUS = {
  review: { tone: 'warn', label: 'En revisión' },
  active: { tone: 'success', label: 'Activo' },
  rejected: { tone: 'danger', label: 'Rechazado' },
};
const TYPE = { compra: 'Compra', venta: 'Venta' };
const dash = <span className="text-mute">—</span>;

export default function ReportsPage() {
  const toast = useToast();
  const [status, setStatus] = useState('review'); // review | active | rejected | all
  const [productId, setProductId] = useState('');
  const [priceType, setPriceType] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [toApprove, setToApprove] = useState(null);
  const [toReject, setToReject] = useState(null);

  const products = useProductOptions();
  const lookups = useLookups();
  const moderate = useModerateReport();
  const { data, isLoading, isFetching, error } = useReports({
    status: status === 'all' ? '' : status, product_id: productId, price_type: priceType, department_id: departmentId, page, per_page: 20,
  });

  const list = data ? extractRows(data) : undefined;
  const unexpected = Boolean(data) && list === null;
  // Si el servidor ignora el filtro de estado, se aplica también aquí
  const rows = (list ?? (data ? [] : undefined))
    ?.map(normalizeReport)
    .filter((r) => status === 'all' || !r.status || r.status === status);
  const meta = extractMeta(data);
  const unrecognized = rows?.length > 0 && rows.every((r) => !r.product && !r.price);

  const reset = (setter) => (e) => { setter(e.target.value); setPage(1); };

  async function approve() {
    try {
      await moderate.mutateAsync({ id: toApprove.id, action: 'approve' });
      toast.success('Reporte aprobado: ya cuenta para los índices.');
    } catch (err) {
      toast.error(err.firstError ? err.firstError() : err.message || 'No se pudo aprobar.');
    } finally {
      setToApprove(null);
    }
  }

  const columns = [
    {
      key: 'product', header: 'Producto', className: 'min-w-36',
      cell: (r) => (
        <div>
          <p className="font-medium">{r.product ?? dash}</p>
          <p className="text-xs text-mute">{TYPE[r.priceType] ?? r.priceType}{r.unit ? ` · por ${r.unit}` : ''}</p>
        </div>
      ),
    },
    {
      key: 'price', header: 'Precio ingresado', className: 'whitespace-nowrap',
      cell: (r) => (
        <div>
          <p className="font-medium">{r.price != null ? `Bs ${formatMoney(r.price)}` : dash}</p>
          {r.priceNormalized != null && <p className="text-xs text-mute">Normalizado: Bs {formatMoney(r.priceNormalized)}</p>}
        </div>
      ),
    },
    { key: 'reason', header: 'Motivo', className: 'min-w-48', cell: (r) => (r.reason ? <span className="text-sm">{r.reason}</span> : dash) },
    {
      key: 'user', header: 'Usuario', className: 'min-w-48',
      cell: (r) => (
        <div>
          <p className="font-medium">{r.userName ?? dash}</p>
          {r.userEmail && <p className="text-xs text-mute">{r.userEmail}</p>}
          {r.userWhatsapp && <p className="text-xs text-mute">{r.userWhatsapp}</p>}
        </div>
      ),
    },
    {
      key: 'where', header: 'Ubicación',
      cell: (r) => (
        <div className="text-sm">
          <p>{r.department ?? dash}</p>
          {r.municipality && <p className="text-xs text-mute">{r.municipality}</p>}
        </div>
      ),
    },
    { key: 'date', header: 'Fecha', cell: (r) => (r.createdAt ? <span className="whitespace-nowrap text-mute">{formatDateTime(r.createdAt)}</span> : dash) },
    {
      key: 'status', header: 'Estado',
      cell: (r) => { const s = STATUS[r.status] ?? { tone: 'muted', label: r.status ?? '—' }; return <Badge tone={s.tone}>{s.label}</Badge>; },
    },
    {
      key: 'actions', header: <span className="sr-only">Acciones</span>, className: 'text-right',
      cell: (r) => (
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="btn btn-ghost px-3 py-1.5" onClick={() => setDetail(r)}>
            <Eye className="h-4 w-4" aria-hidden="true" /> Ver
          </button>
          {r.status === 'review' && (
            <>
              <button type="button" className="btn btn-primary px-3 py-1.5" onClick={() => setToApprove(r)}>
                <Check className="h-4 w-4" aria-hidden="true" /> Aprobar
              </button>
              <button type="button" className="btn btn-ghost px-3 py-1.5 text-danger" onClick={() => setToReject(r)}>
                <X className="h-4 w-4" aria-hidden="true" /> Rechazar
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const filtered = Boolean(productId || priceType || departmentId || status !== 'review');

  return (
    <>
      <PageHeader
        title="Reportes en revisión"
        description="Precios que los usuarios ingresaron y que quedaron en revisión por salirse del rango vigente. Aprueba los que son correctos o recházalos con un motivo."
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <select className="input w-auto" aria-label="Filtrar por estado" value={status} onChange={reset(setStatus)}>
          <option value="review">En revisión</option>
          <option value="active">Activos</option>
          <option value="rejected">Rechazados</option>
          <option value="all">Todos</option>
        </select>
        <select className="input w-auto" aria-label="Filtrar por producto" value={productId} onChange={reset(setProductId)}>
          <option value="">Todos los productos</option>
          {products.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="input w-auto" aria-label="Filtrar por tipo" value={priceType} onChange={reset(setPriceType)}>
          <option value="">Compra y venta</option>
          <option value="venta">Venta</option>
          <option value="compra">Compra</option>
        </select>
        <select className="input w-auto" aria-label="Filtrar por departamento" value={departmentId} onChange={reset(setDepartmentId)}>
          <option value="">Todos los departamentos</option>
          {lookups.data?.departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      <DataTable
        columns={columns} rows={rows} loading={isLoading} fetching={isFetching} error={error?.message}
        empty={unexpected
          ? 'No se reconoció el formato de la respuesta del servidor.'
          : filtered ? 'No hay reportes con ese filtro.' : 'No hay reportes en revisión. Todo está al día.'}
        footer={meta ? <Pagination meta={meta} onPage={setPage} noun="reportes" /> : null}
      />

      {(unexpected || unrecognized) && (
        <details className="mt-4 rounded-md border border-line bg-white p-3 text-xs">
          <summary className="cursor-pointer font-medium">Datos recibidos del servidor (para diagnóstico)</summary>
          <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap">{JSON.stringify(data, null, 2).slice(0, 3000)}</pre>
        </details>
      )}

      <ReportDetailModal report={detail} onClose={() => setDetail(null)} />
      <RejectReportModal report={toReject} onClose={() => setToReject(null)} />

      <ConfirmDialog
        open={Boolean(toApprove)}
        title="Aprobar reporte"
        message={toApprove ? `El precio de ${toApprove.product ?? 'este producto'} (Bs ${formatMoney(toApprove.price)}) pasará a estado activo y contará para los índices de precios.` : ''}
        confirmLabel="Aprobar"
        busy={moderate.isPending}
        onConfirm={approve}
        onCancel={() => setToApprove(null)}
      />
    </>
  );
}
