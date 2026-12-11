import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { TOURS, travelMinutes } from './data/tour.js'
import { placeById } from './data/places.js'
import { legsOf } from './mapLayers.js'

export const km = (m, lang) => (m / 1000).toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES', { maximumFractionDigits: 1 })
const distance = (m, lang) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${km(m, lang)} km`)
const totalOf = (tour) => legsOf(tour.id).reduce((s, l) => s + l.metres, 0)
// Duración redondeada: de 5 en 5 minutos; a partir de dos horas, en horas y medias horas
function duration(tour, t) {
  const min = travelMinutes(tour.mode, totalOf(tour))
  return min < 120 ? `${Math.max(5, Math.round(min / 5) * 5)} min` : `${(Math.round(min / 30) / 2).toLocaleString()} h`
}

// Tarjeta de las rutas: se elige una y se ve su presentación
export function TourIntro({ tour, lang, t, onPick, onStart, onClose }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [])
  const total = totalOf(tour)
  return (
    <aside className="panel ficha paseo-intro" aria-labelledby="paseo-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={t.close}>×</button>
      <p className="ficha-meta" id="rutas-titulo">{t.toursTitle}</p>
      <ul className="rutas" aria-labelledby="rutas-titulo">
        {TOURS.map((r) => (
          <li key={r.id}>
            <button type="button" aria-pressed={r.id === tour.id} onClick={() => onPick(r.id)}>
              <span>{r.text[lang].title}</span>
              <small>{r.mode === 'car' ? t.byCar : t.onFoot}</small>
            </button>
          </li>
        ))}
      </ul>
      <h2 id="paseo-titulo" ref={heading} tabIndex={-1}>{tour.text[lang].title}</h2>
      <p>{tour.text[lang].intro}</p>
      <p className="paseo-cifras">
        <span><strong>{tour.stops.length}</strong> {t.stops}</span>
        <span><strong>{km(total, lang)}</strong> km</span>
        <span><strong>{duration(tour, t)}</strong> {tour.mode === 'car' ? t.driving : t.walking}</span>
      </p>
      <ol className="paseo-paradas">
        {tour.stops.map((id) => <li key={id}>{placeById(id).name[lang]}</li>)}
      </ol>
      {tour.mode === 'car' && <p className="paseo-nota">{t.carNote}</p>}
      <button type="button" className="boton" onClick={onStart}>{t.startTour}</button>
    </aside>
  )
}

// Barra de la ruta dentro de la ficha: parada actual, anterior y siguiente
export function TourBar({ tour, step, lang, t, onGo, onExit }) {
  const stops = tour.stops
  const next = stops[step + 1] && placeById(stops[step + 1])
  const prev = stops[step - 1] && placeById(stops[step - 1])
  const leg = legsOf(tour.id)[step]
  const current = placeById(stops[step])
  return (
    <div className="paseo-barra">
      <p className="paseo-progreso" aria-live="polite">
        <span className="sr-only">{tour.text[lang].title}. </span>
        {t.stopOf(step + 1, stops.length)}<span className="sr-only">: {current.name[lang]}</span>
      </p>
      <ol className="paseo-puntos" aria-hidden="true">
        {stops.map((id, i) => <li key={id} className={i < step ? 'hecho' : i === step ? 'actual' : ''} />)}
      </ol>
      <div className="paseo-botones">
        <button type="button" className="boton-suave" disabled={!prev} onClick={() => onGo(step - 1)}>← {t.prev}</button>
        {next ? (
          <button type="button" className="boton" onClick={() => onGo(step + 1)}>
            {t.next} →<small>{next.name[lang]} · {distance(leg.metres, lang)}, {travelMinutes(tour.mode, leg.metres)} min{tour.mode === 'car' ? ` ${t.driving}` : ''}</small>
          </button>
        ) : (
          <button type="button" className="boton" onClick={onExit}>{t.finishTour}</button>
        )}
      </div>
    </div>
  )
}

// Números de las paradas sobre el mapa, mientras dura la ruta
export function TourStops({ map, stops, active, step, onGo }) {
  const markers = useRef([])
  const go = useRef(onGo)
  go.current = onGo
  useEffect(() => {
    if (!map || !active) return
    markers.current = stops.map((id, i) => {
      const el = document.createElement('div')
      el.className = 'parada'
      el.textContent = String(i + 1)
      el.setAttribute('aria-hidden', 'true')
      el.addEventListener('click', () => go.current(i))
      const art = Boolean(placeById(id).art)
      return new maplibregl.Marker({ element: el, anchor: 'center', offset: art ? [-30, -12] : [-16, -14] }).setLngLat(placeById(id).coords).addTo(map)
    })
    return () => { markers.current.forEach((m) => m.remove()); markers.current = [] }
  }, [map, active, stops])
  useEffect(() => {
    markers.current.forEach((m, i) => m.getElement().classList.toggle('actual', i === step))
  }, [step, active, stops])
  return null
}
