interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
  hideOnMobile?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: keyof T & string;
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
}

export function Table<T extends { id?: string }>({
  columns, data, keyField, onRowClick, emptyMessage = 'No data found',
}: TableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500">{emptyMessage}</div>
    );
  }

  const visibleColumns = columns.filter((col) => !col.hideOnMobile);

  return (
    <>
      {/* Mobile card list */}
      <div className="space-y-3 sm:hidden">
        {data.map((item) => (
          <div
            key={String(item[keyField as keyof T])}
            onClick={() => onRowClick?.(item)}
            className={`rounded-lg border border-gray-200 p-3 ${onRowClick ? 'cursor-pointer active:bg-gray-50' : ''}`}
          >
            {visibleColumns.map((col) => (
              <div key={col.key} className="flex items-start justify-between gap-3 border-b border-gray-50 py-2 last:border-0">
                <span className="shrink-0 text-xs font-medium text-gray-500">{col.header}</span>
                <span className="min-w-0 text-right text-sm">
                  {col.render ? col.render(item) : String((item as Record<string, unknown>)[col.key] ?? '')}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {columns.map((col) => (
                <th key={col.key} className={`whitespace-nowrap px-3 py-3 text-left font-medium text-gray-600 lg:px-4 ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr
                key={String(item[keyField as keyof T])}
                onClick={() => onRowClick?.(item)}
                className={`border-b border-gray-100 hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`whitespace-nowrap px-3 py-3 lg:px-4 ${col.className || ''}`}>
                    {col.render ? col.render(item) : String((item as Record<string, unknown>)[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
