// [a] [b] [c] selector. options: [{ id, label, color? }]
export default function Segmented({ options, value, onChange, label }) {
  return (
    <div className="seg-group" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`seg-btn${o.id === value ? ' is-on' : ''}`}
          style={o.color ? { '--c': o.color } : undefined}
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
