import { createContext, useContext, useMemo, useState } from "react";
import { getCities } from "../api/client.js";
import { useAsync } from "../hooks/useAsync.js";

const Ctx = createContext(null);

export function AppStateProvider({ children }) {
  const { data, loading, error } = useAsync(getCities, []);
  const cities = useMemo(
    () =>
      (data ?? []).map((name) => ({
        id: name,
        name: name,
      })),
    [data],
  );
  const [cityId, setCity] = useState("");

  const value = useMemo(
    () => ({
      city: cities.find((city) => city.id === cityId) ?? cities[0],
      cities,
      setCity,
      loading,
      error,
    }),
    [cities, cityId, loading, error],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAppState = () => useContext(Ctx);
