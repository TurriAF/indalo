import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/caveat/700.css'
import 'maplibre-gl/dist/maplibre-gl.css'
import './styles.css'
import App from './App.jsx'
import { registerOffline } from './offline.js'

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
registerOffline()
