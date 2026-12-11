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

// Simplifica una línea (Douglas-Peucker); tol en las mismas unidades que los puntos
export function simplify(pts, tol) {
  if (pts.length < 3) return pts
  const [a, b] = [pts[0], pts.at(-1)]
  // Anillo cerrado (primer punto = último): se parte por el punto más lejano y se simplifica cada mitad
  if (a[0] === b[0] && a[1] === b[1]) {
    let far = 1, best = -1
    for (let i = 1; i < pts.length - 1; i++) {
      const d = (pts[i][0] - a[0]) ** 2 + (pts[i][1] - a[1]) ** 2
      if (d > best) { best = d; far = i }
    }
    if (best <= 0) return [a, b]
    return [...simplify(pts.slice(0, far + 1), tol).slice(0, -1), ...simplify(pts.slice(far), tol)]
  }
  let max = 0, idx = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]
    const dx = b[0] - a[0], dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1e-12
    const d = Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len
    if (d > max) { max = d; idx = i }
  }
  if (max <= tol) return [a, b]
  return [...simplify(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplify(pts.slice(idx), tol)]
}
