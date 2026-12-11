// Alturas de Almería a partir de las teselas públicas «Terrain Tiles» de AWS (formato Terrarium, zoom 14).
// Se decodifican en un canvas de Edge y se remuestrean a una rejilla regular: data/elevation.json
// Con «provincia»: toda la provincia, más basta (zoom 11, rejilla de ~200 m) → data/elevation-provincia.json
import { writeFile } from 'node:fs/promises'
import { chromium } from 'file:///C:/Users/turri/Desktop/accesa/node_modules/playwright-core/index.mjs'
import { BBOX, PROVINCE } from '../render/area.js'
import { mercator } from '../render/geo.js'

const province = process.argv[2] === 'provincia'
const AREA = province ? PROVINCE : BBOX
const Z = province ? 11 : 14
const STEP = province ? 0.002 : 0.0004 // ~200 m o ~35-45 m
const margin = province ? 0.02 : 0.004
const OUT = province ? '../data/elevation-provincia.json' : '../data/elevation.json'
const west = AREA.west - margin, east = AREA.east + margin, south = AREA.south - margin, north = AREA.north + margin
const n = 2 ** Z
const [mx0, my0] = mercator(west, north)
const [mx1, my1] = mercator(east, south)
const tx0 = Math.floor(mx0 * n), tx1 = Math.floor(mx1 * n), ty0 = Math.floor(my0 * n), ty1 = Math.floor(my1 * n)

// Descarga cada tesela PNG (datos abiertos: elevation-tiles-prod en AWS Open Data)
const tiles = {}
for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++) {
  const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`, { headers: { 'User-Agent': 'indalo-map-builder/0.1' } })
  if (!res.ok) throw new Error(`tesela ${x}/${y}: ${res.status}`)
  tiles[`${x}/${y}`] = Buffer.from(await res.arrayBuffer()).toString('base64')
}
console.log('teselas:', Object.keys(tiles).length)

// Decodifica los PNG en el navegador: altura = (R·256 + G + B/256) − 32768
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage()
const decode = (batch) => page.evaluate(async (tiles) => {
  const out = {}
  for (const [k, b64] of Object.entries(tiles)) {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const ctx = c.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(img, 0, 0)
    const d = ctx.getImageData(0, 0, 256, 256).data
    const h = new Array(256 * 256)
    for (let i = 0; i < h.length; i++) h[i] = Math.round((d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768) * 10) / 10
    out[k] = h
  }
  return out
}, batch)
// Por tandas: pasar cientos de imágenes de una vez al navegador lo tumba
const heights = {}
const entries = Object.entries(tiles)
for (let i = 0; i < entries.length; i += 20) Object.assign(heights, await decode(Object.fromEntries(entries.slice(i, i + 20))))
await browser.close()

// Remuestreo bilineal a la rejilla en grados
const sample = (lon, lat) => {
  const [mx, my] = mercator(lon, lat)
  const fx = mx * n * 256 - 0.5, fy = my * n * 256 - 0.5
  const get = (px, py) => {
    const t = heights[`${Math.floor(px / 256)}/${Math.floor(py / 256)}`]
    return t ? t[(py % 256) * 256 + (px % 256)] : 0
  }
  const x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0
  return (get(x0, y0) * (1 - ax) + get(x0 + 1, y0) * ax) * (1 - ay) + (get(x0, y0 + 1) * (1 - ax) + get(x0 + 1, y0 + 1) * ax) * ay
}
const cols = Math.ceil((east - west) / STEP) + 1
const rows = Math.ceil((north - south) / STEP) + 1
const values = []
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) values.push(Math.round(sample(west + c * STEP, north - r * STEP) * 10) / 10)
await writeFile(new URL(OUT, import.meta.url), JSON.stringify({ west, north, step: STEP, cols, rows, values, source: 'AWS Terrain Tiles (Terrarium)' }))
console.log('rejilla', cols, 'x', rows, 'min', values.reduce((a, b) => Math.min(a, b)), 'max', values.reduce((a, b) => Math.max(a, b)))
