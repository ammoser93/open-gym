import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { MOBILE } from './lib/mobile.js'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)

// Register the PWA service worker on HTTPS or localhost (skipped in Capacitor native builds).
const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1'
if (!MOBILE && 'serviceWorker' in navigator && (location.protocol === 'https:' || isLocalhost)) {
  navigator.serviceWorker.register('sw.js').catch(() => {})
}
