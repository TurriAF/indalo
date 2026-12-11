// Consulta a Overpass con reintentos (el servidor público se satura a menudo) y caché en disco:
// si el archivo ya existe se usa tal cual, así un script interrumpido sigue por donde iba.
import { readFile, writeFile } from 'node:fs/promises'

const SERVER = 'https://overpass-api.de/api/interpreter'
const wait = (s) => new Promise((ok) => setTimeout(ok, s * 1000))

export async function overpass(query, file, { label = '', tries = 30 } = {}) {
  const cached = await readFile(file, 'utf8').catch(() => null)
  if (cached) return { json: JSON.parse(cached), cached: true }
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(SERVER, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'indalo-map-builder/0.1' },
      body: 'data=' + encodeURIComponent(query),
      signal: AbortSignal.timeout(150000), // si el servidor se queda colgado, se reintenta
    }).catch((err) => ({ ok: false, status: 'sin conexión', text: async () => String(err) }))
    const text = await res.text().catch(() => '')
    let json = null
    if (res.ok) { try { json = JSON.parse(text) } catch { json = null } }
    if (json?.remark?.includes('runtime error')) json = null
    if (json) {
      await writeFile(file, text)
      return { json, cached: false }
    }
    if (attempt >= tries) throw new Error(`Overpass ${res.status} ${label}: ${text.slice(0, 120)}`)
    const pause = Math.min(60, 10 * attempt)
    console.log(`  ${label} Overpass ${res.status} ${text.slice(0, 60).replace(/\s+/g, ' ')} → reintento en ${pause} s`)
    await wait(pause)
  }
}
export { wait }
