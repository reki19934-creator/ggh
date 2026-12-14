import EmptyState from './EmptyState.jsx'

// Kolom nominal (harga, total, DP, pelunasan, dst.) dirapatkan ke kanan agar
// angka sejajar antarbaris. `align` pada definisi kolom tetap bisa menimpanya.
const NUMERIC_LABEL = /^(total\b|nilai\b|dp\b|pelunasan|jumlah\b|harga\b|stok\b|sisa\b|poin\b|tahun\b)/i

function isNumericColumn(column) {
  if (column.align === 'left') return false
  return column.align === 'right' || NUMERIC_LABEL.test(column.label)
}

// Tabel dashboard memakai satu struktur: caption tersembunyi, header melekat,
// dan label data yang dipakai saat tabel berubah menjadi kartu di layar sempit.
// Kolom: { key, label, render?(row), rowHeader?, align? }.
export default function DataTable({
  label,
  columns,
  rows,
  total,
  emptyTitle = 'Belum ada data.',
  emptyDescription,
  emptyAction,
  showIndex = true,
}) {
  if (rows.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    )
  }

  return (
    <>
      {typeof total === 'number' && (
        <p className="table-meta">
          Menampilkan <strong>{rows.length}</strong> dari <strong>{total}</strong>{' '}
          {label.toLowerCase()}
        </p>
      )}
      <div className="table-wrap">
        <table className="table">
          <caption className="visually-hidden">{label}</caption>
          <thead>
            <tr>
              {showIndex && (
                <th scope="col" className="col-no">
                  No
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={isNumericColumn(column) ? 'is-numeric' : undefined}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id ?? index}>
                {showIndex && (
                  <td className="col-no" data-label="No">
                    {index + 1}
                  </td>
                )}
                {columns.map((column) => {
                  const content = column.render
                    ? column.render(row)
                    : (row[column.key] ?? '—')
                  const numericClass = isNumericColumn(column) ? 'is-numeric' : undefined
                  const actionClass = column.key === 'action' ? 'col-action' : undefined
                  const cellClass = [numericClass, actionClass].filter(Boolean).join(' ') || undefined
                  return column.rowHeader ? (
                    <th
                      key={column.key}
                      scope="row"
                      data-label={column.label}
                      className={cellClass}
                    >
                      {content}
                    </th>
                  ) : (
                    <td key={column.key} data-label={column.label} className={cellClass}>
                      {content}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
