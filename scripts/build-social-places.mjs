// Imagen para compartir de cada lugar (1200×630) → public/social/<id>.jpg: el mapa centrado en el lugar y una cartela
// con su dibujo, su nombre y su época. Necesita el servidor de desarrollo: npm run dev -- --port 5180
// node scripts/build-social-places.mjs [base] [id…]
import { mkdirSync } from 'node:fs'
import { chromium } from 'file:///C:/Users/turri/Desktop/accesa/node_modules/playwright-core/index.mjs'
import { PLACES } from '../src/data/places.js'
import { BBOX } from '../render/area.js'

const BASE = process.argv[2] ?? 'http://localhost:5180'
const only = new Set(process.argv.slice(3))
const inCity = ([lon, lat]) => lon > BBOX.west && lon < BBOX.east && lat > BBOX.south && lat < BBOX.north
mkdirSync(new URL('../public/social/', import.meta.url), { recursive: true })

const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.addInitScript(() => localStorage.setItem('indalo:bienvenida', '1'))
await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
await page.waitForFunction(() => window.__indaloMap?.loaded())
await page.addStyleTag({ content: `.herramientas, .tiempo, .controles-extra, .maplibregl-control-container, .cabecera, .marca { display: none !important; }
  .marca.esta { display: block !important; }
  .cartela { position: absolute; left: 40px; bottom: 40px; z-index: 9; display: flex; align-items: center; gap: 20px; max-width: 760px;
    padding: 18px 32px 18px 22px; background: #fbf4e3; border: 3px solid #3a2d26; border-radius: 20px 24px 18px 22px; box-shadow: 4px 5px 0 rgba(58,45,38,.25); }
  .cartela img { flex: none; }
  .cartela h1 { margin: 0; font: 700 60px/1 Caveat, cursive; color: #b5532c; }
  .cartela p { margin: 6px 0 0; font: 500 23px/1.25 system-ui, sans-serif; color: #3a2d26; }
  .firma { position: absolute; right: 30px; top: 26px; z-index: 9; display: flex; align-items: center; gap: 10px; padding: 8px 18px 8px 12px;
    background: #fbf4e3; border: 2px solid #3a2d26; border-radius: 14px; font: 700 34px/1 Caveat, cursive; color: #3a2d26; }` })

for (const p of PLACES) {
  if (only.size && !only.has(p.id)) continue
  const zoom = inCity(p.coords) ? 16.2 : p.category === 'pueblo' ? 14.6 : 14
  await page.evaluate(({ p, zoom }) => {
    document.querySelectorAll('.cartela, .firma').forEach((e) => e.remove())
    document.querySelectorAll('.marca').forEach((m) => m.classList.toggle('esta', m.dataset.id === p.id))
    const m = window.__indaloMap
    // El lugar, arriba a la derecha de la cartela
    m.jumpTo({ center: p.coords, zoom, padding: { top: 0, bottom: 220, left: 420, right: 0 } })
    const d = document.createElement('div')
    d.className = 'cartela'
    d.innerHTML = (p.art ? `<img src="/art/${p.art}.svg" width="150" height="122" alt="">` : '') + `<div><h1></h1><p></p></div>`
    d.querySelector('h1').textContent = p.name.es
    d.querySelector('p').textContent = p.epoch.es
    const f = document.createElement('div')
    f.className = 'firma'
    f.innerHTML = '<img src="/indalo.svg" width="40" height="40" alt="">Indalo'
    document.body.append(d, f)
  }, { p, zoom })
  await page.waitForFunction(() => window.__indaloMap.areTilesLoaded(), null, { timeout: 60000 }).catch(() => console.log('  teselas lentas:', p.id))
  await page.waitForTimeout(700)
  await page.screenshot({ path: `public/social/${p.id}.jpg`, type: 'jpeg', quality: 78 })
  console.log(p.id)
}
await browser.close()
