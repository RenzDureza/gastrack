// Page registry. The navbar and routes are generated from this list.
// To add a page: create it in src/pages, then add one entry here.
import Dashboard from '../pages/Dashboard.jsx'
import History from '../pages/History.jsx'

export const PAGES = [
  { id: 'dashboard', path: '/',        label: 'Dashboard', component: Dashboard },
  { id: 'history',   path: '/history', label: 'History',   component: History },
]
