// A card with a heading. Handles loading / error states so pages don't have to.
export default function Panel({ title, meta, loading, error, children, bar }) {
  return (
    <section className="card">
      <div className="card__head">
        <h2>{title}</h2>
        {meta && <span>{meta}</span>}
      </div>
      {bar && <div className="card__bar">{bar}</div>}
      {error ? (
        <div className="state state--err">Couldn’t load data: {error.message || String(error)}</div>
      ) : loading ? (
        <div className="state">Loading…</div>
      ) : (
        children
      )}
    </section>
  )
}
