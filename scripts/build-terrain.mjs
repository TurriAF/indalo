// A partir de data/elevation.json calcula el sombreado de las laderas y las curvas de nivel (data/terrain.json).
// Con «provincia»: data/elevation-provincia.json → data/terrain-provincia.json, curvas cada 100 m
import { readFile, writeFile } from 'node:fs/promises'
import { mercator } from '../render/geo.js'

const province = process.argv[2] === 'provincia'
const el = JSON.parse(await readFile(new URL(province ? '../data/elevation-provincia.json' : '../data/elevation.json', import.meta.url), 'utf8'))
const { west, north, step, cols, rows } = el
const v = el.values.map((x) => (x == null || Number.isNaN(x) ? 0 : Math.max(0, x)))
const at = (c, r) => v[Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, c))]

// Suavizado ligero para que las curvas no salgan escalonadas
const smooth = v.map((_, i) => {
  const c = i % cols, r = Math.floor(i / cols)
  let s = 0, n = 0
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    const w = dr === 0 && dc === 0 ? 4 : dr === 0 || dc === 0 ? 2 : 1
    s += at(c + dc, r + dr) * w
    n += w
  }
  return s / n
})
const sat = (c, r) => smooth[Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, c))]

// Sombreado: luz desde el noroeste a 45°. Celda ≈ step grados → metros
const dx = step * 111320 * Math.cos(((province ? 37.3 : 36.84) * Math.PI) / 180), dy = step * 110574
const azMath = ((360 - 315 + 90) * Math.PI) / 180, zen = (45 * Math.PI) / 180 // fórmula estándar de sombreado
const shade = []
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
  const gx = (sat(c + 1, r) - sat(c - 1, r)) / (2 * dx)
  const gy = (sat(c, r + 1) - sat(c, r - 1)) / (2 * dy) // filas hacia el sur
  const slope = Math.atan(Math.hypot(gx, gy) * 1.6)
  const aspect = Math.atan2(gy, -gx)
  const hs = Math.cos(zen) * Math.cos(slope) + Math.sin(zen) * Math.sin(slope) * Math.cos(azMath - aspect)
  shade.push(Math.round(Math.max(0, Math.min(1, hs)) * 255))
}

// Curvas de nivel con «marching squares» y unión de segmentos en líneas
function contours(level) {
  const segs = []
  const lerp = (a, b) => (level - a) / (b - a)
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const a = sat(c, r), b = sat(c + 1, r), d = sat(c, r + 1), e = sat(c + 1, r + 1)
    const idx = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (e > level ? 2 : 0) | (d > level ? 1 : 0)
    if (idx === 0 || idx === 15) continue
    const top = [c + lerp(a, b), r], right = [c + 1, r + lerp(b, e)], bottom = [c + lerp(d, e), r + 1], left = [c, r + lerp(a, d)]
    const table = { 1: [[left, bottom]], 2: [[bottom, right]], 3: [[left, right]], 4: [[top, right]], 5: [[left, top], [bottom, right]], 6: [[top, bottom]], 7: [[left, top]], 8: [[left, top]], 9: [[top, bottom]], 10: [[top, right], [left, bottom]], 11: [[top, right]], 12: [[left, right]], 13: [[bottom, right]], 14: [[left, bottom]] }
    for (const s of table[idx]) segs.push(s)
  }
  const key = (p) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`
  const ends = new Map()
  segs.forEach((s, i) => {
    for (const p of s) {
      const k = key(p)
      if (!ends.has(k)) ends.set(k, [])
      ends.get(k).push(i)
    }
  })
  const used = new Uint8Array(segs.length)
  const lines = []
  for (let i = 0; i < segs.length; i++) {
    if (used[i]) continue
    used[i] = 1
    const line = [...segs[i]]
    for (const dir of [1, 0]) {
      for (;;) {
        const tip = dir ? line.at(-1) : line[0]
        const next = (ends.get(key(tip)) ?? []).find((j) => !used[j])
        if (next === undefined) break
        used[next] = 1
        const [p, q] = segs[next]
        const other = key(p) === key(tip) ? q : p
        dir ? line.push(other) : line.unshift(other)
      }
    }
    if (line.length > 4) lines.push(line)
  }
  return lines
}

// Chaikin: redondea las esquinas para que parezcan trazadas a mano
const chaikin = (pts) => {
  const out = [pts[0]]
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]
    out.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75])
  }
  out.push(pts.at(-1))
  return out
}

const r8 = (n) => Math.round(n * 1e8) / 1e8
const toMerc = ([c, r]) => mercator(west + c * step, north - r * step).map(r8)
const max = smooth.reduce((a, b) => Math.max(a, b))
const lines = []
const EVERY = province ? 100 : 20
for (let level = EVERY; level < max; level += EVERY) {
  for (const l of contours(level)) lines.push({ e: level, pts: chaikin(chaikin(l)).map(toMerc) })
}
await writeFile(new URL(province ? '../data/terrain-provincia.json' : '../data/terrain.json', import.meta.url), JSON.stringify({ west, north, step, cols, rows, shade, contours: lines }))
console.log('curvas:', lines.length, 'altura máx:', Math.round(max))
