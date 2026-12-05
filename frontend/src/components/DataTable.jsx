import { useMemo, useState } from 'react'

/**
 * columns: [{
 *   key, label,
 *   align?: 'right',
 *   render?: (row) => node,
 *   sortValue?: (row) => string | number,   // enables click-to-sort
 *   className?: (row) => string,            // per-cell class, e.g. 'is-best'
 * }]
 */
export default function DataTable({ columns, rows, rowKey = 'id', selectedKey, onRowClick, initialSort, empty = '-- no data --' }) {
  const [sort, setSort] = useState(initialSort ?? null) // { key, dir: 1 | -1 }

  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort?.key)
    if (!col?.sortValue) return rows
    return [...rows].sort((a, b) => {
      const x = col.sortValue(a), y = col.sortValue(b)
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir
    })
  }, [rows, columns, sort])

  const toggle = (key) =>
    setSort((s) => (s?.key === key ? { key, dir: -s.dir } : { key, dir: 1 }))

  if (!rows.length) return <div className="state--empty">{empty}</div>

  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.align === 'right' ? 'r' : ''}>
                {c.sortValue ? (
                  <button type="button" onClick={() => toggle(c.key)}>
                    {c.label}{sort?.key === c.key ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}
                  </button>
                ) : c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => {
            const k = typeof rowKey === 'function' ? rowKey(row) : row[rowKey]
            return (
              <tr
                key={k}
                className={`${onRowClick ? 'is-click' : ''}${k === selectedKey ? ' is-sel' : ''}`}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((c) => (
                  <td key={c.key} className={`${c.align === 'right' ? 'r' : ''} ${c.className?.(row) ?? ''}`}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
