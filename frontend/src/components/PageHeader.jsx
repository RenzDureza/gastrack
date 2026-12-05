// Big page title + short intro. children render below (stat cards, filters, ...).
export default function PageHeader({ title, sub, children }) {
  return (
    <header className="hero">
      <h1 className="hero__title">{title}</h1>
      {sub && <p className="hero__sub">{sub}</p>}
      {children}
    </header>
  )
}
