import { Spinner } from '@/components/Spinner';

/**
 * Tabla genérica.
 * columns: [{ key, header, cell: (row) => node, className }]
 * Muestra carga, error y estado vacío; el contenido scrollea en horizontal en pantallas chicas.
 */
export default function DataTable({ columns, rows, rowKey = 'id', loading, fetching, error, empty, footer, rowClassName }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white">
      <div className={`overflow-x-auto transition-opacity ${fetching && !loading ? 'opacity-70' : ''}`}>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper text-mute">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={`px-4 py-3 font-medium ${c.className ?? ''}`}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows?.map((row) => (
              <tr key={row[rowKey]} className={rowClassName?.(row) ?? ''}>
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 align-middle ${c.className ?? ''}`}>{c.cell(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {loading && (
        <div className="flex justify-center p-8 text-mute" role="status" aria-label="Cargando"><Spinner className="h-6 w-6" /></div>
      )}
      {!loading && error && (
        <div role="alert" className="p-8 text-center text-sm text-danger">{error}</div>
      )}
      {!loading && !error && rows?.length === 0 && (
        <div className="p-8 text-center text-sm text-mute">{empty}</div>
      )}
      {footer}
    </div>
  );
}
