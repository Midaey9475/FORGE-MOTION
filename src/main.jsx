import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Fonts (installed with npm, so they load from your own site, not from Google)
import '@fontsource/faster-one'
import '@fontsource-variable/inter'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'

import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
