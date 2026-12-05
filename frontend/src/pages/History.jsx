import { useMemo, useState } from 'react'
import Panel from '../components/Panel.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Segmented from '../components/Segmented.jsx'
import DataTable from '../components/DataTable.jsx'
import LineChart from '../components/LineChart.jsx'
import { FUELS, CURRENCY, UNIT, fmtPrice } from '../config/app.js'
import { getHistory } from '../api/client.js'
import { useAppState } from '../context/AppState.jsx'
import { useAsync } from '../hooks/useAsync.js'

const RANGES = [
  { id: 30, label: '30d' },
  { id: 90, label: '90d' },
  { id: 365, label: '1y' },
]

const signed = (v) => (v > 0 ? '+' : '') + v.toFixed(2)

export default function History() {
  const { city } = useAppState()
  const [fuelId, setFuelId] = useState(FUELS[0].id)
  const [days, setDays] = useState(90)
  const { data, loading, error } = useAsync(() => getHistory(city.id, days), [city.id, days])

  const series = useMemo(
    () => FUELS.map((f) => ({
      id: f.id, label: f.short, color: f.color,
      points: (data?.[f.id] ?? []).map((p) => ({ x: p.date, y: p.price })),
    })),
    [data]
  )

  // Newest first, with change vs. the previous entry.
  const rows = useMemo(() => {
    const list = data?.[fuelId] ?? []
    return list.map((p, i) => {
      const prev = list[i - 1]
      return { id: p.date, date: p.date, price: p.price, change: prev ? p.price - prev.price : null, pct: prev ? ((p.price - prev.price) / prev.price) * 100 : null }
    }).reverse()
  }, [data, fuelId])

  const dir = (r) => (r.change == null ? 'is-dim' : r.change > 0 ? 'is-up' : r.change < 0 ? 'is-down' : 'is-flat')

  const columns = [
    { key: 'date', label: 'Date', sortValue: (r) => r.date },
    { key: 'price', label: `Price (${CURRENCY}${UNIT})`, align: 'right', sortValue: (r) => r.price, render: (r) => fmtPrice(r.price) },
    { key: 'change', label: 'Change', align: 'right', sortValue: (r) => r.change ?? 0, render: (r) => (r.change == null ? '--' : signed(r.change)), className: dir },
    { key: 'pct', label: '%', align: 'right', render: (r) => (r.pct == null ? '--' : signed(r.pct) + '%'), className: dir },
  ]

  const bar = (
    <>
      <Segmented label="Fuel type" options={FUELS.map((f) => ({ id: f.id, label: f.label, color: f.color }))} value={fuelId} onChange={setFuelId} />
      <Segmented label="Date range" options={RANGES} value={days} onChange={setDays} />
    </>
  )

  return (
    <div className="stack">
      <PageHeader
        title={`Fuel price history in ${city.name}.`}
        sub="See how prices have moved over time, one fuel type at a time."
      />

      <Panel title="Price trend" meta={`${CURRENCY}${UNIT}`} loading={loading} error={error} bar={bar}>
        <LineChart series={series} highlight={fuelId} />
      </Panel>

      <Panel title={`${FUELS.find((f) => f.id === fuelId).label} history`} meta={`${rows.length} entries`} loading={loading} error={error}>
        <DataTable columns={columns} rows={rows} initialSort={{ key: 'date', dir: -1 }} />
      </Panel>
    </div>
  )
}
