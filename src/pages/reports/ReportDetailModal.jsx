import { Mail, MessageCircle } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import { formatDateTime } from '@/lib/dates';
import { waNumber } from '@/lib/apiData';
import Modal from '@/components/ui/Modal';

const link = 'inline-flex items-center gap-1.5 text-field underline-offset-2 hover:underline';

function Row({ label, children }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-2 text-sm">
      <dt className="text-mute">{label}</dt>
      <dd className="col-span-2">{children ?? <span className="text-mute">—</span>}</dd>
    </div>
  );
}

function Detail({ report: r }) {
  const msg = `Hola ${r.userName ?? ''}, te escribimos de AgroData Bolivia sobre tu reporte de precio de ${r.product}. Necesitamos confirmar el dato que ingresaste.`;
  return (
    <div className="p-5">
      <dl className="divide-y divide-line">
        <Row label="Producto">{r.product}{r.unit ? ` (por ${r.unit})` : ''}</Row>
        <Row label="Tipo">{r.priceType}</Row>
        <Row label="Precio ingresado">{r.price != null ? `Bs ${formatMoney(r.price)}` : null}</Row>
        <Row label="Precio normalizado">{r.priceNormalized != null ? `Bs ${formatMoney(r.priceNormalized)} (unidad estándar)` : null}</Row>
        <Row label="Cantidad">{r.quantity}</Row>
        <Row label="Motivo de la revisión">{r.reason}</Row>
        <Row label="Usuario">{r.userName}</Row>
        <Row label="Correo">
          {r.userEmail && (
            <a className={link} href={`mailto:${r.userEmail}?subject=${encodeURIComponent('Tu reporte de precio en AgroData')}&body=${encodeURIComponent(msg)}`}>
              <Mail className="h-4 w-4" aria-hidden="true" /> {r.userEmail}
            </a>
          )}
        </Row>
        <Row label="WhatsApp">
          {r.userWhatsapp && (
            <a className={link} target="_blank" rel="noopener noreferrer" href={`https://wa.me/${waNumber(r.userWhatsapp)}?text=${encodeURIComponent(msg)}`}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> {r.userWhatsapp}
            </a>
          )}
        </Row>
        <Row label="Participante">{r.participant}</Row>
        <Row label="Ubicación">{[r.municipality, r.department].filter(Boolean).join(', ') || null}</Row>
        <Row label="Comentario">{r.comment}</Row>
        <Row label="Validaciones">{`${r.confirm} confirman · ${r.similar} similar · ${r.disagree} en desacuerdo`}</Row>
        <Row label="Datos del reporte">
          {[r.verified ? 'Con foto de verificación' : 'Sin verificación', r.outlier ? 'Marcado como atípico' : null, r.weight != null ? `peso ${r.weight}` : null].filter(Boolean).join(' · ')}
        </Row>
        <Row label="Fecha">{r.createdAt ? formatDateTime(r.createdAt) : null}</Row>
      </dl>
    </div>
  );
}

export default function ReportDetailModal({ report, onClose }) {
  return (
    <Modal open={Boolean(report)} onClose={onClose} title="Detalle del reporte" size="lg">
      {report && <Detail report={report} />}
    </Modal>
  );
}
