import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { mapStyle, MAX_BOUNDS, START, MAX_ZOOM, coverZoom, artScale, detailProtocol } from './mapConfig.js'

// MapLibre 6 busca su worker junto a su propio archivo, una ruta que Vite no ve al empaquetar:
// se incluye a mano para que exista también en la versión publicada
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'

maplibregl.setWorkerUrl(workerUrl)
maplibregl.addProtocol('detalle', detailProtocol)

export default function MapView({ onReady, label }) {
  const el = useRef(null)
  const mapRef = useRef(null)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const minZoom = () => coverZoom(el.current.clientWidth, el.current.clientHeight)
    const map = new maplibregl.Map({
      container: el.current,
      style: mapStyle,
      ...START,
      zoom: Math.max(START.zoom, minZoom()),
      minZoom: minZoom(),
      maxZoom: MAX_ZOOM,
      maxBounds: MAX_BOUNDS,
      renderWorldCopies: false,
      dragRotate: false,
      pitchWithRotate: false,
      fadeDuration: reduce ? 0 : 300,
      attributionControl: { compact: true },
    })
    // Promesa que se cumple cuando el estilo está listo para añadir capas (evita perder el evento)
    map.ready = new Promise((resolve) => map.once('style.load', resolve))
    map.touchZoomRotate.disableRotation()
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right')
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left')
    // Al cambiar el tamaño de la ventana, la pantalla sigue sin salirse del dibujo
    map.on('resize', () => map.setMinZoom(minZoom()))
    // El zoom se pasa al CSS para escalar las ilustraciones y mostrar u ocultar nombres
    const setZoomVars = () => {
      const z = map.getZoom()
      el.current?.style.setProperty('--art-scale', artScale(z))
      el.current?.classList.toggle('z-lejos', z < 14.8)
      el.current?.classList.toggle('z-comarca', z < 13.4)
      el.current?.classList.toggle('z-cerca', z >= 16)
      el.current?.classList.toggle('z-provincia', z < 11.5)
    }
    map.on('zoom', setZoomVars)
    setZoomVars()
    mapRef.current = map
    window.__indaloMap = map
    onReady?.(map)
    return () => map.remove()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    mapRef.current?.getCanvas().setAttribute('aria-label', label)
  }, [label])

  return <div ref={el} className="map" />
}
