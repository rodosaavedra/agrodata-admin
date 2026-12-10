import { useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import { useProducts, useToggleProduct } from '@/api/queries';
import { useDebounce } from '@/lib/useDebounce';
import { formatMoney } from '@/lib/format';
import PageHeader from '@/components/PageHeader';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';
import Switch from '@/components/ui/Switch';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import ProductForm from './ProductForm';

export default function ProductsPage() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(''); // '' = todos | '1' habilitados | '0' deshabilitados
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(undefined); // undefined = cerrado | null = nuevo | objeto = editar
  const [toDisable, setToDisable] = useState(null);

  const debouncedSearch = useDebounce(search);
  const { data, isLoading, isFetching, error } = useProducts({
    search: debouncedSearch, is_active: status, page, per_page: 15,
  });
  const toggle = useToggleProduct();

  async function runToggle(product) {
    try {
      const updated = await toggle.mutateAsync(product.id);
      toast.success(updated.is_active ? `«${product.name}» habilitado.` : `«${product.name}» deshabilitado.`);
    } catch (err) {
      toast.error(err.message || 'No se pudo cambiar el estado.');
    } finally {
      setToDisable(null);
    }
  }

  // Habilitar es inmediato; deshabilitar pide confirmación porque el producto deja de verse en agrodata-web.
  const onSwitch = (product) => (product.is_active ? setToDisable(product) : runToggle(product));

  const columns = [
    {
      key: 'name', header: 'Producto',
      cell: (p) => (
        <div className={p.is_active ? '' : 'text-mute'}>
          <p className="font-medium">{p.name}</p>
          <p className="text-xs text-mute">{p.slug}</p>
        </div>
      ),
    },
    { key: 'unit', header: 'Unidad estándar', cell: (p) => p.standard_unit?.name ?? '—' },
    {
      key: 'range', header: 'Rango base (Bs)',
      cell: (p) => <span className="whitespace-nowrap">{formatMoney(p.min_price)} – {formatMoney(p.max_price)}</span>,
    },
    {
      key: 'units', header: 'Unidades permitidas', className: 'min-w-40',
      cell: (p) => <span className="text-mute">{p.units?.map((u) => u.name).join(', ') || '—'}</span>,
    },
    {
      key: 'state', header: 'Estado',
      cell: (p) => (
        <div className="flex items-center gap-3">
          <Switch
            checked={p.is_active}
            label={`${p.is_active ? 'Deshabilitar' : 'Habilitar'} ${p.name}`}
            busy={toggle.isPending && toggle.variables === p.id}
            onChange={() => onSwitch(p)}
          />
          <Badge tone={p.is_active ? 'success' : 'muted'}>{p.is_active ? 'Habilitado' : 'Deshabilitado'}</Badge>
        </div>
      ),
    },
    {
      key: 'actions', header: <span className="sr-only">Acciones</span>, className: 'text-right',
      cell: (p) => (
        <button type="button" className="btn btn-ghost px-3 py-1.5" onClick={() => setEditing(p)}>
          <Pencil className="h-4 w-4" aria-hidden="true" /> Editar
        </button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Productos"
        description="Los productos habilitados son los que aparecen en AgroData. Los deshabilitados se ocultan, pero sus reportes se conservan."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setEditing(null)}>
            <Plus className="h-4 w-4" aria-hidden="true" /> Nuevo producto
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
          <input
            type="search" className="input pl-9" placeholder="Buscar producto"
            aria-label="Buscar producto" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input w-auto" aria-label="Filtrar por estado" value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="">Todos</option>
          <option value="1">Habilitados</option>
          <option value="0">Deshabilitados</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={data?.data}
        loading={isLoading}
        fetching={isFetching}
        error={error?.message}
        empty={debouncedSearch || status ? 'No hay productos con ese filtro.' : 'Todavía no hay productos. Crea el primero con «Nuevo producto».'}
        footer={<Pagination meta={data} onPage={setPage} noun="productos" />}
      />

      <Modal
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        title={editing ? `Editar ${editing.name}` : 'Nuevo producto'}
        size="lg"
      >
        <ProductForm product={editing} onDone={() => setEditing(undefined)} onCancel={() => setEditing(undefined)} />
      </Modal>

      <ConfirmDialog
        open={Boolean(toDisable)}
        title={`Deshabilitar ${toDisable?.name ?? ''}`}
        message="El producto dejará de aparecer en AgroData y nadie podrá reportar precios para él. Los reportes anteriores se conservan y puedes volver a habilitarlo cuando quieras."
        confirmLabel="Deshabilitar"
        busy={toggle.isPending}
        onConfirm={() => runToggle(toDisable)}
        onCancel={() => setToDisable(null)}
      />
    </>
  );
}
