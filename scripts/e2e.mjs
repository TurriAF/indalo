// Pruebas de extremo a extremo en Edge: arranca Vite, abre la web y la usa como una persona (ratón y teclado).
// npm run e2e   prueba la versión empaquetada (dist), la misma que se publica: npm run build antes
// npm run e2e -- --dev   prueba el servidor de desarrollo
import { createServer, preview } from 'vite'
import { chromium } from 'file:///C:/Users/turri/Desktop/accesa/node_modules/playwright-core/index.mjs'

const PORT = 5191
const dev = process.argv.includes('--dev')
const server = dev
  ? await (await createServer({ server: { port: PORT, strictPort: true }, logLevel: 'error' })).listen()
  : await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'error' })
console.log(dev ? '(servidor de desarrollo)' : '(versión empaquetada: dist)')
const browser = await chromium.launch({ channel: 'msedge' })
const BASE = `http://localhost:${PORT}`

let passed = 0, failed = 0
async function test(name, fn, { viewport = { width: 1280, height: 860 }, visited = true } = {}) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  // Por defecto, como alguien que ya ha visto la bienvenida
  if (visited) await context.addInitScript(() => localStorage.setItem('indalo:bienvenida', '1'))
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && !/404|Failed to load resource/.test(m.text()) && errors.push(m.text()))
  try {
    await fn(page)
    if (errors.length) throw new Error(`errores en la consola: ${errors.join(' | ')}`)
    passed++
    console.log(`  ✓ ${name}`)
  } catch (e) {
    failed++
    console.log(`  ✗ ${name}\n    ${e.message.split('\n')[0]}`)
  } finally {
    await context.close()
  }
}
const expect = (ok, msg) => { if (!ok) throw new Error(msg) }
const mapReady = (page) => page.waitForFunction(() => window.__indaloMap?.loaded() && window.__indaloMap.areTilesLoaded(), null, { timeout: 30000 })
async function axe(page) {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const r = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => `${v.id} (${v.nodes[0].target})`))
  expect(r.length === 0, `axe: ${r.join(', ')}`)
}

console.log('Indalo · pruebas en el navegador')

await test('el mapa carga sus teselas, también el detalle de z17', async (page) => {
  const detail = []
  page.on('response', (r) => r.url().includes('/tiles/17/') && r.ok() && detail.push(r.url()))
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.4672, 36.8381], zoom: 17.3 }))
  await mapReady(page)
  expect(detail.length > 0, 'no se cargan teselas de detalle en el centro')
  // En el campo no se piden: el mapa amplía la de z16
  const before = detail.length
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.55, 36.9], zoom: 17.3 }))
  await mapReady(page)
  expect(detail.length === before, 'se piden teselas de detalle en pleno campo')
})

await test('al alejarse se ve la provincia, y Mojácar tiene detalle pero la sierra no', async (page) => {
  const tiles = []
  page.on('response', (r) => r.url().includes('/tiles/') && r.ok() && tiles.push(r.url()))
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.35, 37.25], zoom: 9.3 }))
  await mapReady(page)
  const z = await page.evaluate(() => window.__indaloMap.getZoom())
  expect(z < 10, `no deja alejarse hasta la provincia (zoom ${z.toFixed(2)})`)
  expect(tiles.some((u) => /\/tiles\/(9|10)\//.test(u)), 'no se cargan las teselas de la provincia')
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-1.8505, 37.1415], zoom: 17.2 }))
  await mapReady(page)
  expect(tiles.some((u) => u.includes('/tiles/17/')), 'no hay detalle en el casco de Mojácar')
  const before = tiles.filter((u) => u.includes('/tiles/17/')).length
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.95, 37.10], zoom: 17.2 }))
  await mapReady(page)
  expect(tiles.filter((u) => u.includes('/tiles/17/')).length === before, 'se piden teselas de detalle en plena sierra')
})

