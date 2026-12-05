// Abstract station map: stations are projected onto a grid from their lat/lng.
// No tiles, no dependency. To use a real map, replace this file with a Leaflet/Mapbox
// component that takes the same props; Dashboard won't need to change.
//
// props: stations, valueOf(station) -> number, format(n) -> string, selectedId, onSelect(id)
const W = 640, H = 340, PAD = 40

export default function MapView({ stations, valueOf, format, selectedId, onSelect }) {
  if (!stations.length) return <div className="state--empty">-- no stations --</div>

  const lats = stations.map((s) => s.lat), lngs = stations.map((s) => s.lng)
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)]
  const x = (lng) => PAD + ((lng - minLng) / (maxLng - minLng || 1)) * (W - PAD * 2)
  const y = (lat) => H - PAD - ((lat - minLat) / (maxLat - minLat || 1)) * (H - PAD * 2)

  const vals = stations.map(valueOf)
  const [lo, hi] = [Math.min(...vals), Math.max(...vals)]
  const tone = (v) => {
    const t = (v - lo) / (hi - lo || 1)
    return t < 0.34 ? 'var(--green)' : t < 0.67 ? 'var(--yellow)' : 'var(--red)'
  }

  const gridX = Array.from({ length: Math.floor(W / 40) - 1 }, (_, i) => (i + 1) * 40)
  const gridY = Array.from({ length: Math.floor(H / 40) }, (_, i) => (i + 1) * 40).filter((v) => v < H)

  return (
    <>
      <svg className="map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Station map">
        {gridX.map((v) => <line key={'x' + v} className="grid" x1={v} y1="0" x2={v} y2={H} />)}
        {gridY.map((v) => <line key={'y' + v} className="grid" x1="0" y1={v} x2={W} y2={v} />)}
        <rect className="frame" x="0.5" y="0.5" width={W - 1} height={H - 1} />
        {stations.map((s) => {
          const on = s.id === selectedId
          const v = valueOf(s)
          return (
            <g
              key={s.id}
              className="pin"
              transform={`translate(${x(s.lng)} ${y(s.lat)})`}
              tabIndex={0}
              role="button"
              aria-label={`${s.name} ${format(v)}`}
              onClick={() => onSelect(s.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelect(s.id)}
            >
              <title>{`${s.name}  ${format(v)}`}</title>
              {on && <circle className="ring" r="12" />}
              <circle className="dot" r={on ? 7 : 5} style={{ fill: tone(v) }} />
              {on && <text y="-18" textAnchor="middle">{`${s.name}  ${format(v)}`}</text>}
            </g>
          )
        })}
      </svg>
      <div className="legend">
        <span style={{ color: 'var(--green)' }}>● {format(lo)}</span>
        <span style={{ color: 'var(--yellow)' }}>● mid</span>
        <span style={{ color: 'var(--red)' }}>● {format(hi)}</span>
      </div>
    </>
  )
}
