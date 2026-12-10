// Imagen para compartir (1200×630) y el icono de iPhone (180×180), sacados del propio mapa.
// Necesita el servidor de desarrollo en marcha: npm run dev -- --port 5180
import { chromium } from 'file:///C:/Users/turri/Desktop/accesa/node_modules/playwright-core/index.mjs'

const BASE = process.argv[2] ?? 'http://localhost:5180'
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.addInitScript(() => localStorage.setItem('indalo:bienvenida', '1'))
await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
await page.waitForFunction(() => window.__indaloMap?.loaded())
await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.4655, 36.8378], zoom: 15.6 }))
await page.waitForFunction(() => window.__indaloMap.areTilesLoaded(), null, { timeout: 30000 })
// Solo el mapa y una cartela con el nombre
await page.addStyleTag({ content: `.herramientas, .tiempo, .controles-extra, .maplibregl-control-container, .cabecera { display: none !important; }
  .cartela { position: absolute; left: 50%; bottom: 44px; transform: translateX(-50%); z-index: 9; display: flex; align-items: center; gap: 18px;
    padding: 16px 30px 16px 20px; background: #fbf4e3; border: 3px solid #3a2d26; border-radius: 20px 24px 18px 22px; box-shadow: 4px 5px 0 rgba(58,45,38,.25); }
  .cartela h1 { margin: 0; font: 700 64px/1 Caveat, cursive; color: #b5532c; }
  .cartela p { margin: 4px 0 0; font: 500 24px/1.2 system-ui, sans-serif; color: #3a2d26; }` })
await page.evaluate(() => {
  const d = document.createElement('div')
  d.className = 'cartela'
  d.innerHTML = '<img src="/indalo.svg" width="78" height="78" alt=""><div><h1>Indalo</h1><p>Almería y su tierra, dibujadas a mano</p></div>'
  document.body.append(d)
})
await page.waitForTimeout(1200)
await page.screenshot({ path: 'public/social.jpg', type: 'jpeg', quality: 86 })

// Icono: el indalo sobre papel
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<body style="margin:0;display:grid;place-items:center;width:180px;height:180px;background:#f3e9d2"><img src="${BASE}/indalo.svg" width="132" height="132"></body>`)
await page.waitForTimeout(400)
await page.screenshot({ path: 'public/apple-touch-icon.png' })
await browser.close()
console.log('public/social.jpg y public/apple-touch-icon.png')
