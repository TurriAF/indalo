// Capas de la provincia a escala de comarca, a partir de data/osm-provincia/comarca/*.json (npm run fetch-province):
//   data/layers-comarca/near/{cx}_{cy}.json  rejilla del zoom 11, para dibujar del z12 al z14 (y de fondo más cerca)
//   data/layers-comarca/far/{cx}_{cy}.json   rejilla del zoom 8, muy simplificada, para el z9–z11
//   data/layers-comarca/sea.json             el mar (un anillo) y la costa, a resolución completa
//   data/layers-comarca/border.json          contorno de la provincia y su límite por tierra
// Cada trozo se lee por separado, así no hace falta cargar en memoria un único archivo enorme.
import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { ZONES } from '../render/zones.js'
import { PROVINCE as FULL } from '../render/area.js'
import { OUTLINE } from '../render/zones.js'
import { classify } from '../render/classify.js'
import { mercator, simplify } from '../render/geo.js'
import { mergeLines, closeSea, bboxOf } from '../render/sea.js'

// Para probar con parte de los datos: CAJA="oeste,sur,este,norte" limita la zona (mar, trozos) a esa caja
const PROVINCE = process.env.CAJA ? (([west, south, east, north]) => ({ west, south, east, north }))(process.env.CAJA.split(',').map(Number)) : FULL
const SRC = new URL('../data/osm-provincia/comarca/', import.meta.url)
const OUT = new URL('../data/layers-comarca/', import.meta.url)
const r8 = (v) => Math.round(v * 1e8) / 1e8
const proj = (g) => g.map((p) => mercator(p.lon, p.lat).map(r8))
const same = (a, b) => a[0] === b[0] && a[1] === b[1]
// Identificador estable a partir del de OpenStreetMap: el mismo elemento tiene el mismo id (y el mismo trazo)
// en las capas de comarca y en las de detalle, y así se puede quitar el repetido al dibujar
const TYPE = { node: 0, way: 1, relation: 2 }
export const osmId = (e) => e.id * 4 + TYPE[e.type]

const files = (await readdir(SRC)).filter((f) => f.endsWith('.json'))
const seen = new Set()
const features = []
const coast = []
for (const file of files) {
  const { elements } = JSON.parse(await readFile(new URL(file, SRC), 'utf8'))
  for (const e of elements) {
    const id = osmId(e)
    if (seen.has(id)) continue
    seen.add(id)
    const t = e.tags ?? {}
    if (t.natural === 'coastline' && e.geometry) { coast.push(proj(e.geometry)); continue }
    const kind = classify(t)
    if (!kind) continue
    if (e.type === 'node') {
      const geom = [mercator(e.lon, e.lat).map(r8)]
      if (kind === 'peak') features.push({ id, kind, geom, name: t.name, ele: Math.round(Number(t.ele)) || null })
      else if (kind.startsWith('label')) features.push({ id, kind, geom, name: t.name, place: t.place, pop: Number(t.population) || 0 })
      continue
    }
    if (e.type === 'way' && e.geometry) {
      const g = proj(e.geometry)
      const closed = g.length > 3 && same(g[0], g.at(-1))
      features.push({ id, kind, geom: closed ? [g] : g, area: closed, name: t.name, ...(t.waterway === 'river' ? { river: true } : {}) })
    }
    if (e.type === 'relation' && e.members) {
      const outers = e.members.filter((m) => m.type === 'way' && m.geometry && m.role !== 'inner').map((m) => proj(m.geometry))
      const inners = e.members.filter((m) => m.type === 'way' && m.geometry && m.role === 'inner').map((m) => proj(m.geometry))
      const rings = mergeLines(outers).filter((r) => r.length > 3 && same(r[0], r.at(-1)))
      const holes = mergeLines(inners).filter((r) => r.length > 3 && same(r[0], r.at(-1)))
      if (rings.length) features.push({ id, kind, geom: [...rings, ...holes], area: true, name: t.name })
    }
  }
  console.log(file, elements.length, 'elementos')
}

