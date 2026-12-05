// App-wide settings. Add a fuel or city here and every page picks it up.
export const APP_NAME = 'gastrack'
export const CURRENCY = '₱'
export const UNIT = '/L'

// `color` is a CSS variable from theme.css. Tables, map and chart all read from this list.
export const FUELS = [
  { id: 'ron91',  label: 'Unleaded 91', short: 'ron91',  color: 'var(--green)'  },
  { id: 'ron95',  label: 'Premium 95',  short: 'ron95',  color: 'var(--cyan)'   },
  { id: 'ron97',  label: 'Premium 97',  short: 'ron97',  color: 'var(--blue)'   },
  { id: 'diesel', label: 'Diesel',      short: 'diesel', color: 'var(--yellow)' },
]

export const CITIES = [
  { id: 'caloocan', name: 'Caloocan',    lat: 14.6507, lng: 120.9676 },
  { id: 'quezon',   name: 'Quezon City', lat: 14.6760, lng: 121.0437 },
  { id: 'manila',   name: 'Manila',      lat: 14.5995, lng: 120.9842 },
  { id: 'makati',   name: 'Makati',      lat: 14.5547, lng: 121.0244 },
]

export const DEFAULT_CITY_ID = 'caloocan'

export const fmtPrice = (v) => (v == null ? '--' : v.toFixed(2))
