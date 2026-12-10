// Dibuja todas las teselas del mapa (z13–17) y las guarda en public/tiles/{z}/{x}/{y}.webp
import { mkdir, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { chromium } from 'file:///C:/Users/turri/Desktop/accesa/node_modules/playwright-core/index.mjs'
import { BBOX, MIN_ZOOM, MAX_TILE_ZOOM } from '../render/area.js'
import { tileRange } from '../render/geo.js'
import { serve } from './serve.mjs'

const WORKERS = 4
const only = process.argv[2] && process.argv[2] !== 'todos' ? process.argv[2].split(',').map(Number) : null
// Opcional: solo una zona, «oeste,sur,este,norte» (p. ej. para redibujar un barrio tras un cambio)
const area = process.argv[3] ? (([west, south, east, north]) => ({ west, south, east, north }))(process.argv[3].split(',').map(Number)) : BBOX
// En el zoom máximo, solo donde hay ciudad (npm run detail-tiles)
const detail = new Set(JSON.parse(readFileSync(new URL('../data/detail-tiles.json', import.meta.url))).map(([x, y]) => `${x},${y}`))
const jobs = []
for (let z = MIN_ZOOM; z <= MAX_TILE_ZOOM; z++) {
  if (only && !only.includes(z)) continue
  const r = tileRange(area, z)
  for (let x = r.minX; x <= r.maxX; x++) for (let y = r.minY; y <= r.maxY; y++) {
    if (z === MAX_TILE_ZOOM && !detail.has(`${x},${y}`)) continue
    jobs.push({ z, x, y })
  }
}
// Ordenadas por trozo de datos, para que cada página cargue cada trozo una sola vez
const chunkOf = (j) => `${j.x >> (j.z - 11)}_${j.y >> (j.z - 11)}`
jobs.sort((a, b) => chunkOf(a).localeCompare(chunkOf(b)) || a.z - b.z)
console.log(`${jobs.length} teselas`)

const server = await serve()
const browser = await chromium.launch({ channel: 'msedge' })
let done = 0, bytes = 0
const t0 = Date.now()
async function worker() {
  const page = await browser.newPage()
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && console.log('consola:', m.text()))
  await page.goto('http://127.0.0.1:4321/render/index.html')
  await page.waitForFunction(() => window.ready, null, { timeout: 120000 })
  while (jobs.length) {
    const { z, x, y } = jobs.shift()
    const url = await page.evaluate(([z, x, y]) => window.renderTile(z, x, y, 'image/webp', 0.86), [z, x, y])
    const buf = Buffer.from(url.split(',')[1], 'base64')
    await mkdir(`public/tiles/${z}/${x}`, { recursive: true })
    await writeFile(`public/tiles/${z}/${x}/${y}.webp`, buf)
    bytes += buf.length
    if (++done % 50 === 0) console.log(`${done} hechas · ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  }
  await page.close()
}
await Promise.all(Array.from({ length: WORKERS }, worker))
console.log(`Listo: ${done} teselas, ${(bytes / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} s`)
await browser.close()
server.close()
