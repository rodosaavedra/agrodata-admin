import { useState } from 'react';
import { ApiError } from '@/api/http';
import { useModerateReport } from '@/api/queries';
import Modal from '@/components/ui/Modal';
import Field from '@/components/ui/Field';
import { Spinner } from '@/components/Spinner';
import { useToast } from '@/components/ui/Toast';

function RejectForm({ report, onDone, onCancel }) {
  const toast = useToast();
  const moderate = useModerateReport();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    const text = reason.trim();
    if (text.length < 5) { setError('Escribe el motivo (mínimo 5 caracteres).'); return; }
    setError('');
    try {
      await moderate.mutateAsync({ id: report.id, action: 'reject', reason: text });
      toast.success('Reporte rechazado.');
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.firstError() : 'No se pudo rechazar. Inténtalo de nuevo.');
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 px-5 py-4">
      <p className="text-sm text-mute">
        El reporte de {report.product} ({report.priceType}) de {report.userName ?? 'este usuario'} dejará de contar para los índices de precios.
      </p>
      <Field id="reject-reason" label="Motivo del rechazo" error={error} hint="Máximo 150 caracteres.">
        <textarea
          id="reject-reason" rows={3} maxLength={150} autoFocus className="input"
          aria-invalid={error ? true : undefined} aria-describedby={error ? 'reject-reason-error' : undefined}
          value={reason} onChange={(e) => setReason(e.target.value)}
        />
      </Field>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={moderate.isPending}>Cancelar</button>
        <button type="submit" className="btn bg-danger text-white hover:bg-danger/90" disabled={moderate.isPending}>
          {moderate.isPending && <Spinner className="h-4 w-4" />}
          Rechazar reporte
        </button>
      </div>
    </form>
  );
}

export default function RejectReportModal({ report, onClose }) {
  return (
    <Modal open={Boolean(report)} onClose={onClose} title="Rechazar reporte" size="md">
      {report && <RejectForm report={report} onDone={onClose} onCancel={onClose} />}
    </Modal>
  );
}
