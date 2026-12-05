import { createContext, useContext, useMemo, useState } from 'react'
import { CITIES, DEFAULT_CITY_ID } from '../config/app.js'

const Ctx = createContext(null)

// Global state shared by every page. Add new cross-page settings here.
export function AppStateProvider({ children }) {
  const [cityId, setCity] = useState(DEFAULT_CITY_ID)
  const value = useMemo(
    () => ({ city: CITIES.find((c) => c.id === cityId), cities: CITIES, setCity }),
    [cityId]
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAppState = () => useContext(Ctx)
