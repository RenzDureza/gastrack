import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { PAGES } from "../config/pages.jsx";
import { APP_NAME } from "../config/app.js";
import { useAppState } from "../context/AppState.jsx";
import Logo from "./Logo.jsx";

export default function Shell() {
  const { city, cities, setCity, loading, error } = useAppState();

  if (loading) {
    return <p>Loading cities...</p>;
  }

  if (error) {
    return <p>Couldn't load cities: {error.message}</p>;
  }

  if (!city) {
    return <p>No cities available</p>;
  }

  return (
    <div className="app">
      <header className="nav">
        <div className="nav__in">
          <NavLink to="/" className="brand" aria-label={`${APP_NAME} home`}>
            <Logo /> <span>{APP_NAME}</span>
          </NavLink>

          <nav className="nav__links" aria-label="Pages">
            {PAGES.map((p) => (
              <NavLink
                key={p.id}
                to={p.path}
                end
                className={({ isActive }) =>
                  `nav__link${isActive ? " is-active" : ""}`
                }
              >
                {p.label}
              </NavLink>
            ))}
          </nav>

          <label className="city">
            <span className="sr">City</span>
            <select value={city.id} onChange={(e) => setCity(e.target.value)}>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <main className="main">
        <Routes>
          {PAGES.map((p) => (
            <Route key={p.id} path={p.path} element={<p.component />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="foot">
        <span>{APP_NAME}</span>
        <span>Prices are per liter and may be out of date.</span>
      </footer>
    </div>
  );
}
