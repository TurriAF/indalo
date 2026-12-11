// Muestra del dibujo: un bloque de n×n teselas alrededor de un punto, juntas en una imagen (para revisar el estilo
// sin generar todo el mapa). Uso: node scripts/sample-tiles.mjs zoom lon lat [n] [salida.png]
import { writeFile, mkdir } from 'node:fs/promises'
import { chromium } from 'file:///C:/Users/turri/Desktop/accesa/node_modules/playwright-core/index.mjs'
import { mercator } from '../render/geo.js'
import { serve } from './serve.mjs'

const [z, lon, lat] = process.argv.slice(2, 5).map(Number)
const n = Number(process.argv[5] ?? 3)
const out = process.argv[6] ?? `data/muestras/z${z}_${lon}_${lat}.png`
const [mx, my] = mercator(lon, lat)
const cx = Math.floor(mx * 2 ** z), cy = Math.floor(my * 2 ** z)
const x0 = cx - Math.floor(n / 2), y0 = cy - Math.floor(n / 2)

const server = await serve()
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage()
page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && console.log('consola:', m.text()))
page.on('pageerror', (e) => console.log('error:', e.message))
await page.goto('http://127.0.0.1:4321/render/index.html')
await page.waitForFunction(() => window.ready, null, { timeout: 120000 })
const t0 = Date.now()
const url = await page.evaluate(async ([z, x0, y0, n]) => {
  const big = document.createElement('canvas')
  big.width = big.height = 512 * n
  const ctx = big.getContext('2d')
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const img = new Image()
    img.src = await window.renderTile(z, x0 + i, y0 + j, 'image/png')
    await img.decode()
    ctx.drawImage(img, i * 512, j * 512)
  }
  return big.toDataURL('image/png')
}, [z, x0, y0, n])
await mkdir(new URL('../data/muestras/', import.meta.url), { recursive: true })
await writeFile(out, Buffer.from(url.split(',')[1], 'base64'))
console.log(out, `${n}×${n} teselas en ${((Date.now() - t0) / 1000).toFixed(1)} s`)
await browser.close()
server.close()