// Mar de toda la provincia: caja algo mayor y un punto en alta mar al sur de la bahía
const M = process.env.CAJA ? 0 : 0.05
const [qx0, qy0] = mercator(PROVINCE.west - M, PROVINCE.north + M)
const [qx1, qy1] = mercator(PROVINCE.east + M, PROVINCE.south - M)
const coastLines = mergeLines(coast).sort((a, b) => b.length - a.length)
// El extracto de Geofabrik se corta en el límite de Andalucía: la costa de Murcia no viene. Si un extremo de la costa
// principal queda dentro de la caja, se prolonga en línea recta hasta el borde más cercano (queda bajo el velo)
{
  const main = coastLines[0]
  const toEdge = ([x, y]) => {
    const d = [[x - qx0, [qx0, y]], [qx1 - x, [qx1, y]], [y - qy0, [x, qy0]], [qy1 - y, [x, qy1]]].sort((p, q) => p[0] - q[0])
    return d[0][0] > 0 ? d[0][1] : null
  }
  const inside = ([x, y]) => x > qx0 && x < qx1 && y > qy0 && y < qy1
  if (inside(main.at(-1))) main.push(toEdge(main.at(-1)))
  if (inside(main[0])) main.unshift(toEdge(main[0]))
}
const { ring: sea, coast: mainCoast } = closeSea(coastLines, [qx0, qy0, qx1, qy1], mercator(...(process.env.MAR ? process.env.MAR.split(',').map(Number) : [-2.45, 36.70])))
// Islotes (San Andrés, Terreros, la Isleta…): anillos cerrados de costa que no son la principal
const islets = coastLines.filter((l) => l !== coastLines[0] && l.length > 3 && same(l[0], l.at(-1)))
await rm(OUT, { recursive: true, force: true })
await mkdir(new URL('near/', OUT), { recursive: true })
await mkdir(new URL('far/', OUT), { recursive: true })
await writeFile(new URL('sea.json', OUT), JSON.stringify({ sea, coast: [mainCoast, ...islets] }))

