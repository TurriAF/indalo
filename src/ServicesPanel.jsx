import { useEffect, useMemo, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'

// Servicios de OpenStreetMap que se pueden encender en el mapa. Cada uno con su color y su nombre en el panel
export const SERVICE_COLORS = {
  bus: '#c2410c', salud: '#be123c', farmacia: '#15803d', deporte: '#1d4ed8', mercado: '#a16207', wifi: '#7e22ce', bici: '#0f766e', mirador: '#4d7c0f', sendero: '#78350f',
}
const ORDER = Object.keys(SERVICE_COLORS)

let dataPromise = null
const loadServices = () => (dataPromise ??= import('./data/services.json').then((m) => m.default))
let trailsPromise = null
const loadTrails = () => (trailsPromise ??= import('./data/trails.json').then((m) => m.default))

// Las líneas de los senderos pesan casi medio mega: se piden la primera vez que se encienden
function syncTrails(map, on) {
  if (map.getLayer('senderos')) { map.setLayoutProperty('senderos', 'visibility', on ? 'visible' : 'none'); return }
  if (!on) return
  loadTrails().then((lines) => {
    if (map.getLayer('senderos')) return
    map.addSource('senderos', { type: 'geojson', data: { type: 'MultiLineString', coordinates: lines } })
    map.addLayer({ id: 'senderos', type: 'line', source: 'senderos', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': SERVICE_COLORS.sendero, 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1, 13, 2, 17, 3.5], 'line-dasharray': [1.5, 1.2], 'line-opacity': 0.9 } }, 'servicios')
  })
}

const metres = ([a, b], [c, d]) => Math.hypot((a - c) * 89000, (b - d) * 111000)

// Capas del mapa (puntos y carriles bici); `active` es la lista de categorías encendidas
function syncLayers(map, data, active) {
  if (!map.getSource('servicios')) {
    map.addSource('servicios', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: data.points.map(([cat, lon, lat, name, extra], i) => ({ type: 'Feature', id: i, properties: { cat, name, extra }, geometry: { type: 'Point', coordinates: [lon, lat] } })) },
    })
    map.addSource('carriles', { type: 'geojson', data: { type: 'MultiLineString', coordinates: data.cycleways } })
    map.addLayer({ id: 'carriles', type: 'line', source: 'carriles', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': SERVICE_COLORS.bici, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.2, 17, 4], 'line-dasharray': [2, 1.2], 'line-opacity': 0.85 } })
    map.addLayer({
      id: 'servicios', type: 'circle', source: 'servicios',
      paint: {
        'circle-color': ['match', ['get', 'cat'], ...ORDER.flatMap((c) => [c, SERVICE_COLORS[c]]), '#555'],
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 3, 15, 5.5, 17, 8],
        'circle-stroke-color': '#fbf4e3',
        'circle-stroke-width': 2,
      },
    })
  }
  map.setFilter('servicios', ['in', ['get', 'cat'], ['literal', active]])
  map.setLayoutProperty('carriles', 'visibility', active.includes('bici') ? 'visible' : 'none')
  syncTrails(map, active.includes('sendero'))
}

export default function ServicesPanel({ map, lang, t, active, setActive, onClose }) {
  const [data, setData] = useState(null)
  const [center, setCenter] = useState(() => map?.getCenter().toArray())
  const heading = useRef(null)
  useEffect(() => {
    heading.current?.focus()
    loadServices().then(setData)
    // Al cerrar, el mapa vuelve a usar toda la pantalla
    return () => map?.setPadding({ top: 0, right: 0, bottom: 0, left: 0 })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!map) return
    const onMove = () => setCenter(map.getCenter().toArray())
    map.on('moveend', onMove)
    return () => map.off('moveend', onMove)
  }, [map])

  const counts = useMemo(() => {
    const c = {}
    for (const [cat] of data?.points ?? []) c[cat] = (c[cat] ?? 0) + 1
    return c
  }, [data])

  // Los más cercanos al centro del mapa, de las categorías encendidas
  const nearest = useMemo(() => {
    if (!data || !center || !active.length) return []
    return data.points
      .filter(([cat]) => active.includes(cat))
      .map((p) => ({ p, d: metres([p[1], p[2]], center) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 6)
  }, [data, center, active])

  const toggle = (cat) => setActive((list) => (list.includes(cat) ? list.filter((c) => c !== cat) : [...list, cat]))
  const goTo = ([cat, lon, lat, name, extra]) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // El punto se centra en la parte del mapa que el panel deja libre
    const padding = window.innerWidth < 720
      ? { top: 60, right: 20, bottom: window.innerHeight * 0.62, left: 20 }
      : { top: 60, right: 40, bottom: 40, left: 440 }
    const camera = { center: [lon, lat], zoom: Math.max(map.getZoom(), 16.5), padding }
    reduce ? map.jumpTo(camera) : map.flyTo({ ...camera, duration: 1200 })
    showPopup(map, { cat, name, extra, coords: [lon, lat] }, t)
  }

  return (
    <section className="panel servicios" aria-labelledby="servicios-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={t.close}>×</button>
      <h2 id="servicios-titulo" ref={heading} tabIndex={-1}>{t.servicesTitle}</h2>
      <p className="servicios-ayuda">{t.servicesHelp}</p>
      <ul className="servicios-lista">
        {ORDER.map((cat) => (
          <li key={cat}>
            <button type="button" aria-pressed={active.includes(cat)} onClick={() => toggle(cat)}>
              <span className="muestra-servicio" style={{ background: SERVICE_COLORS[cat] }} aria-hidden="true" />
              <span className="servicio-nombre">{t.services[cat]}</span>
              <span className="servicio-cuenta">{counts[cat] ?? ''}</span>
            </button>
          </li>
        ))}
      </ul>
      {active.length > 0 && (
        <>
          <h3>{t.nearCenter}</h3>
          <ul className="servicios-cerca">
            {nearest.map(({ p, d }) => (
              <li key={`${p[0]}${p[1]}${p[2]}`}>
                <button type="button" onClick={() => goTo(p)}>
                  <span className="muestra-servicio" style={{ background: SERVICE_COLORS[p[0]] }} aria-hidden="true" />
                  <span className="servicio-nombre">{title(p[0], p[3], p[4], t)}{subtitle(p[0], p[3], p[4], t) && <small>{subtitle(p[0], p[3], p[4], t)}</small>}</span>
                  <span className="servicio-cuenta">{d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES', { maximumFractionDigits: 1 })} km`}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="fuente">{t.servicesSource}</p>
    </section>
  )
}

// Título: el nombre del sitio, o lo que es («Aparcamiento de bicis», «Hospital») o su categoría
const title = (cat, name, extra, t) => name || t.serviceExtra[extra] || t.services[cat]
// Subtítulo: las líneas de autobús, o lo que es cuando el título ya es el nombre
function subtitle(cat, name, extra, t) {
  if (cat === 'bus') return extra ? `${t.busLines}: ${extra}` : ''
  if (cat === 'sendero') return extra
  return name ? (t.serviceExtra[extra] ?? t.services[cat]) : ''
}

let popup = null
export function showPopup(map, { cat, name, extra, coords }, t) {
  popup?.remove()
  const el = document.createElement('div')
  const strong = document.createElement('strong')
  strong.textContent = title(cat, name, extra, t)
  el.append(strong)
  const sub = subtitle(cat, name, extra, t)
  if (sub) {
    const small = document.createElement('span')
    small.textContent = sub
    el.append(small)
  }
  popup = new maplibregl.Popup({ offset: 10, className: 'popup-servicio', maxWidth: '240px' }).setLngLat(coords).setDOMContent(el).addTo(map)
}

// Mantiene las capas al día aunque el panel esté cerrado, y abre la ficha al pulsar un punto
export function useServiceLayers(map, active, t) {
  const tRef = useRef(t)
  tRef.current = t
  useEffect(() => {
    if (!map) return
    const onClick = (e) => {
      const f = e.features?.[0]
      if (f) showPopup(map, { ...f.properties, coords: f.geometry.coordinates }, tRef.current)
    }
    const enter = () => { map.getCanvas().style.cursor = 'pointer' }
    const leave = () => { map.getCanvas().style.cursor = '' }
    map.on('click', 'servicios', onClick)
    map.on('mouseenter', 'servicios', enter)
    map.on('mouseleave', 'servicios', leave)
    return () => { map.off('click', 'servicios', onClick); map.off('mouseenter', 'servicios', enter); map.off('mouseleave', 'servicios', leave) }
  }, [map])
  useEffect(() => {
    if (!map || (!active.length && !map.getSource('servicios'))) return
    let alive = true
    Promise.all([loadServices(), map.ready]).then(([data]) => alive && syncLayers(map, data, active))
    if (!active.length) popup?.remove()
    return () => { alive = false }
  }, [map, active])
}
