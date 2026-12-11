// Sin conexión: registra el service worker (public/sw.js) y guarda la zona que se ve para usarla sin cobertura.
import { MIN_ZOOM, COMARCA_MAX_ZOOM, MAX_TILE_ZOOM } from '../render/area.js'
import { hasDetail } from './mapConfig.js'

export function registerOffline() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

const tileX = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z)
const tileY = (lat, z) => {
  const r = (lat * Math.PI) / 180
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z)
}

export const MAX_SAVE = 1500

// Las teselas de una zona, del zoom actual al máximo; del z15 en adelante, solo las que existen (available.json).
// Si salen demasiadas, se para en el zoom anterior.
export function tilesFor([[west, south], [east, north]], zoom, available) {
  const urls = []
  for (let z = Math.max(MIN_ZOOM, Math.floor(zoom)); z <= MAX_TILE_ZOOM; z++) {
    const level = []
    for (let x = tileX(west, z); x <= tileX(east, z); x++) {
      for (let y = tileY(north, z); y <= tileY(south, z); y++) {
        if (z > COMARCA_MAX_ZOOM && !hasDetail(available, z, x, y)) continue
        level.push(`/tiles/${z}/${x}/${y}.webp`)
      }
    }
    if (urls.length + level.length > MAX_SAVE) break
    urls.push(...level)
  }
  return urls
}

// Descarga las teselas (el service worker las guarda al pasar) de seis en seis
export async function saveArea(map, onProgress) {
  const available = await fetch('/tiles/available.json').then((r) => r.json()).catch(() => ({}))
  const b = map.getBounds()
  const urls = [...tilesFor([[b.getWest(), b.getSouth()], [b.getEast(), b.getNorth()]], map.getZoom(), available), '/', '/tiles/available.json']
  let done = 0, failed = 0
  const queue = [...urls]
  const worker = async () => {
    while (queue.length) {
      const url = queue.shift()
      try { const r = await fetch(url); if (!r.ok) failed++ } catch { failed++ }
      onProgress(++done, urls.length)
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
  return { total: urls.length, failed }
}