await test('se abre la ficha de un lugar de la provincia desde su marcador', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.09842, 37.69102], zoom: 15 }))
  await mapReady(page)
  await page.locator('.marca[data-id="velez-blanco"]').click()
  await page.getByRole('heading', { name: /Vélez-Blanco/ }).first().waitFor({ timeout: 5000 })
})

await test('la ficha muestra la foto con su autor, el horario y cómo llegar', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro#lugar=refugios`)
  await mapReady(page)
  await page.getByRole('heading', { name: 'Refugios de la Guerra Civil' }).waitFor({ timeout: 5000 })
  const caption = await page.locator('.ficha-foto figcaption a').textContent()
  expect(/^Foto: .+ · (CC|PD|Public)/.test(caption), `pie de foto inesperado: ${caption}`)
  expect(await page.locator('.visita dd').first().textContent().then((t) => /mar–sáb/.test(t)), 'no se lee el horario')
  const href = await page.getByRole('link', { name: 'Cómo llegar' }).getAttribute('href')
  expect(href.includes('osrm_foot'), 'en la ciudad, cómo llegar debería ser andando')
  await axe(page)
})

await test('la bienvenida sale la primera vez y deja el foco en la barra al cerrarla', async (page) => {
  await page.goto(`${BASE}/?cielo=claro`)
  await page.getByRole('heading', { name: 'Almería, dibujada a mano' }).waitFor()
  await axe(page)
  await page.getByRole('button', { name: 'Explorar por mi cuenta' }).click()
  expect(await page.locator('.bienvenida').count() === 0, 'la bienvenida no se cierra')
  expect(await page.evaluate(() => document.activeElement.textContent.trim()) === 'Lugares', 'el foco no vuelve a «Lugares»')
  await page.reload()
  await page.waitForTimeout(800)
  expect(await page.locator('.bienvenida').count() === 0, 'la bienvenida vuelve a salir')
}, { visited: false })

await test('pulsar un monumento abre su ficha; Esc la cierra y devuelve el foco', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  const marker = page.getByRole('button', { name: /Alcazaba/ }).first()
  await marker.click()
  await page.getByRole('heading', { level: 2, name: /Alcazaba/ }).waitFor()
  expect(page.url().includes('#lugar=alcazaba'), 'el enlace no cambia')
  await axe(page)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  expect(await page.locator('.ficha').count() === 0, 'la ficha no se cierra')
  expect(await page.evaluate(() => document.activeElement.dataset.id) === 'alcazaba', 'el foco no vuelve al monumento')
})

await test('la lista de lugares funciona solo con teclado', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.getByRole('button', { name: 'Lugares' }).focus()
  await page.keyboard.press('Enter')
  await page.locator('.lista').waitFor()
  await axe(page)
  const item = page.locator('.lista button', { hasText: 'Catedral' }).first()
  await item.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('heading', { level: 2, name: /Catedral/ }).waitFor()
})

await test('el paseo avanza parada a parada', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.getByRole('button', { name: 'Rutas', exact: true }).click()
  await page.getByRole('button', { name: /Empezar/ }).click()
  await page.getByRole('heading', { level: 2, name: /Alcazaba/ }).waitFor()
  await page.getByRole('button', { name: /Siguiente/ }).click()
  await page.getByRole('heading', { level: 2, name: /Plaza Vieja/ }).waitFor()
  await axe(page)
})

await test('se elige una ruta en coche por la provincia y avanza por carretera', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.getByRole('button', { name: 'Rutas', exact: true }).click()
  await page.getByRole('button', { name: /La costa de Cabo de Gata/ }).click()
  await page.getByRole('heading', { level: 2, name: 'La costa de Cabo de Gata' }).waitFor()
  expect(await page.locator('.paseo-cifras').textContent().then((t) => /en coche/.test(t)), 'no dice que es en coche')
  await axe(page)
  await page.getByRole('button', { name: /Empezar/ }).click()
  await page.getByRole('heading', { level: 2, name: /Salinas/ }).waitFor()
  expect(await page.getByRole('button', { name: /Siguiente/ }).textContent().then((t) => /Faro.*km.*en coche/.test(t)), 'el tramo no da km y tiempo en coche')
  const pts = await page.evaluate(() => window.__indaloMap.getSource('paseo').serialize().data.features.length)
  expect(pts === 6, `la línea no es la de Cabo de Gata (${pts} tramos)`)
})

