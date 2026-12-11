// Foto de cada lugar: la imagen principal de su artículo de Wikipedia (el de `source`), con su autor y licencia de
// Wikimedia Commons → src/data/photos.json. Solo licencias libres (CC BY, CC BY-SA, CC0, dominio público); se descartan
// escudos, banderas y mapas. La web enlaza la miniatura de upload.wikimedia.org (Wikimedia permite enlazarlas) y
// muestra el autor y la licencia con enlace a la página del archivo.
import { writeFileSync } from 'node:fs'
import { PLACES } from '../src/data/places.js'

const API = 'https://es.wikipedia.org/w/api.php'
const COMMONS = 'https://commons.wikimedia.org/w/api.php'
const UA = 'indalo-map-builder/0.1'
const WIDTH = 640
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms))

async function api(base, params) {
  const url = `${base}?${new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params })}`
  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } }).catch(() => null)
    const json = res?.ok ? await res.json().catch(() => null) : null
    if (json) return json
    console.log(`  ${res?.status ?? 'sin conexión'}, reintento en ${attempt * 10} s`)
    await sleep(attempt * 10000)
  }
  throw new Error('Wikipedia no responde')
}

const titleOf = (url) => decodeURIComponent(url.split('/wiki/')[1]).replace(/_/g, ' ')
const BAD_FILE = /escudo|bandera|coat.of.arms|flag|mapa|map\b|location|localiza|situaci|\.svg$/i
const FREE = /^(cc by(-sa)?( \d\.\d)?|cc0|public domain|dominio p[uú]blico|pd)/i
const clean = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

// 1) Imagen principal de cada artículo (de 50 en 50)
const byTitle = new Map()
for (const p of PLACES) {
  const t = titleOf(p.source)
  if (!byTitle.has(t)) byTitle.set(t, [])
  byTitle.get(t).push(p.id)
}
const titles = [...byTitle.keys()]
const fileOf = new Map() // título del artículo → nombre del archivo
for (let i = 0; i < titles.length; i += 50) {
  const batch = titles.slice(i, i + 50)
  const json = await api(API, { action: 'query', prop: 'pageimages', piprop: 'name', pilicense: 'free', redirects: '1', titles: batch.join('|') })
  // Los redirects y normalizaciones cambian el título: se deshace el camino para volver al de `source`
  const back = new Map()
  for (const r of [...(json.query.normalized ?? []), ...(json.query.redirects ?? [])]) back.set(r.to, back.get(r.from) ?? r.from)
  for (const page of json.query.pages) {
    if (!page.pageimage) continue
    fileOf.set(back.get(page.title) ?? page.title, page.pageimage)
  }
  await sleep(3000)
}
console.log('artículos con imagen:', fileOf.size, 'de', titles.length)

// 2) Autor, licencia y miniatura de cada archivo en Commons
const files = [...new Set([...fileOf.values()].filter((f) => !BAD_FILE.test(f)))]
const info = new Map()
for (let i = 0; i < files.length; i += 50) {
  const batch = files.slice(i, i + 50).map((f) => `File:${f}`)
  const json = await api(COMMONS, { action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: String(WIDTH), titles: batch.join('|') })
  for (const page of json.query.pages) {
    const ii = page.imageinfo?.[0]
    if (!ii) continue
    const m = ii.extmetadata ?? {}
    const license = clean(m.LicenseShortName?.value)
    if (!FREE.test(license)) { console.log('  licencia no libre, se descarta:', page.title, license); continue }
    info.set(page.title.replace(/^File:/, '').replace(/ /g, '_'), {
      src: ii.thumburl.split('?')[0], // sin los parámetros de seguimiento
      width: ii.thumbwidth,
      height: ii.thumbheight,
      page: ii.descriptionurl,
      author: clean(m.Artist?.value).slice(0, 80) || 'Wikimedia Commons',
      license,
      licenseUrl: m.LicenseUrl?.value ?? null,
    })
  }
  await sleep(3000)
}

const photos = {}
for (const [title, ids] of byTitle) {
  const file = fileOf.get(title)
  const data = file && info.get(file.replace(/ /g, '_'))
  if (!data) continue
  for (const id of ids) photos[id] = data
}
// Un mismo artículo sirve a varios lugares (p. ej. la Alcazaba y sus murallas): solo el primero lleva la foto
const seen = new Set()
for (const p of PLACES) {
  const f = photos[p.id]
  if (!f) continue
  if (seen.has(f.src)) delete photos[p.id]
  else seen.add(f.src)
}
writeFileSync(new URL('../src/data/photos.json', import.meta.url), JSON.stringify(photos, null, 1))
console.log('lugares con foto:', Object.keys(photos).length, 'de', PLACES.length)
