import { RASTER_LAYERS } from './mapConfig.js'
// Capas que se pintan encima de las teselas: luz del día y de la noche, farolas y ruta del paseo.
// Todo se hace con propiedades de MapLibre: las teselas no se vuelven a generar.
import { PROVINCE as BBOX } from '../render/area.js'
import route from './data/tourRoute.json'
import routes from './data/routes.json'

// Tramos de cada ruta: la de la capital, a pie (tourRoute.json); las de la provincia, en coche (routes.json)
export const legsOf = (id) => (id === 'almeria' || !routes[id] ? route.legs : routes[id].legs)
const routeData = (id) => ({ type: 'FeatureCollection', features: legsOf(id).map((l, i) => ({ type: 'Feature', properties: { leg: i }, geometry: { type: 'LineString', coordinates: l.line } })) })
let shownTour = 'almeria'

// Cómo se ve cada fase de luz
export const LIGHT = {
  dia: { tint: '#000000', tintOpacity: 0, brightness: 1, saturation: 0, lamps: 0 },
  dorada: { tint: '#f07a2e', tintOpacity: 0.24, brightness: 0.97, saturation: 0.12, lamps: 0 },
  crepusculo: { tint: '#6a4f8f', tintOpacity: 0.24, brightness: 0.86, saturation: -0.15, lamps: 0.55 },
  noche: { tint: '#17204a', tintOpacity: 0.4, brightness: 0.62, saturation: -0.35, lamps: 1 },
}

const whenLoaded = (map, fn) => (map.ready ?? Promise.resolve()).then(fn)

export function addLiveLayers(map, onDone) {
  whenLoaded(map, () => {
    if (map.getSource('luz')) return onDone?.()
    const { west: w, south: s, east: e, north: n } = BBOX
    map.addSource('luz', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[w - 1, s - 1], [e + 1, s - 1], [e + 1, n + 1], [w - 1, n + 1], [w - 1, s - 1]]] } } })
    map.addLayer({ id: 'luz', type: 'fill', source: 'luz', paint: { 'fill-color': '#000', 'fill-opacity': 0, 'fill-opacity-transition': { duration: 1500 }, 'fill-color-transition': { duration: 1500 } } })

    // Las farolas (miles de puntos) se descargan aparte, sin retrasar el mapa
    map.addSource('farolas', { type: 'geojson', data: { type: 'MultiPoint', coordinates: [] } })
    import('./data/lamps.json').then(({ default: lamps }) => map.getSource('farolas')?.setData({ type: 'MultiPoint', coordinates: lamps }))
    map.addLayer({
      id: 'farolas', type: 'circle', source: 'farolas', minzoom: 12, // de lejos serían una mancha amarilla
      paint: {
        'circle-color': '#ffd479',
        'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 13, 1.6, 17, 9, 18, 15],
        'circle-blur': 0.9,
        'circle-opacity': 0,
        'circle-opacity-transition': { duration: 1500 },
      },
    })

    map.addSource('paseo', {
      type: 'geojson',
      data: routeData(shownTour),
    })
    const hidden = { visibility: 'none', 'line-cap': 'round', 'line-join': 'round' }
    map.addLayer({ id: 'paseo-borde', type: 'line', source: 'paseo', layout: hidden, paint: { 'line-color': '#fbf4e3', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 4, 17, 10], 'line-opacity': 0.9 } })
    map.addLayer({ id: 'paseo', type: 'line', source: 'paseo', layout: hidden, paint: { 'line-color': '#b5532c', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 2, 17, 4.5], 'line-dasharray': [1.6, 1.4] } })
    map.addLayer({ id: 'paseo-tramo', type: 'line', source: 'paseo', layout: hidden, filter: ['==', ['get', 'leg'], -1], paint: { 'line-color': '#96411f', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 3.5, 17, 7] } })
    onDone?.()
  })
}

export function applyLight(map, phase) {
  const l = LIGHT[phase] ?? LIGHT.dia
  whenLoaded(map, () => {
    if (!map.getLayer('luz')) return
    map.setPaintProperty('luz', 'fill-color', l.tint)
    map.setPaintProperty('luz', 'fill-opacity', l.tintOpacity)
    map.setPaintProperty('farolas', 'circle-opacity', l.lamps)
    for (const id of RASTER_LAYERS) {
      map.setPaintProperty(id, 'raster-brightness-max', l.brightness)
      map.setPaintProperty(id, 'raster-saturation', l.saturation)
    }
  })
}

// Muestra u oculta una ruta; `leg` es el tramo que se resalta (-1 para ninguno)
export function showRoute(map, visible, leg = -1, tourId = shownTour) {
  whenLoaded(map, () => {
    if (!map.getLayer('paseo')) return
    if (tourId !== shownTour) { shownTour = tourId; map.getSource('paseo').setData(routeData(tourId)) }
    for (const id of ['paseo-borde', 'paseo', 'paseo-tramo']) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none')
    map.setFilter('paseo-tramo', ['==', ['get', 'leg'], leg])
  })
}

export function routeBounds(tourId = 'almeria') {
  const pts = legsOf(tourId).flatMap((l) => l.line)
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]]
}
