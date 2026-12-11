// Indalo sin conexión. Guarda la web y lo que vas viendo del mapa para poder abrirlo sin cobertura:
// - la página: primero la red; sin red, la última guardada
// - /assets (con huella en el nombre): una vez guardados, no cambian
// - teselas, dibujos y datos: lo guardado al momento, y por detrás se renueva
// Lo que no es de esta web (el tiempo, las fotos de Wikimedia…) no se toca.
const APP = 'indalo-app-v1'
const MAP = 'indalo-mapa-v1'
const MAX_MAP = 6000 // teselas y demás; al pasarse se borran las más antiguas

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(APP).then((c) => c.addAll(['/', '/manifest.webmanifest', '/indalo.svg', '/tiles/available.json'])))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('indalo-') && k !== APP && k !== MAP).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})

async function trim() {
  const c = await caches.open(MAP)
  const keys = await c.keys()
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_MAP))) await c.delete(k)
}
let trimTimer = null

async function fromMap(req, event) {
  const c = await caches.open(MAP)
  const hit = await c.match(req)
  const update = fetch(req).then((res) => {
    if (res.ok) {
      c.put(req, res.clone())
      clearTimeout(trimTimer)
      trimTimer = setTimeout(trim, 5000)
    }
    return res
  })
  if (hit) { event.waitUntil(update.catch(() => {})); return hit }
  return update
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin) return
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok && url.pathname === '/') caches.open(APP).then((c) => c.put('/', res.clone()))
      return res
    }).catch(async () => (await caches.match(req)) ?? caches.match('/')))
    return
  }
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(caches.match(req).then((hit) => hit ?? fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(APP).then((c) => c.put(req, copy)) }
      return res
    })))
    return
  }
  if (/^\/(tiles|art|social)\/|\.(svg|png|json|webmanifest)$/.test(url.pathname)) e.respondWith(fromMap(req, e))
})
