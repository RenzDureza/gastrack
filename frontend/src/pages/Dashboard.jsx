import { useMemo, useState } from 'react'
import Panel from '../components/Panel.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Segmented from '../components/Segmented.jsx'
import DataTable from '../components/DataTable.jsx'
import MapView from '../components/MapView.jsx'
import { FUELS, CURRENCY, UNIT, fmtPrice } from '../config/app.js'
import { getStations } from '../api/client.js'
import { useAppState } from '../context/AppState.jsx'
import { useAsync } from '../hooks/useAsync.js'

export default function Dashboard() {
  const { city } = useAppState()
  const [fuelId, setFuelId] = useState(FUELS[0].id)
  const [selected, setSelected] = useState(null)
  const { data, loading, error } = useAsync(() => getStations(city.id), [city.id])
  const stations = data ?? []

  // Cheapest station per fuel. Used for the stat cards and the table highlight.
  const best = useMemo(
    () => Object.fromEntries(FUELS.map((f) => {
      const top = [...stations].sort((a, b) => a.prices[f.id] - b.prices[f.id])[0]
      return [f.id, top ? { price: top.prices[f.id], station: top.name } : null]
    })),
    [stations]
  )

  // Columns come from FUELS, so a new fuel in config shows up here automatically.
  const columns = [
    { key: 'name', label: 'Station', sortValue: (r) => r.name },
    { key: 'brand', label: 'Brand', sortValue: (r) => r.brand, className: () => 'is-dim' },
    ...FUELS.map((f) => ({
      key: f.id, label: f.label, align: 'right',
      sortValue: (r) => r.prices[f.id],
      render: (r) => fmtPrice(r.prices[f.id]),
      className: (r) => (r.prices[f.id] === best[f.id]?.price ? 'is-best' : ''),
    })),
  ]

  return (
    <div className="stack">
      <PageHeader
        title={`Cheapest fuel in ${city.name}.`}
        sub="Compare pump prices across nearby stations and see where the savings are."
      >
        <div className="stats">
          {FUELS.map((f) => (
            <div className="stat" key={f.id}>
              <div className="stat__label"><i style={{ background: f.color }} />{f.label}</div>
              <div className="stat__value">{best[f.id] ? `${CURRENCY}${fmtPrice(best[f.id].price)}` : '--'}</div>
              <div className="stat__note">{best[f.id] ? best[f.id].station : loading ? 'Loading…' : 'No data'}</div>
            </div>
          ))}
        </div>
      </PageHeader>

      <div className="split split--wide">
        <Panel title="Station map" meta={`${stations.length} stations`} loading={loading} error={error}
          bar={<Segmented label="Fuel type" options={FUELS.map((f) => ({ id: f.id, label: f.label, color: f.color }))}
            value={fuelId} onChange={setFuelId} />}>
          <MapView stations={stations} selectedId={selected} onSelect={setSelected}
            valueOf={(s) => s.prices[fuelId]} format={(v) => `${CURRENCY}${fmtPrice(v)}`} />
        </Panel>

        <Panel title="Price table" meta={`${CURRENCY}${UNIT}`} loading={loading} error={error}>
          <DataTable columns={columns} rows={stations} selectedKey={selected} onRowClick={(r) => setSelected(r.id)}
            initialSort={{ key: fuelId, dir: 1 }} />
        </Panel>
      </div>
    </div>
  )
}