await test('la búsqueda encuentra un pueblo y abre su ficha', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.keyboard.press('/')
  await page.keyboard.type('roquetas')
  await page.getByRole('option').first().waitFor()
  await page.keyboard.press('Enter')
  await page.getByRole('heading', { level: 2, name: 'Roquetas de Mar' }).waitFor()
})

await test('?hora= cambia la luz y el botón de luz la fuerza', async (page) => {
  await page.goto(`${BASE}/?hora=22:30&cielo=claro`)
  await mapReady(page)
  expect(await page.evaluate(() => document.body.dataset.luz) === 'noche', 'a las 22:30 no es de noche')
  await page.getByRole('button', { name: /^Luz del mapa/ }).click()
  expect(await page.evaluate(() => document.body.dataset.luz) === 'dia', 'el botón no pasa a «día»')
})

await test('los servicios se encienden en el mapa y se listan los cercanos', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.getByRole('button', { name: 'Servicios' }).click()
  await page.getByRole('button', { name: /Farmacias/ }).click()
  await page.locator('.servicios-cerca li').first().waitFor()
  expect(await page.evaluate(() => JSON.stringify(window.__indaloMap.getFilter('servicios')).includes('farmacia')), 'la capa no filtra farmacias')
  // Las capas de puntos necesitan el worker de MapLibre: si no carga, no se dibuja nada
  await page.waitForFunction(() => window.__indaloMap.queryRenderedFeatures({ layers: ['servicios'] }).length > 0, null, { timeout: 10000 })
  await axe(page)
})

await test('la ayuda se abre con ? y lista los atajos', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.keyboard.press('?')
  await page.getByRole('heading', { name: '¿Qué estoy viendo?' }).waitFor()
  expect(await page.locator('.teclas kbd').count() >= 8, 'faltan atajos')
  await axe(page)
})

await test('la agenda marca la fiesta del día en el mapa', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro&fecha=2026-12-26`)
  await mapReady(page)
  expect(await page.locator('.marca-evento').count() === 1, 'no hay banderín del Día del Pendón')
  await page.locator('.tiempo-boton').click()
  await page.locator('.agenda li.hoy', { hasText: 'Día del Pendón' }).waitFor()
  await axe(page)
})

await test('el cielo de tormenta y el sonido se encienden sin errores', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=tormenta`)
  await mapReady(page)
  expect(await page.locator('.cielo-tormenta canvas').count() === 1, 'no hay cielo de tormenta')
  const sound = page.getByRole('button', { name: 'Sonido de la ciudad' })
  await sound.click()
  expect(await sound.getAttribute('aria-pressed') === 'true', 'el sonido no se enciende')
  await page.keyboard.press('m')
  expect(await sound.getAttribute('aria-pressed') === 'false', 'la tecla M no lo apaga')
})

await test('el pasaporte marca un lugar visitado y lo cuenta en la lista', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro#lugar=monsul`)
  await mapReady(page)
  const been = page.getByRole('button', { name: 'He estado aquí' })
  await been.click()
  expect(await been.getAttribute('aria-pressed') === 'true', 'el botón no queda pulsado')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Lugares' }).click()
  expect(await page.locator('.pasaporte').textContent().then((t) => /has visitado 1 de \d+/.test(t)), 'la lista no cuenta el visitado')
  expect(await page.locator('.marca.visitada').count() === 1, 'el marcador no lleva el sello')
  await page.reload()
  await mapReady(page)
  expect(await page.locator('.marca.visitada').count() === 1, 'el pasaporte no se guarda al recargar')
  await axe(page)
})

