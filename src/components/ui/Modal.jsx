import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl' };

/**
 * Diálogo accesible basado en <dialog>: el navegador se encarga del foco, Escape y el fondo.
 * El contenido solo se monta mientras está abierto, así los formularios siempre empiezan limpios.
 */
export default function Modal({ open, onClose, title, size = 'md', children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={`m-auto max-h-[90vh] w-[calc(100%-2rem)] ${SIZES[size]} overflow-y-auto rounded-lg border border-line bg-white p-0 text-ink backdrop:bg-ink/60`}
    >
      {open && (
        <div>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-lg font-semibold">{title}</h2>
            <button type="button" onClick={onClose} className="rounded-md p-1 text-mute hover:text-ink" aria-label="Cerrar">
              <X className="h-5 w-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
