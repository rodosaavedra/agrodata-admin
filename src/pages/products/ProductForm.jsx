import { useState } from 'react';
import { ApiError } from '@/api/http';
import { useCreateProduct, useLookups, useUpdateProduct } from '@/api/queries';
import { slugify } from '@/lib/format';
import Field from '@/components/ui/Field';
import { Spinner } from '@/components/Spinner';
import { useToast } from '@/components/ui/Toast';

/** Crear (product = null) o editar un producto. Los errores 422 del backend se muestran en su campo. */
export default function ProductForm({ product, initialName = '', onDone, onCancel }) {
  const isEdit = Boolean(product);
  const toast = useToast();
  const lookups = useLookups();
  const create = useCreateProduct();
  const update = useUpdateProduct();

  const [form, setForm] = useState({
    name: product?.name ?? initialName,
    slug: product?.slug ?? (initialName ? slugify(initialName) : ''),
    icon: product?.icon ?? '',
    standard_unit_id: product?.standard_unit_id ? String(product.standard_unit_id) : '',
    min_price: product?.min_price ?? '',
    max_price: product?.max_price ?? '',
    sort_order: product?.sort_order ?? 0,
    // Un producto creado desde una solicitud nace deshabilitado, para cargar antes sus rangos de precio
    is_active: product?.is_active ?? !initialName,
    unit_ids: product?.units?.map((u) => u.id) ?? [],
  });
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const busy = create.isPending || update.isPending;
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const standardId = form.standard_unit_id ? Number(form.standard_unit_id) : null;

  function onName(name) {
    set({ name, ...(slugTouched ? {} : { slug: slugify(name) }) });
  }

  function onStandardUnit(value) {
    const id = Number(value);
    set({ standard_unit_id: value, unit_ids: form.unit_ids.includes(id) ? form.unit_ids : [...form.unit_ids, id] });
  }

  function toggleUnit(id) {
    if (id === standardId) return; // la unidad estándar siempre está permitida
    set({ unit_ids: form.unit_ids.includes(id) ? form.unit_ids.filter((x) => x !== id) : [...form.unit_ids, id] });
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Escribe el nombre.';
    if (!form.slug.trim()) e.slug = 'Escribe el identificador.';
    if (!form.standard_unit_id) e.standard_unit_id = 'Elige la unidad estándar.';
    if (form.min_price === '' || Number(form.min_price) < 0) e.min_price = 'Escribe un precio mínimo válido.';
    if (form.max_price === '' || Number(form.max_price) < 0) e.max_price = 'Escribe un precio máximo válido.';
    if (!e.min_price && !e.max_price && Number(form.max_price) < Number(form.min_price)) {
      e.max_price = 'El máximo debe ser mayor o igual al mínimo.';
    }
    return e;
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    setFormError('');
    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      icon: form.icon.trim() || null,
      standard_unit_id: standardId,
      min_price: Number(form.min_price),
      max_price: Number(form.max_price),
      sort_order: Number(form.sort_order) || 0,
      is_active: form.is_active,
      unit_ids: Array.from(new Set([...form.unit_ids, standardId])),
    };

    try {
      if (isEdit) await update.mutateAsync({ id: product.id, data: payload });
      else await create.mutateAsync(payload);
      toast.success(isEdit ? 'Producto actualizado.' : 'Producto creado.');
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

  const inputProps = (id) => ({
    id, className: 'input',
    'aria-invalid': errors[id] ? true : undefined,
    'aria-describedby': errors[id] ? `${id}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 px-5 py-4">
      {formError && <div role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger">{formError}</div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Nombre" error={errors.name}>
          <input {...inputProps('name')} value={form.name} onChange={(e) => onName(e.target.value)} maxLength={50} autoFocus />
        </Field>
        <Field id="slug" label="Identificador" error={errors.slug} hint="Se usa en las direcciones. Solo letras, números y guiones.">
          <input
            {...inputProps('slug')} value={form.slug} maxLength={30}
            onChange={(e) => { setSlugTouched(true); set({ slug: e.target.value }); }}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="standard_unit_id" label="Unidad estándar" error={errors.standard_unit_id}
          hint="Los precios del rango base y de los rangos por fechas se expresan en esta unidad.">
          <select {...inputProps('standard_unit_id')} value={form.standard_unit_id} onChange={(e) => onStandardUnit(e.target.value)} disabled={lookups.isLoading}>
            <option value="">Elige una unidad</option>
            {lookups.data?.units?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <Field id="icon" label="Ícono (opcional)" error={errors.icon}>
          <input {...inputProps('icon')} value={form.icon} onChange={(e) => set({ icon: e.target.value })} maxLength={30} />
        </Field>
      </div>

      <fieldset className="rounded-md border border-line p-3">
        <legend className="px-1 text-sm font-medium">Rango base de precios (Bs por unidad estándar)</legend>
        <p className="mb-3 text-xs text-mute">Se aplica cuando no hay un rango por fechas vigente para el producto.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="min_price" label="Mínimo" error={errors.min_price}>
            <input {...inputProps('min_price')} type="number" inputMode="decimal" min="0" step="0.01" value={form.min_price} onChange={(e) => set({ min_price: e.target.value })} />
          </Field>
          <Field id="max_price" label="Máximo" error={errors.max_price}>
            <input {...inputProps('max_price')} type="number" inputMode="decimal" min="0" step="0.01" value={form.max_price} onChange={(e) => set({ max_price: e.target.value })} />
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Unidades en que los usuarios pueden reportar</legend>
        {lookups.isLoading && <Spinner className="h-4 w-4 text-mute" />}
        {lookups.isError && <p className="text-sm text-danger">No se pudieron cargar las unidades.</p>}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
          {lookups.data?.units?.map((u) => {
            const isStandard = u.id === standardId;
            return (
              <label key={u.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox" className="h-4 w-4 accent-field"
                  checked={form.unit_ids.includes(u.id) || isStandard}
                  disabled={isStandard}
                  onChange={() => toggleUnit(u.id)}
                />
                {u.name}{isStandard && <span className="text-xs text-mute">(estándar)</span>}
              </label>
            );
          })}
        </div>
        {errors.unit_ids && <p className="mt-1 text-xs text-danger">{errors.unit_ids}</p>}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="sort_order" label="Orden en las listas" error={errors.sort_order} hint="Los números menores aparecen primero.">
          <input {...inputProps('sort_order')} type="number" min="0" step="1" value={form.sort_order} onChange={(e) => set({ sort_order: e.target.value })} />
        </Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-field" checked={form.is_active} onChange={(e) => set({ is_active: e.target.checked })} />
          Visible en AgroData
        </label>
      </div>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy && <Spinner className="h-4 w-4" />}
          {isEdit ? 'Guardar cambios' : 'Crear categoria'}
        </button>
      </div>
    </form>
  );
}