await test('Almería de cine sale en la ficha y en la lista, y la ficha se puede compartir', async (page) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto(`${BASE}/?hora=12:00&cielo=claro#lugar=desierto-tabernas`)
  await mapReady(page)
  expect(await page.locator('.cine li').count() >= 3, 'la ficha no lista películas')
  await page.evaluate(() => { delete Navigator.prototype.share })
  await page.getByRole('button', { name: 'Compartir' }).click()
  await page.getByText('Enlace copiado').first().waitFor({ timeout: 3000 })
  expect((await page.evaluate(() => navigator.clipboard.readText())).endsWith('/lugar/desierto-tabernas/'), 'no copia el enlace de su página')
  const res = await page.request.get(`${BASE}/lugar/desierto-tabernas/`)
  expect(res.ok() && (await res.text()).includes('/social/desierto-tabernas.jpg'), 'la página para compartir no lleva su imagen')
})

await test('senderos y miradores se encienden en los servicios', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.11, 36.76], zoom: 12 }))
  await page.getByRole('button', { name: 'Servicios' }).click()
  await page.getByRole('button', { name: /Senderos señalizados/ }).click()
  await page.getByRole('button', { name: /Miradores/ }).click()
  await page.waitForFunction(() => window.__indaloMap.getLayer('senderos'), null, { timeout: 8000 })
  expect(await page.locator('.servicios-cerca li').count() > 0, 'no lista senderos ni miradores cercanos')
})

await test('el tiempo sigue a la zona que mira el mapa', async (page) => {
  const asked = []
  await page.route('https://api.open-meteo.com/**', (r) => {
    asked.push(r.request().url())
    r.fulfill({ json: { current: { temperature_2m: 7, weather_code: 0, is_day: 1, wind_speed_10m: 4 }, daily: { sunrise: ['2026-12-11T08:10'], sunset: ['2026-12-11T17:50'] } } })
  })
  await page.route('https://marine-api.open-meteo.com/**', (r) => r.fulfill({ json: { current: { wave_height: 0.4, sea_surface_temperature: 17 } } }))
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await mapReady(page)
  await page.evaluate(() => window.__indaloMap.jumpTo({ center: [-2.09, 37.69], zoom: 13 }))
  await page.getByText('· Vélez-Blanco').waitFor({ timeout: 5000 })
  expect(asked.some((u) => u.includes('latitude=37.69142')), 'no pide el tiempo de Los Vélez')
  expect(await page.getByRole('region', { name: 'Tiempo ahora en Vélez-Blanco' }).count() === 1, 'la etiqueta no dice la zona')
})

await test('se puede guardar la zona y abrirla sin conexión', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro`)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload() // ya con el service worker al mando
  await mapReady(page)
  await page.getByRole('button', { name: 'Guardar esta zona para verla sin conexión' }).click()
  await page.getByText(/Zona guardada/).waitFor({ timeout: 60000 })
  await page.context().setOffline(true)
  await page.reload()
  await mapReady(page)
  expect(await page.locator('.marca').count() > 10, 'sin conexión no se abre el mapa')
  await page.context().setOffline(false)
})

await test('en el móvil la barra cabe entera y la ficha es una hoja inferior', async (page) => {
  await page.goto(`${BASE}/?hora=12:00&cielo=claro#lugar=catedral`)
  await mapReady(page)
  const bar = await page.locator('.herramientas').boundingBox()
  expect(bar.x >= 0 && bar.x + bar.width <= 375, 'la barra se sale de la pantalla')
  const sheet = await page.locator('.ficha').boundingBox()
  expect(Math.round(sheet.y + sheet.height) >= 811, 'la ficha no está abajo')
  await axe(page)
}, { viewport: { width: 375, height: 812 } })

await browser.close()
await (server.close?.() ?? server.httpServer?.close())
console.log(`\n${passed} correctas, ${failed} fallidas`)
process.exit(failed ? 1 : 0)