// Límite por tierra: los puntos del contorno que no están en la costa (a más de ~150 m de ella)
const outline = OUTLINE.map(([lon, lat]) => mercator(lon, lat).map(r8))
const CELL = 2e-5
const grid = new Set()
for (const line of [mainCoast, ...islets]) for (const [x, y] of line) {
  const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL)
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) grid.add(`${gx + dx},${gy + dy}`)
}
const onCoast = ([x, y]) => grid.has(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`)
const border = []
let run = []
for (const p of [...outline, outline[0]]) {
  if (onCoast(p)) { if (run.length > 1) border.push(run); run = [] } else run.push(p)
}
if (run.length > 1) border.push(run)
await writeFile(new URL('border.json', OUT), JSON.stringify({ outline, border }))

// Simplificación: «cerca» ≈ medio píxel en z14; «lejos» ≈ medio píxel en z11
const px = (z) => 1 / (512 * 2 ** z)
const simplifyGeom = (f, tol) => {
  if (!f.geom.length || f.kind === 'peak' || f.kind.startsWith('label')) return f.geom
  return f.area ? f.geom.map((r) => simplify(r, tol)).filter((r) => r.length > 3) : simplify(f.geom, tol)
}
for (const f of features) {
  f.geom = simplifyGeom(f, px(14) * 0.5)
  f.bbox = bboxOf(f)
}
const live = features.filter((f) => !f.area || f.geom.length)

// Punto para el nombre de cada espacio protegido: el centro de su caja
for (const f of live) if (f.kind === 'protected') {
  const c = [(f.bbox[0] + f.bbox[2]) / 2, (f.bbox[1] + f.bbox[3]) / 2]
  f.lp = c
}

// Nombres de pueblos: en cada zoom lejano se colocan por importancia y se quitan los que se pisarían
const SIZES = { 9: 15, 10: 17, 11: 19, 12: 22, 13: 26 }
// Las aldeas (place=hamlet) también entran, detrás de los pueblos: desde z12, o desde z11 si tienen casco dibujado
const zoneNames = new Set(ZONES.map((z) => z.name))
for (const f of live) if (f.kind === 'label-place' && f.place === 'hamlet') { f.kind = 'label-town'; f.zone = zoneNames.has(f.name) }
const rank = (f) => f.place === 'city' ? 0 : f.place === 'town' ? 1 : f.place === 'village' ? 2 : f.zone ? 3 : 4
const towns = live.filter((f) => f.kind === 'label-town').sort((a, b) => rank(a) - rank(b) || b.pop - a.pop)
for (const f of towns) f.zs = []
for (const [zs, size] of Object.entries(SIZES)) {
  const z = Number(zs), scale = 512 * 2 ** z
  const boxes = []
  for (const f of towns) {
    if (z === 9 && f.place !== 'city' && f.place !== 'town' && f.pop < 5000) continue
    if (z === 10 && f.place !== 'city' && f.place !== 'town' && f.pop < 1500) continue
    if (rank(f) === 3 && z < 11) continue
    if (rank(f) === 4 && z < 12) continue
    const [x, y] = f.geom[0].map((v) => v * scale)
    const w = f.name.length * size * 0.42 + 10, h = size + 6
    const b = [x - w / 2, y - h / 2, x + w / 2, y + h / 2]
    if (boxes.some((o) => o[0] < b[2] && o[2] > b[0] && o[1] < b[3] && o[3] > b[1])) continue
    boxes.push(b)
    f.zs.push(z)
  }
}

// Picos: en cada zoom se colocan de más alto a más bajo, sin pisar los nombres de pueblo ni otros picos.
// De z11 a z14 (en z15 se dibujan todos, ya hay sitio)
{
  const PEAK_MIN = { 11: 1800, 12: 900, 13: 300, 14: 0 }
  const peaks = live.filter((f) => f.kind === 'peak').sort((a, b) => (b.ele || 0) - (a.ele || 0))
  for (const f of peaks) f.zs = []
  for (const [zs, min] of Object.entries(PEAK_MIN)) {
    const z = Number(zs), scale = 512 * 2 ** z, size = z >= 13 ? 17 : 14
    const boxes = []
    if (z <= 13) for (const t of towns) if (t.zs.includes(z)) {
      const [x, y] = t.geom[0].map((v) => v * scale), ts = SIZES[z]
      const w = t.name.length * ts * 0.42 + 10
      boxes.push([x - w / 2, y - ts / 2 - 3, x + w / 2, y + ts / 2 + 3])
    }
    for (const f of peaks) {
      if (!((f.ele || 0) >= min)) continue
      const [x, y] = f.geom[0].map((v) => v * scale)
      const text = f.ele ? `${f.name} · ${f.ele} m` : f.name
      const w = text.length * size * 0.36 + 8
      const b = [x - w / 2, y - 8, x + w / 2, y + 6 + size + 4]
      if (boxes.some((o) => o[0] < b[2] && o[2] > b[0] && o[1] < b[3] && o[3] > b[1])) continue
      boxes.push(b)
      f.zs.push(z)
    }
  }
  console.log('picos por zoom:', Object.keys(PEAK_MIN).map((z) => `z${z} ${peaks.filter((f) => f.zs.includes(Number(z))).length}`).join(', '))
}

// Reparto en trozos (con margen para trazos y nombres que asoman desde el vecino)
async function writeChunks(list, cz, dir) {
  // Los nombres ocupan mucho más que su punto: se reparten con un margen de ~100 px del zoom más lejano que los usa
  const n = 2 ** cz, MARGIN = 4e-6 * 2 ** (11 - cz), LABEL_MARGIN = 6e-5 * 2 ** (11 - cz)
  const chunks = new Map()
  for (const f of list) {
    const [x0, y0, x1, y1] = f.bbox
    const m = f.kind.startsWith('label') || f.kind === 'peak' || f.kind === 'protected' ? LABEL_MARGIN : MARGIN
    for (let cx = Math.floor((x0 - m) * n); cx <= Math.floor((x1 + m) * n); cx++)
      for (let cy = Math.floor((y0 - m) * n); cy <= Math.floor((y1 + m) * n); cy++) {
        const k = `${cx}_${cy}`
        if (!chunks.has(k)) chunks.set(k, [])
        chunks.get(k).push(f)
      }
  }
  const [bx0, by0] = mercator(PROVINCE.west, PROVINCE.north)
  const [bx1, by1] = mercator(PROVINCE.east, PROVINCE.south)
  const keys = []
  let bytes = 0
  for (const [k, fs] of chunks) {
    const [cx, cy] = k.split('_').map(Number)
    if (cx < Math.floor(bx0 * n) || cx > Math.floor(bx1 * n) || cy < Math.floor(by0 * n) || cy > Math.floor(by1 * n)) continue
    const s = JSON.stringify({ features: fs })
    bytes += s.length
    await writeFile(new URL(`${dir}/${k}.json`, OUT), s)
    keys.push(k)
  }
  console.log(dir, keys.length, 'trozos,', (bytes / 1e6).toFixed(1), 'MB')
  return keys
}

const near = await writeChunks(live, 11, 'near')
// Lejos: sin lo pequeño (menos de ~2,5 px en z11), sin calles menores ni arroyos, y más simplificado
const big = px(11) * 2.5
const FAR_KINDS = new Set(['road-major', 'road-mid', 'rail', 'label-town', 'peak', 'protected', 'water', 'sand', 'greenhouse', 'urban', 'farm', 'scrub', 'trees', 'green', 'yard'])
const far = live
  .filter((f) => FAR_KINDS.has(f.kind) || (f.kind === 'waterway' && f.river))
  .filter((f) => !f.area || Math.max(f.bbox[2] - f.bbox[0], f.bbox[3] - f.bbox[1]) > big)
  .map((f) => ({ ...f, geom: simplifyGeom(f, px(11) * 0.5) }))
  .filter((f) => !f.area || f.geom.length)
const farKeys = await writeChunks(far, 8, 'far')
await writeFile(new URL('index.json', OUT), JSON.stringify({ near: { z: 11, chunks: near }, far: { z: 8, chunks: farKeys } }))

const counts = {}
for (const f of live) counts[f.kind] = (counts[f.kind] ?? 0) + 1
console.log(counts)
console.log('mar:', sea.length, 'puntos · islotes:', islets.length, '· límite por tierra:', border.length, 'tramos')
console.log('nombres por zoom:', Object.keys(SIZES).map((z) => `z${z} ${towns.filter((f) => f.zs.includes(Number(z))).length}`).join(', '))
