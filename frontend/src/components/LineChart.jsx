import { useState } from 'react'

// series: [{ id, label, color, points: [{ x: 'YYYY-MM-DD' | Date, y: number }] }]
// All series should share the same x values (the readout follows the first series).
const W = 800, M = { t: 12, r: 16, b: 26, l: 50 }
const t = (d) => +new Date(d)
const fmtDate = (ms, long) => new Date(ms).toISOString().slice(long ? 0 : 5, 10)

export default function LineChart({ series, highlight, format = (v) => v.toFixed(2), height = 300 }) {
  const [hover, setHover] = useState(null)
  const live = series.filter((s) => s.points.length)
  if (!live.length) return <div className="state--empty">-- no data --</div>

  const H = height
  const xs = live.flatMap((s) => s.points.map((p) => t(p.x)))
  const ys = live.flatMap((s) => s.points.map((p) => p.y))
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)]
  let y0 = Math.min(...ys), y1 = Math.max(...ys)
  const pad = (y1 - y0 || 1) * 0.1
  y0 -= pad; y1 += pad

  const sx = (v) => M.l + ((v - x0) / (x1 - x0 || 1)) * (W - M.l - M.r)
  const sy = (v) => H - M.b - ((v - y0) / (y1 - y0)) * (H - M.t - M.b)
  const yTicks = Array.from({ length: 5 }, (_, i) => y0 + ((y1 - y0) * i) / 4)
  const xTicks = Array.from({ length: 5 }, (_, i) => x0 + ((x1 - x0) * i) / 4)
  const longDates = x1 - x0 > 200 * 864e5

  const ref = live[0].points
  const idx = hover ?? ref.length - 1

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const target = x0 + ((px - M.l) / (W - M.l - M.r)) * (x1 - x0)
    let best = 0, bd = Infinity
    ref.forEach((p, i) => { const d = Math.abs(t(p.x) - target); if (d < bd) { bd = d; best = i } })
    setHover(best)
  }

  return (
    <>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Price history chart"
           onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        {yTicks.map((v) => (
          <g key={v}>
            <line className="gridline" x1={M.l} x2={W - M.r} y1={sy(v)} y2={sy(v)} />
            <text className="tick" x={M.l - 8} y={sy(v) + 4} textAnchor="end">{format(v)}</text>
          </g>
        ))}
        <line className="axis" x1={M.l} x2={M.l} y1={M.t} y2={H - M.b} />
        <line className="axis" x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} />
        {xTicks.map((v, i) => (
          <text key={v} className="tick" x={sx(v)} y={H - 8}
                textAnchor={i === 0 ? 'start' : i === xTicks.length - 1 ? 'end' : 'middle'}>
            {fmtDate(v, longDates)}
          </text>
        ))}
        {live.map((s) => {
          const on = !highlight || highlight === s.id
          return (
            <polyline key={s.id} className="line"
              points={s.points.map((p) => `${sx(t(p.x))},${sy(p.y)}`).join(' ')}
              style={{ stroke: s.color, strokeWidth: on ? 2 : 1.25, opacity: on ? 1 : 0.45 }} />
          )
        })}
        {hover != null && <line className="cross" x1={sx(t(ref[idx].x))} x2={sx(t(ref[idx].x))} y1={M.t} y2={H - M.b} />}
        {live.map((s) => s.points[idx] && (
          <circle key={s.id} r="3.5" cx={sx(t(s.points[idx].x))} cy={sy(s.points[idx].y)} style={{ fill: s.color }} />
        ))}
      </svg>
      <div className="readout" aria-live="polite">
        <span>{fmtDate(t(ref[idx].x), true)}</span>
        {live.map((s) => s.points[idx] && (
          <span key={s.id} style={{ color: s.color }}>{s.label} {format(s.points[idx].y)}</span>
        ))}
      </div>
    </>
  )
}
