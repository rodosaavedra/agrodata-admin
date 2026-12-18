import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { ApiError } from '@/api/http';
import {
  useCreatePriceRange, useLookups, useProductOptions, useProductRanges, useUpdatePriceRange,
} from '@/api/queries';
import { findOverlap, formatDate } from '@/lib/dates';
import { formatMoney } from '@/lib/format';
import Field from '@/components/ui/Field';
import { Spinner } from '@/components/Spinner';
import { useToast } from '@/components/ui/Toast';

const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

/**
 * range   = rango existente (edición)
 * initial = valores de partida para un rango nuevo (al duplicar)
 */
export default function PriceRangeForm({ range, initial, onDone, onCancel }) {
  const isEdit = Boolean(range);
  const src = range ?? initial ?? {};
  const toast = useToast();
  const lookups = useLookups();
  const products = useProductOptions();
  const create = useCreatePriceRange();
  const update = useUpdatePriceRange();

  const [form, setForm] = useState({
    product_id: src.product_id ? String(src.product_id) : '',
    department_id: src.department_id ? String(src.department_id) : '',
    valid_from: src.valid_from?.slice(0, 10) ?? '',
    valid_to: src.valid_to?.slice(0, 10) ?? '',
    sale_min: src.sale_min ?? '',
    sale_max: src.sale_max ?? '',
    purchase_min: src.purchase_min ?? '',
    purchase_max: src.purchase_max ?? '',
    is_active: src.is_active ?? true,
    notes: src.notes ?? '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const product = products.data?.find((p) => String(p.id) === form.product_id);
  const unitName = product?.standard_unit?.name;

  // Aviso de solapamiento en vivo, antes de enviar
  const productRanges = useProductRanges(form.product_id || null);
  const overlap = form.is_active && productRanges.data
    ? findOverlap(productRanges.data, {
        id: range?.id,
        departmentId: form.department_id ? Number(form.department_id) : null,
        from: form.valid_from,
        to: form.valid_to,
      })
    : null;

  const busy = create.isPending || update.isPending;

  function validate() {
    const e = {};
    if (!form.product_id) e.product_id = 'Elige el producto.';
    if (!form.valid_from) e.valid_from = 'Elige la fecha de inicio.';
    if (!form.valid_to) e.valid_to = 'Elige la fecha de fin.';
    if (form.valid_from && form.valid_to && form.valid_to < form.valid_from) {
      e.valid_to = 'La fecha de fin no puede ser anterior al inicio.';
    }
    const pairs = [['sale', 'venta'], ['purchase', 'compra']];
    let filled = 0;
    pairs.forEach(([k, label]) => {
      const min = num(form[`${k}_min`]); const max = num(form[`${k}_max`]);
      if (min === null && max === null) return;
      filled += 1;
      if (min === null) e[`${k}_min`] = `Falta el mínimo de ${label}.`;
      if (max === null) e[`${k}_max`] = `Falta el máximo de ${label}.`;
      if (min !== null && max !== null && min > max) e[`${k}_max`] = `El máximo de ${label} debe ser mayor o igual al mínimo.`;
    });
    if (filled === 0) e.sale_min = 'Define el rango de venta, el de compra, o ambos.';
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setFormError('');
    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;

    const payload = {
      product_id: Number(form.product_id),
      department_id: form.department_id ? Number(form.department_id) : null,
      valid_from: form.valid_from,
      valid_to: form.valid_to,
      sale_min: num(form.sale_min), sale_max: num(form.sale_max),
      purchase_min: num(form.purchase_min), purchase_max: num(form.purchase_max),
      is_active: form.is_active,
      notes: form.notes.trim() || null,
    };

    try {
      if (isEdit) await update.mutateAsync({ id: range.id, data: payload });
      else await create.mutateAsync(payload);
      toast.success(isEdit ? 'Rango actualizado.' : 'Rango creado.');
      onDone();
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        setErrors(Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v[0]])));
        setFormError('Revisa los campos marcados.');
      } else {
        setFormError(err instanceof ApiError ? err.message : 'No se pudo guardar. Inténtalo de nuevo.');
      }
    }
  }

  const ip = (id) => ({
    id, className: 'input',
    'aria-invalid': errors[id] ? true : undefined,
    'aria-describedby': errors[id] ? `${id}-error` : undefined,
  });
  const money = (id) => ({ ...ip(id), type: 'number', inputMode: 'decimal', min: '0', step: '0.01', value: form[id], onChange: (e) => set({ [id]: e.target.value }) });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 px-5 py-4">
      {formError && <div role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger">{formError}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="product_id" label="Producto" error={errors.product_id}
          hint={product ? `Rango base: ${formatMoney(product.min_price)} – ${formatMoney(product.max_price)} Bs por ${unitName}` : undefined}>
          <select {...ip('product_id')} value={form.product_id} disabled={isEdit || products.isLoading} onChange={(e) => set({ product_id: e.target.value })}>
            <option value="">Elige una categoria</option>
            {products.data?.map((p) => <option key={p.id} value={p.id}>{p.name}{p.is_active ? '' : ' (deshabilitado)'}</option>)}
          </select>
        </Field>
        <Field id="department_id" label="Alcance" error={errors.department_id}
          hint="Un rango de departamento tiene prioridad sobre el nacional.">
          <select {...ip('department_id')} value={form.department_id} disabled={lookups.isLoading} onChange={(e) => set({ department_id: e.target.value })}>
            <option value="">Nacional (todos los departamentos)</option>
            {lookups.data?.departments?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="valid_from" label="Vigente desde" error={errors.valid_from}>
          <input {...ip('valid_from')} type="date" value={form.valid_from} onChange={(e) => set({ valid_from: e.target.value })} />
        </Field>
        <Field id="valid_to" label="Vigente hasta (inclusive)" error={errors.valid_to}>
          <input {...ip('valid_to')} type="date" value={form.valid_to} min={form.valid_from || undefined} onChange={(e) => set({ valid_to: e.target.value })} />
        </Field>
      </div>

      {overlap && !errors.valid_from && (
        <div role="alert" className="flex items-start gap-2 rounded-md bg-wheat/20 px-3 py-2 text-sm text-[#7A5A12]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Estas fechas se cruzan con el rango #{overlap.id} ({formatDate(overlap.valid_from)} a {formatDate(overlap.valid_to)})
            de este producto y alcance. Cambia las fechas o ajusta ese rango primero.
          </span>
        </div>
      )}

      <p className="text-xs text-mute">Los precios están en Bs por {unitName ?? 'unidad estándar del producto'}. Deja vacío el rango que no aplique.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="rounded-md border border-line p-3">
          <legend className="px-1 text-sm font-medium">Venta</legend>
          <div className="grid grid-cols-2 gap-3">
            <Field id="sale_min" label="Mínimo" error={errors.sale_min}><input {...money('sale_min')} /></Field>
            <Field id="sale_max" label="Máximo" error={errors.sale_max}><input {...money('sale_max')} /></Field>
          </div>
        </fieldset>
        <fieldset className="rounded-md border border-line p-3">
          <legend className="px-1 text-sm font-medium">Compra</legend>
          <div className="grid grid-cols-2 gap-3">
            <Field id="purchase_min" label="Mínimo" error={errors.purchase_min}><input {...money('purchase_min')} /></Field>
            <Field id="purchase_max" label="Máximo" error={errors.purchase_max}><input {...money('purchase_max')} /></Field>
          </div>
        </fieldset>
      </div>

      <Field id="notes" label="Nota (opcional)" error={errors.notes}>
        <input {...ip('notes')} value={form.notes} maxLength={200} onChange={(e) => set({ notes: e.target.value })} placeholder="Ej.: Precios de la campaña de invierno" />
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-field" checked={form.is_active} onChange={(e) => set({ is_active: e.target.checked })} />
        Rango activo (si no, se ignora al validar precios)
      </label>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={busy || Boolean(overlap)}>
          {busy && <Spinner className="h-4 w-4" />}
          {isEdit ? 'Guardar cambios' : 'Crear rango'}
        </button>
      </div>
    </form>
  );
}
