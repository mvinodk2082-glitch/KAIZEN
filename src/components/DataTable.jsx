export default function DataTable({
  columns,
  rows,
  sortKey,
  sortDir,
  onSort,
  onRowClick,
  selectedIds = [],
  onToggleSelect,
  emptyMessage = "No records found.",
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {onToggleSelect && (
              <th style={{ width: 36 }} onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={rows.length > 0 && rows.every((r) => selectedIds.includes(r.id))}
                  onChange={(e) => {
                    if (e.target.checked) {
                      onToggleSelect(rows.map((r) => r.id), true);
                    } else {
                      onToggleSelect(rows.map((r) => r.id), false);
                    }
                  }}
                  aria-label="Select all"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && onSort?.(col.key)}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.label}
                {sortKey === col.key && (
                  <span style={{ marginLeft: 4 }}>{sortDir === "asc" ? "↑" : "↓"}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length + (onToggleSelect ? 1 : 0)}>
                <div className="empty-state">{emptyMessage}</div>
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr
              key={row.id}
              className={selectedIds.includes(row.id) ? "selected" : ""}
              onClick={() => onRowClick?.(row)}
            >
              {onToggleSelect && (
                <td onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(row.id)}
                    onChange={(e) => onToggleSelect([row.id], e.target.checked)}
                    aria-label={`Select ${row.id}`}
                  />
                </td>
              )}
              {columns.map((col) => (
                <td key={col.key} className={col.key === "actions" ? "actions" : undefined}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
