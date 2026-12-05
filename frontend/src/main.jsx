import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AppStateProvider } from './context/AppState.jsx'
import Shell from './components/Shell.jsx'
import './theme/theme.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AppStateProvider>
      <Shell />
    </AppStateProvider>
  </BrowserRouter>
)
