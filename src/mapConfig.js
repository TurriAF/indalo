import { BBOX, CENTER, MIN_ZOOM, MAX_TILE_ZOOM } from '../render/area.js'
import { mercator } from '../render/geo.js'

export const MAX_BOUNDS = [[BBOX.west, BBOX.south], [BBOX.east, BBOX.north]]
export const START = { center: [CENTER.lon, CENTER.lat], zoom: 14.6 }
export const MAX_ZOOM = 18

// Zoom mínimo para que la pantalla quede siempre dentro de la zona dibujada (sin bordes en blanco)
export function coverZoom(width, height) {
  const [x0, y0] = mercator(BBOX.west, BBOX.north)
  const [x1, y1] = mercator(BBOX.east, BBOX.south)
  const z = Math.log2(Math.max(width / ((x1 - x0) * 512), height / ((y1 - y0) * 512)))
  return Math.max(MIN_ZOOM, Math.ceil(z * 100) / 100)
}

// El zoom máximo (z17) solo se dibuja donde hay ciudad; en el campo se amplía la tesela de z16.
// La capa base llega a z16 y la de detalle pinta z17 encima solo donde existe (ver detailProtocol)
const BASE_MAX = MAX_TILE_ZOOM - 1

export const mapStyle = {
  version: 8,
  sources: {
    indalo: {
      type: 'raster',
      tiles: ['/tiles/{z}/{x}/{y}.webp'],
      tileSize: 512,
      minzoom: MIN_ZOOM,
      maxzoom: BASE_MAX,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Relieve: <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a> · Dibujo: Indalo',
    },
    detalle: {
      type: 'raster',
      tiles: ['detalle://{z}/{x}/{y}'],
      tileSize: 512,
      minzoom: MAX_TILE_ZOOM,
      maxzoom: MAX_TILE_ZOOM,
    },
  },
  layers: [
    { id: 'papel', type: 'background', paint: { 'background-color': '#f3e9d2' } },
    { id: 'mapa', type: 'raster', source: 'indalo', paint: { 'raster-fade-duration': 150, 'raster-resampling': 'linear' } },
    { id: 'mapa-detalle', type: 'raster', source: 'detalle', minzoom: MAX_TILE_ZOOM, paint: { 'raster-fade-duration': 150, 'raster-resampling': 'linear' } },
  ],
}

// Las raster que se aclaran u oscurecen con la luz del día
export const RASTER_LAYERS = ['mapa', 'mapa-detalle']

// Imagen transparente de 1×1 para las teselas de detalle que no existen (sin pedir nada a la red)
const EMPTY = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='), (c) => c.charCodeAt(0)).buffer
let available = null
export const hasDetail = (list, x, y) => Boolean(list?.[x]?.includes(y))

// detalle://z/x/y → la tesela de /tiles si está en la lista de public/tiles/17.json; si no, transparente
export async function detailProtocol(params, abort) {
  const [z, x, y] = params.url.replace('detalle://', '').split('/').map(Number)
  available ??= fetch('/tiles/17.json').then((r) => r.json()).catch(() => ({}))
  if (!hasDetail(await available, x, y)) return { data: EMPTY }
  const res = await fetch(`/tiles/${z}/${x}/${y}.webp`, { signal: abort.signal })
  if (!res.ok) return { data: EMPTY }
  return { data: await res.arrayBuffer() }
}

// Tamaño de las ilustraciones según el zoom: crecen al acercarse, con un mínimo y un máximo
export const artScale = (zoom) => Math.min(1.25, Math.max(0.32, 2 ** (zoom - 16)))
