// Proyección Web Mercator normalizada: x e y en [0,1] (la misma que usa MapLibre para las teselas)
export function mercator(lon, lat) {
  const x = (lon + 180) / 360
  const s = Math.sin((lat * Math.PI) / 180)
  const y = 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)
  return [x, y]
}

export function unmercator(x, y) {
  const lon = x * 360 - 180
  const n = Math.PI - 2 * Math.PI * y
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
  return [lon, lat]
}

// Teselas (x, y) que cubren una caja geográfica en un zoom
export function tileRange(bbox, z) {
  const n = 2 ** z
  const [x0, y0] = mercator(bbox.west, bbox.north)
  const [x1, y1] = mercator(bbox.east, bbox.south)
  return { z, minX: Math.floor(x0 * n), maxX: Math.floor(x1 * n), minY: Math.floor(y0 * n), maxY: Math.floor(y1 * n) }
}

// Metros por píxel en una latitud para teselas de 512 px
export const metersPerPixel = (lat, z) => (40075016.686 * Math.cos((lat * Math.PI) / 180)) / (512 * 2 ** z)
