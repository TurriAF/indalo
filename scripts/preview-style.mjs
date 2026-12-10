// Dibuja un bloque de teselas vecinas en varios zooms y las une en una imagen para revisar el estilo y las costuras
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'file:///C:/Users/turri/Desktop/accesa/node_modules/playwright-core/index.mjs'
import { mercator } from '../render/geo.js'
import { serve } from './serve.mjs'

const out = process.argv[2] ?? 'preview'
const [lon, lat] = [Number(process.argv[3] ?? -2.4655), Number(process.argv[4] ?? 36.8395)]
const zooms = (process.argv[5] ?? '14,15,16,17').split(',').map(Number)
const server = await serve()
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ viewport: { width: 1600, height: 1600 } })
page.on('console', (m) => m.type() === 'error' && console.log('consola:', m.text()))
await page.goto('http://127.0.0.1:4321/render/index.html')
await page.waitForFunction(() => window.ready, null, { timeout: 60000 })
await mkdir(out, { recursive: true })
for (const z of zooms) {
  const [mx, my] = mercator(lon, lat)
  const cx = Math.floor(mx * 2 ** z), cy = Math.floor(my * 2 ** z)
  const t0 = Date.now()
  const png = await page.evaluate(({ z, cx, cy }) => {
    const big = document.createElement('canvas')
    big.width = big.height = 1024
    const ctx = big.getContext('2d')
    const loads = []
    for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) {
      const img = new Image()
      img.src = window.renderTile(z, cx + dx - 1, cy + dy - 1, 'image/png')
      loads.push(img.decode().then(() => ctx.drawImage(img, dx * 512, dy * 512)))
    }
    return Promise.all(loads).then(() => big.toDataURL('image/png'))
  }, { z, cx, cy })
  await writeFile(`${out}/z${z}.png`, Buffer.from(png.split(',')[1], 'base64'))
  console.log(`z${z}: ${Date.now() - t0} ms`)
}
await browser.close()
server.close()
