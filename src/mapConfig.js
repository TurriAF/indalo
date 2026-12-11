import { PROVINCE, CENTER, MIN_ZOOM, COMARCA_MAX_ZOOM, MAX_TILE_ZOOM } from '../render/area.js'
import { mercator } from '../render/geo.js'

export const MAX_BOUNDS = [[PROVINCE.west, PROVINCE.south], [PROVINCE.east, PROVINCE.north]]
export const START = { center: [CENTER.lon, CENTER.lat], zoom: 14.6 }
export const MAX_ZOOM = 18

// Zoom mínimo para que la pantalla quede siempre dentro de la zona dibujada (sin bordes en blanco)
export function coverZoom(width, height) {
  const [x0, y0] = mercator(PROVINCE.west, PROVINCE.north)
  const [x1, y1] = mercator(PROVINCE.east, PROVINCE.south)
  const z = Math.log2(Math.max(width / ((x1 - x0) * 512), height / ((y1 - y0) * 512)))
  return Math.max(MIN_ZOOM, Math.ceil(z * 100) / 100)
}

// La capa base cubre toda la provincia hasta z14. Del z15 al z17 solo hay teselas en la zona de Almería y en los
// cascos urbanos: la capa de detalle las pinta encima donde existen (ver detailProtocol) y en el resto se amplía la base.
const DETAIL_MIN = COMARCA_MAX_ZOOM + 1

export const mapStyle = {
  version: 8,
  sources: {
    indalo: {
      type: 'raster',
      tiles: ['/tiles/{z}/{x}/{y}.webp'],
      tileSize: 512,
      minzoom: MIN_ZOOM,
      maxzoom: COMARCA_MAX_ZOOM,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Relieve: <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a> · Dibujo: Indalo',
    },
    detalle: {
      type: 'raster',
      tiles: ['detalle://{z}/{x}/{y}'],
      tileSize: 512,
      minzoom: DETAIL_MIN,
      maxzoom: MAX_TILE_ZOOM,
    },
  },
  layers: [
    { id: 'papel', type: 'background', paint: { 'background-color': '#f3e9d2' } },
    { id: 'mapa', type: 'raster', source: 'indalo', paint: { 'raster-fade-duration': 150, 'raster-resampling': 'linear' } },
    { id: 'mapa-detalle', type: 'raster', source: 'detalle', minzoom: DETAIL_MIN, paint: { 'raster-fade-duration': 150, 'raster-resampling': 'linear' } },
  ],
}

// Las raster que se aclaran u oscurecen con la luz del día
export const RASTER_LAYERS = ['mapa', 'mapa-detalle']

// Imagen transparente de 1×1 para las teselas de detalle que no existen (sin pedir nada a la red)
const EMPTY = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='), (c) => c.charCodeAt(0)).buffer
let available = null
// La lista va por zoom y por columna: { "15": { "x": [y, …] }, … }
export const hasDetail = (list, z, x, y) => Boolean(list?.[z]?.[x]?.includes(y))

// detalle://z/x/y → la tesela de /tiles si está en public/tiles/available.json; si no, transparente
export async function detailProtocol(params, abort) {
  const [z, x, y] = params.url.replace('detalle://', '').split('/').map(Number)
  available ??= fetch('/tiles/available.json').then((r) => r.json()).catch(() => ({}))
  if (!hasDetail(await available, z, x, y)) return { data: EMPTY }
  const res = await fetch(`/tiles/${z}/${x}/${y}.webp`, { signal: abort.signal })
  if (!res.ok) return { data: EMPTY }
  return { data: await res.arrayBuffer() }
}

// Tamaño de las ilustraciones según el zoom: crecen al acercarse, con un mínimo y un máximo
export const artScale = (zoom) => Math.min(1.25, Math.max(zoom < 11.5 ? 0.24 : 0.32, 2 ** (zoom - 16)))
