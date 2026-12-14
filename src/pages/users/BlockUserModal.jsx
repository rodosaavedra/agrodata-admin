import { useState } from 'react';
import { ApiError } from '@/api/http';
import { useBlockUser } from '@/api/queries';
import Modal from '@/components/ui/Modal';
import Field from '@/components/ui/Field';
import { Spinner } from '@/components/Spinner';
import { useToast } from '@/components/ui/Toast';

function BlockForm({ user, onDone, onCancel }) {
  const toast = useToast();
  const block = useBlockUser();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    const text = reason.trim();
    if (text.length < 5) { setError('Escribe el motivo (mínimo 5 caracteres).'); return; }
    setError('');
    try {
      await block.mutateAsync({ id: user.id, reason: text });
      toast.success(`${user.name} fue bloqueado.`);
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.firstError() : 'No se pudo bloquear. Inténtalo de nuevo.');
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 px-5 py-4">
      <p className="text-sm text-mute">
        {user.name} ({user.email}) no podrá ingresar ni usar AgroData, y se cerrarán sus sesiones abiertas.
        Podrás desbloquearlo cuando quieras. El motivo queda en la auditoría.
      </p>
      <Field id="reason" label="Motivo del bloqueo" error={error} hint="Máximo 200 caracteres.">
        <textarea
          id="reason" rows={3} maxLength={200} autoFocus className="input"
          aria-invalid={error ? true : undefined} aria-describedby={error ? 'reason-error' : undefined}
          value={reason} onChange={(e) => setReason(e.target.value)}
        />
      </Field>
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={block.isPending}>Cancelar</button>
        <button type="submit" className="btn bg-danger text-white hover:bg-danger/90" disabled={block.isPending}>
          {block.isPending && <Spinner className="h-4 w-4" />}
          Bloquear usuario
        </button>
      </div>
    </form>
  );
}

/** user = usuario a bloquear; null = cerrado. El formulario se monta solo al abrir, así siempre parte vacío. */
export default function BlockUserModal({ user, onClose }) {
  return (
    <Modal open={Boolean(user)} onClose={onClose} title="Bloquear usuario" size="md">
      {user && <BlockForm user={user} onDone={onClose} onCancel={onClose} />}
    </Modal>
  );
}
