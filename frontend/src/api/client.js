//   getStations(cityId)      -> [{ id, name, brand, address, lat, lng, prices: { [fuelId]: number }, updatedAt }]
//   getHistory(cityId, days) -> { [fuelId]: [{ date: 'YYYY-MM-DD', price: number }] }  (oldest first)
import { FUELS, CITIES } from "../config/app.js";

const BRANDS = ["Petron", "Shell", "Caltex", "Phoenix", "Seaoil", "Unioil"];
const BASE = { ron91: 61.2, ron95: 64.8, ron97: 68.4, diesel: 57.9 };

const hash = (s) => {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const rng = (seed) => {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getCities() {
  const url = "/api/cities";
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Response Status: ${res.status}`);
    }

    let result = await res.json();
    console.log(result);
    return result;
  } catch (err) {
    console.error(err.message);
    throw err;
  }
}

export async function getStations(cityId) {
  await wait(350);
  const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];
  const r = rng(hash(cityId));
  return Array.from({ length: 12 }, (_, i) => {
    const brand = BRANDS[i % BRANDS.length];
    const bias = (r() - 0.5) * 3;
    return {
      id: `${cityId}-${i}`,
      name: `${brand} ${["Rizal Ave", "Edsa", "Monumento", "A. Bonifacio", "Samson Rd", "Sangandaan"][i % 6]}`,
      brand,
      address: `${100 + Math.floor(r() * 900)} ${city.name}`,
      lat: city.lat + (r() - 0.5) * 0.05,
      lng: city.lng + (r() - 0.5) * 0.06,
      prices: Object.fromEntries(
        FUELS.map((f) => [
          f.id,
          +(BASE[f.id] + bias + (r() - 0.5) * 1.5).toFixed(2),
        ]),
      ),
      updatedAt: new Date(
        Date.now() - Math.floor(r() * 72) * 3600e3,
      ).toISOString(),
    };
  });
}

export async function getHistory(cityId, days = 90) {
  await wait(350);
  const weeks = Math.max(2, Math.round(days / 7));
  const out = {};
  for (const f of FUELS) {
    const r = rng(hash(cityId + f.id));
    let p = BASE[f.id] - 2;
    out[f.id] = Array.from({ length: weeks }, (_, i) => {
      p = Math.max(40, p + (r() - 0.48) * 1.4);
      const d = new Date(Date.now() - (weeks - 1 - i) * 7 * 864e5);
      return { date: d.toISOString().slice(0, 10), price: +p.toFixed(2) };
    });
  }
  return out;
}
