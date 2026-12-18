import { useState } from 'react';
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { useDeletePriceRange, useLookups, usePriceRanges, useProductOptions } from '@/api/queries';
import { addDays, daysBetween, formatDate, rangeStatus, todayISO } from '@/lib/dates';
import { formatMoney } from '@/lib/format';
import PageHeader from '@/components/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import PriceRangeForm from './PriceRangeForm';

const STATUS = {
  current: { tone: 'success', label: 'Vigente hoy' },
  upcoming: { tone: 'warn', label: 'Programado' },
  expired: { tone: 'muted', label: 'Vencido' },
  inactive: { tone: 'danger', label: 'Inactivo' },
};

const pair = (min, max) => (min === null || max === null ? <span className="text-mute">—</span> : <span className="whitespace-nowrap">{formatMoney(min)} – {formatMoney(max)}</span>);

export default function PriceRangesPage() {
  const toast = useToast();
  const [productId, setProductId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [onlyToday, setOnlyToday] = useState(false);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(undefined); // undefined = cerrado | { range } editar | { initial } nuevo o duplicado
  const [toDelete, setToDelete] = useState(null);

  const products = useProductOptions();
  const lookups = useLookups();
  const remove = useDeletePriceRange();
  const today = todayISO();

  const { data, isLoading, isFetching, error } = usePriceRanges({
    product_id: productId, department_id: departmentId, date: onlyToday ? today : '', is_active: onlyToday ? 1 : '', page, per_page: 15,
  });

  const resetPage = (fn) => (e) => { fn(e); setPage(1); };

  function duplicate(r) {
    const days = daysBetween(r.valid_from, r.valid_to);
    const from = addDays(r.valid_to, 1);
    setForm({ initial: { ...r, id: undefined, valid_from: from, valid_to: addDays(from, days) } });
  }

  async function confirmDelete() {
    try {
      await remove.mutateAsync(toDelete.id);
      toast.success('Rango eliminado.');
    } catch (err) {
      toast.error(err.message || 'No se pudo eliminar.');
    } finally {
      setToDelete(null);
    }
  }

  const columns = [
    {
      key: 'product', header: 'Categoria',
      cell: (r) => (
        <div>
          <p className="font-medium">{r.product?.name}</p>
          <p className="text-xs text-mute">Bs por {r.product?.standard_unit?.name ?? 'unidad'}</p>
        </div>
      ),
    },
    { key: 'scope', header: 'Alcance', cell: (r) => r.department?.name ?? 'Nacional' },
    {
      key: 'period', header: 'Periodo',
      cell: (r) => <span className="whitespace-nowrap">{formatDate(r.valid_from)} – {formatDate(r.valid_to)}</span>,
    },
    { key: 'sale', header: 'Venta (mín – máx)', cell: (r) => pair(r.sale_min, r.sale_max) },
    { key: 'purchase', header: 'Compra (mín – máx)', cell: (r) => pair(r.purchase_min, r.purchase_max) },
    {
      key: 'status', header: 'Estado',
      cell: (r) => { const s = STATUS[rangeStatus(r, today)]; return <Badge tone={s.tone}>{s.label}</Badge>; },
    },
    {
      key: 'actions', header: <span className="sr-only">Acciones</span>, className: 'text-right',
      cell: (r) => (
        <div className="flex justify-end gap-1">
          <button type="button" className="btn btn-ghost px-2.5 py-1.5" onClick={() => setForm({ range: r })} aria-label={`Editar rango de ${r.product?.name}`}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-ghost px-2.5 py-1.5" onClick={() => duplicate(r)} aria-label="Copiar para un nuevo periodo" title="Copiar para un nuevo periodo">
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-ghost px-2.5 py-1.5 text-danger" onClick={() => setToDelete(r)} aria-label="Eliminar rango">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  const filtered = Boolean(productId || departmentId || onlyToday);

  return (
    <>
      <PageHeader
        title="Rangos de precio"
        description="Mínimos y máximos de venta y de compra por producto y periodo. AgroData los usa para validar los precios que ingresan los usuarios; sin rango vigente se usa el rango base del producto."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setForm({ initial: {} })}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Nuevo rango
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select className="input w-auto" aria-label="Filtrar por producto" value={productId} onChange={resetPage((e) => setProductId(e.target.value))}>
          <option value="">Todas las categorias</option>
          {products.data?.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select className="input w-auto" aria-label="Filtrar por departamento" value={departmentId} onChange={resetPage((e) => setDepartmentId(e.target.value))}>
          <option value="">Todos los departamentos</option>
          {lookups.data?.departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-field" checked={onlyToday} onChange={resetPage((e) => setOnlyToday(e.target.checked))} />
          Solo vigentes hoy
        </label>
      </div>

      <DataTable
        columns={columns}
        rows={data?.data}
        loading={isLoading}
        fetching={isFetching}
        error={error?.message}
        rowClassName={(r) => (rangeStatus(r, today) === 'current' ? 'bg-field-tint/50' : '')}
        empty={filtered ? 'No hay rangos con ese filtro.' : 'Todavía no hay rangos. Crea el primero con «Nuevo rango».'}
        footer={<Pagination meta={data} onPage={setPage} noun="rangos" />}
      />

      <Modal
        open={form !== undefined}
        onClose={() => setForm(undefined)}
        title={form?.range ? 'Editar rango de precios' : 'Nuevo rango de precios'}
        size="lg"
      >
        <PriceRangeForm range={form?.range} initial={form?.initial} onDone={() => setForm(undefined)} onCancel={() => setForm(undefined)} />
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar rango"
        message={toDelete ? `Se eliminará el rango de ${toDelete.product?.name} del ${formatDate(toDelete.valid_from)} al ${formatDate(toDelete.valid_to)}. Los precios de ese periodo se validarán con el rango base del producto. Si solo quieres dejar de usarlo, edítalo y desmarca «Rango activo».` : ''}
        confirmLabel="Eliminar"
        busy={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
