import { useEffect, useMemo } from 'react'
import * as maplibregl from 'maplibre-gl'
import { agendaFor } from './data/agenda.js'
import { placeById } from './data/places.js'
import { madridOffset } from './sun.js'

// Día de hoy en Almería ('YYYY-MM-DD'); ?fecha=2026-12-26 lo fuerza para probar
export function almeriaToday(now = new Date(), search = location.search) {
  const forced = new URLSearchParams(search).get('fecha')
  if (/^\d{4}-\d{2}-\d{2}$/.test(forced ?? '')) return forced
  return new Date(now.getTime() + madridOffset(now) * 60000).toISOString().slice(0, 10)
}

export function useAgenda() {
  const today = almeriaToday()
  return useMemo(() => agendaFor(today), [today])
}

export const eventCoords = (ev) => ev.coords ?? placeById(ev.place)?.coords ?? null

const dayLabel = (iso, lang) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' })
export function whenLabel(ev, lang, t) {
  if (!ev.from) return `${ev.approx[lang]} · ${t.datesTbc}`
  const range = ev.from === ev.to ? dayLabel(ev.from, lang) : `${dayLabel(ev.from, lang)} – ${dayLabel(ev.to, lang)}`
  if (ev.inDays === 1) return `${t.tomorrow} · ${range}`
  return ev.inDays ? `${t.inDays(ev.inDays)} · ${range}` : `${t.today} · ${range}`
}

let popup = null
export function showEvent(map, ev, lang, t) {
  const coords = eventCoords(ev)
  if (!map || !coords) return
  popup?.remove()
  const el = document.createElement('div')
  const h = document.createElement('strong')
  h.textContent = ev.name[lang]
  const when = document.createElement('span')
  when.className = 'evento-cuando'
  when.textContent = whenLabel(ev, lang, t)
  const p = document.createElement('p')
  p.textContent = ev.text[lang]
  el.append(h, when, p)
  popup = new maplibregl.Popup({ offset: 18, className: 'popup-evento', maxWidth: '280px' }).setLngLat(coords).setDOMContent(el).addTo(map)
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // El punto queda algo por debajo del centro para que la ficha quepa encima
  const camera = { center: coords, zoom: Math.max(map.getZoom(), 15.5), offset: [0, 90] }
  reduce ? map.jumpTo(camera) : map.flyTo({ ...camera, duration: 1300 })
}

// Lista para el panel «Hoy en Almería»
export function AgendaList({ agenda, lang, t, onGo }) {
  const items = [...agenda.now, ...agenda.next.slice(0, 4), ...agenda.pending]
  return (
    <div className="agenda">
      <h3>{t.agendaTitle}</h3>
      {items.length === 0 ? <p className="agenda-vacia">{t.agendaEmpty}</p> : (
        <ul>
          {items.map((ev) => {
            const content = <><span className="evento-nombre">{ev.name[lang]}</span><span className="evento-cuando">{whenLabel(ev, lang, t)}</span></>
            return (
              <li key={ev.id} className={agenda.now.includes(ev) ? 'hoy' : ''}>
                {eventCoords(ev) ? <button type="button" onClick={() => onGo(ev)}>{content}</button> : <div>{content}</div>}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

// Banderines en el mapa para lo que se celebra hoy
export function AgendaPins({ map, agenda, lang, t }) {
  useEffect(() => {
    if (!map) return
    const markers = agenda.now.filter(eventCoords).map((ev) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'marca-evento'
      btn.setAttribute('aria-label', t.eventToday(ev.name[lang]))
      btn.innerHTML = '<svg viewBox="0 0 28 36" width="28" height="36" aria-hidden="true"><path d="M5 34V4" stroke="#3a2d26" stroke-width="2.2" stroke-linecap="round"/><path d="M6 5h17l-4 5.5 4 5.5H6z" fill="#d9467a" stroke="#3a2d26" stroke-width="1.8" stroke-linejoin="round"/></svg>'
      btn.addEventListener('click', (e) => { e.stopPropagation(); showEvent(map, ev, lang, t) })
      return new maplibregl.Marker({ element: btn, anchor: 'bottom-left', offset: [-5, 0] }).setLngLat(eventCoords(ev)).addTo(map)
    })
    return () => markers.forEach((m) => m.remove())
  }, [map, agenda, lang, t])
  return null
}
