import { useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { useProductRequestUsers } from '@/api/queries';
import { formatDateTime } from '@/lib/dates';
import Modal from '@/components/ui/Modal';
import DataTable from '@/components/ui/DataTable';
import Pagination from '@/components/ui/Pagination';

// Dirección pública de la app que se incluye en los mensajes (se puede cambiar con VITE_WEB_URL en .env)
const APP_URL = import.meta.env.VITE_WEB_URL || 'https://kndigitalsystem.com/agrodata-web/';

const TEMPLATES = {
  seguimiento: {
    label: 'Seguimiento de la solicitud',
    subject: (p) => `Tu solicitud del producto «${p}» en AgroData`,
    text: (n, p) => `Hola ${n}, recibimos tu solicitud del producto «${p}» en AgroData Bolivia. Te avisaremos cuando esté disponible.`,
  },
  disponible: {
    label: 'Producto creado y disponible',
    subject: (p) => `Ya puedes usar «${p}» en AgroData`,
    text: (n, p) => `Hola ${n}, te escribimos de AgroData Bolivia. El producto «${p}» que solicitaste ya fue creado y puedes usarlo para consultar y registrar precios: ${APP_URL}`,
  },
};

const first = (...vals) => vals.find((v) => v !== undefined && v !== null && v !== '');

/** La lista puede venir como arreglo, como { data: [...] } o dentro de otra propiedad (p. ej. { usuarios: [...] }). */
function extractRows(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.data)) return data.data.data;
  if (data && typeof data === 'object') return Object.values(data).find(Array.isArray) ?? null;
  return null;
}

/** Acepta los nombres de campo más comunes, incluso si el usuario viene anidado (usuario / user). */
function normalizeRow(u, i) {
  const nested = { ...(typeof u.usuario === 'object' ? u.usuario : {}), ...(typeof u.user === 'object' ? u.user : {}) };
  const s = { ...nested, ...u };
  return {
    key: u.id ?? i,
    name: first(s.nombre, s.name, s.usuario_nombre, s.user_name, s.nombre_usuario, typeof u.usuario === 'string' ? u.usuario : undefined),
    email: first(s.email, s.correo, s.usuario_email, s.user_email, s.email_usuario),
    whatsapp: first(s.whatsapp, s.celular, s.telefono, s.usuario_whatsapp, s.user_whatsapp),
    date: first(s.fecha_solicitud, s.fecha, s.created_at),
  };
}

/** Solo dígitos; un número boliviano de 8 dígitos recibe el prefijo 591. */
function waNumber(raw) {
  let d = String(raw).replace(/\D/g, '');
  if (d.length === 8) d = `591${d}`;
  return d;
}

const dash = <span className="text-mute">—</span>;
const linkClass = 'inline-flex items-center gap-1.5 text-field underline-offset-2 hover:underline';

function Requesters({ request }) {
  const [page, setPage] = useState(1);
  const [template, setTemplate] = useState(request.estado === 'aprobado' ? 'disponible' : 'seguimiento');
  const { data, isLoading, isFetching, error } = useProductRequestUsers(request.id, page);

  const list = data ? extractRows(data) : undefined;
  const unexpected = Boolean(data) && list === null;
  const rows = list?.map(normalizeRow) ?? (data ? [] : undefined);
  const meta = data?.last_page ? data : data?.data?.last_page ? data.data : null;

  const t = TEMPLATES[template];
  const product = request.producto_nombre;
  const unrecognized = rows?.length > 0 && rows.every((r) => !r.name && !r.email && !r.whatsapp);
  const emails = [...new Set((rows ?? []).map((r) => r.email).filter(Boolean))];

  const columns = [
    { key: 'name', header: 'Usuario', cell: (r) => <span className="font-medium">{r.name ?? dash}</span> },
    {
      key: 'email', header: 'Correo',
      cell: (r) => r.email ? (
        <a
          className={linkClass}
          href={`mailto:${r.email}?subject=${encodeURIComponent(t.subject(product))}&body=${encodeURIComponent(t.text(r.name ?? '', product))}`}
          title="Enviar correo"
        >
          <Mail className="h-4 w-4" aria-hidden="true" /> {r.email}
        </a>
      ) : dash,
    },
    {
      key: 'whatsapp', header: 'WhatsApp',
      cell: (r) => r.whatsapp ? (
        <a
          className={linkClass} target="_blank" rel="noopener noreferrer" title="Enviar mensaje por WhatsApp"
          href={`https://wa.me/${waNumber(r.whatsapp)}?text=${encodeURIComponent(t.text(r.name ?? '', product))}`}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> {r.whatsapp}
        </a>
      ) : dash,
    },
    { key: 'date', header: 'Fecha', cell: (r) => (r.date ? <span className="whitespace-nowrap text-mute">{formatDateTime(r.date)}</span> : dash) },
  ];

  return (
    <div className="space-y-4 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-mute">
          {request.total_solicitudes} {request.total_solicitudes === 1 ? 'solicitud' : 'solicitudes'} de este producto.
          Al pulsar el correo o el WhatsApp se abre un mensaje ya redactado.
        </p>
        <div>
          <label htmlFor="tpl" className="label">Mensaje</label>
          <select id="tpl" className="input w-auto" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {Object.entries(TEMPLATES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>
      {template === 'disponible' && (
        <p className="text-xs text-mute">Usa «Producto creado y disponible» solo cuando ya hayas creado y habilitado el producto.</p>
      )}

      <DataTable
        columns={columns} rows={rows} rowKey="key" loading={isLoading} fetching={isFetching}
        error={error?.message}
        empty={unexpected ? 'No se reconoció el formato de la respuesta del servidor.' : 'No hay solicitantes registrados.'}
        footer={meta ? <Pagination meta={meta} onPage={setPage} noun="solicitantes" /> : null}
      />

      {emails.length > 1 && (
        <a className="btn btn-ghost" href={`mailto:?bcc=${encodeURIComponent(emails.join(','))}&subject=${encodeURIComponent(t.subject(product))}&body=${encodeURIComponent(t.text('', product).replace('Hola , ', 'Hola, '))}`}>
          <Mail className="h-4 w-4" aria-hidden="true" /> Escribir a todos por correo ({emails.length})
        </a>
      )}

      {(unexpected || unrecognized) && (
        <details className="rounded-md border border-line bg-paper p-3 text-xs">
          <summary className="cursor-pointer font-medium">Datos recibidos del servidor (para diagnóstico)</summary>
          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap">{JSON.stringify(data, null, 2).slice(0, 2000)}</pre>
        </details>
      )}
    </div>
  );
}

/** request = solicitud a detallar; null = cerrado. */
export default function RequestersModal({ request, onClose }) {
  return (
    <Modal open={Boolean(request)} onClose={onClose} title={request ? `Solicitantes de «${request.producto_nombre}»` : ''} size="lg">
      {request && <Requesters request={request} />}
    </Modal>
  );
}
