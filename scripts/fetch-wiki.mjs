// Descarga de Wikipedia en español el texto y las coordenadas de los artículos de los lugares de la provincia,
// para escribir y comprobar las fichas: data/wiki/{id}.json (no se publica). Con pausas, por el límite de uso.
import { writeFile, readFile } from 'node:fs/promises'

export const ARTICLES = {
  'faro-cabo-gata': 'Faro de Cabo de Gata', monsul: 'Playa de Mónsul', genoveses: 'Playa de los Genoveses',
  'san-jose': 'San José (Almería)', rodalquilar: 'Rodalquilar', salinas: 'Salinas de Cabo de Gata', nijar: 'Níjar',
  'isleta-moro': 'La Isleta del Moro', 'cala-san-pedro': 'Cala de San Pedro', 'vela-blanca': 'Torre de la Vela Blanca',
  mojacar: 'Mojácar', garrucha: 'Garrucha (Almería)', vera: 'Vera (Almería)', 'castillo-cuevas': 'Castillo de Cuevas del Almanzora',
  'castillo-carboneras': 'Castillo de San Andrés (Carboneras)', 'geoda-pulpi': 'Geoda de Pulpí', villaricos: 'Villaricos',
  'huercal-overa': 'Huércal-Overa', 'desierto-tabernas': 'Desierto de Tabernas', 'castillo-tabernas': 'Castillo de Tabernas',
  'plataforma-solar': 'Plataforma Solar de Almería', 'velez-blanco': 'Castillo de Vélez-Blanco', letreros: 'Cueva de los Letreros',
  'velez-rubio': 'Vélez-Rubio', 'sierra-maria': 'Parque natural de Sierra María-Los Vélez', 'calar-alto': 'Observatorio de Calar Alto',
  macael: 'Macael', purchena: 'Purchena', seron: 'Serón', albox: 'Albox', 'karst-sorbas': 'Karst en Yesos de Sorbas',
  sorbas: 'Sorbas', millares: 'Los Millares', laujar: 'Laujar de Andarax', alhama: 'Alhama de Almería', ohanes: 'Ohanes',
  fondon: 'Fondón', 'el-ejido': 'El Ejido', adra: 'Adra', perdigones: 'Torre de los Perdigones (Adra)', berja: 'Berja',
  'punta-entinas': 'Reserva natural Punta Entinas-Sabinar', almerimar: 'Almerimar', finana: 'Alcazaba de Fiñana', abla: 'Abla',
  'cabo-gata': 'Parque natural del Cabo de Gata-Níjar', minihollywood: 'Oasys MiniHollywood', carboneras: 'Carboneras',
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const UA = { 'User-Agent': 'indalo-map-builder/0.1' }
const only = process.argv.slice(2)
for (const [id, title] of Object.entries(ARTICLES)) {
  if (only.length && !only.includes(id)) continue
  const file = new URL(`../data/wiki/${id}.json`, import.meta.url)
  if (!only.length && (await readFile(file).catch(() => null))) continue
  const url = 'https://es.wikipedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1', titles: title,
    prop: 'extracts|coordinates', explaintext: '1', exsectionformat: 'plain',
  })
  let data = null
  for (let i = 0; !data && i < 6; i++) {
    const text = await (await fetch(url, { headers: UA })).text()
    try { data = JSON.parse(text) } catch { console.log('  límite de Wikipedia, espero', 30 * (i + 1), 's'); await wait(30000 * (i + 1)) }
  }
  const page = data?.query?.pages?.[0]
  if (!page || page.missing) { console.log('✗', id, title); await wait(6000); continue }
  await writeFile(file, JSON.stringify({ title: page.title, coords: page.coordinates?.[0] ?? null, text: page.extract }))
  console.log('✓', id, page.title, page.coordinates?.[0] ? `${page.coordinates[0].lon.toFixed(4)},${page.coordinates[0].lat.toFixed(4)}` : 'sin coordenadas', (page.extract ?? '').length, 'car.')
  await wait(6000)
}
