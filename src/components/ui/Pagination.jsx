import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Para la respuesta de paginate() de Laravel: { current_page, last_page, total }. */
export default function Pagination({ meta, onPage, noun = 'registros' }) {
  if (!meta || meta.total === 0) return null;
  const { current_page: page, last_page: last, total } = meta;

  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm">
      <p className="text-mute">{total} {noun}</p>
      <div className="flex items-center gap-2">
        <span className="text-mute">Página {page} de {last}</span>
        <button type="button" className="btn btn-ghost px-2 py-1" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Página anterior">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button type="button" className="btn btn-ghost px-2 py-1" disabled={page >= last} onClick={() => onPage(page + 1)} aria-label="Página siguiente">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
