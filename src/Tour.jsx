import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { TOUR, TOUR_TEXT, walkMinutes } from './data/tour.js'
import { placeById } from './data/places.js'
import route from './data/tourRoute.json'

const TOTAL_M = route.legs.reduce((s, l) => s + l.metres, 0)
export const km = (m, lang) => (m / 1000).toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES', { maximumFractionDigits: 1 })
const distance = (m, lang) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${km(m, lang)} km`)

// Tarjeta de presentación del paseo
export function TourIntro({ lang, t, onStart, onClose }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <aside className="panel ficha paseo-intro" aria-labelledby="paseo-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={t.close}>×</button>
      <p className="ficha-meta">{t.tourKind}</p>
      <h2 id="paseo-titulo" ref={heading} tabIndex={-1}>{TOUR_TEXT[lang].title}</h2>
      <p>{TOUR_TEXT[lang].intro}</p>
      <p className="paseo-cifras">
        <span><strong>{TOUR.length}</strong> {t.stops}</span>
        <span><strong>{km(TOTAL_M, lang)}</strong> km</span>
        <span><strong>{Math.round(walkMinutes(TOTAL_M) / 5) * 5}</strong> min {t.walking}</span>
      </p>
      <ol className="paseo-paradas">
        {TOUR.map((id) => <li key={id}>{placeById(id).name[lang]}</li>)}
      </ol>
      <button type="button" className="boton" onClick={onStart}>{t.startTour}</button>
    </aside>
  )
}

// Barra del paseo dentro de la ficha: parada actual, anterior y siguiente
export function TourBar({ step, lang, t, onGo, onExit }) {
  const next = TOUR[step + 1] && placeById(TOUR[step + 1])
  const prev = TOUR[step - 1] && placeById(TOUR[step - 1])
  const leg = route.legs[step]
  const current = placeById(TOUR[step])
  return (
    <div className="paseo-barra">
      <p className="paseo-progreso" aria-live="polite">
        <span className="sr-only">{TOUR_TEXT[lang].title}. </span>
        {t.stopOf(step + 1, TOUR.length)}<span className="sr-only">: {current.name[lang]}</span>
      </p>
      <ol className="paseo-puntos" aria-hidden="true">
        {TOUR.map((id, i) => <li key={id} className={i < step ? 'hecho' : i === step ? 'actual' : ''} />)}
      </ol>
      <div className="paseo-botones">
        <button type="button" className="boton-suave" disabled={!prev} onClick={() => onGo(step - 1)}>← {t.prev}</button>
        {next ? (
          <button type="button" className="boton" onClick={() => onGo(step + 1)}>
            {t.next} →<small>{next.name[lang]} · {distance(leg.metres, lang)}, {walkMinutes(leg.metres)} min</small>
          </button>
        ) : (
          <button type="button" className="boton" onClick={onExit}>{t.finishTour}</button>
        )}
      </div>
    </div>
  )
}

// Números de las paradas sobre el mapa, mientras dura el paseo
export function TourStops({ map, active, step, lang, onGo }) {
  const markers = useRef([])
  const go = useRef(onGo)
  go.current = onGo
  useEffect(() => {
    if (!map || !active) return
    markers.current = TOUR.map((id, i) => {
      const el = document.createElement('div')
      el.className = 'parada'
      el.textContent = String(i + 1)
      el.setAttribute('aria-hidden', 'true')
      el.addEventListener('click', () => go.current(i))
      const art = Boolean(placeById(id).art)
      return new maplibregl.Marker({ element: el, anchor: 'center', offset: art ? [-30, -12] : [-16, -14] }).setLngLat(placeById(id).coords).addTo(map)
    })
    return () => { markers.current.forEach((m) => m.remove()); markers.current = [] }
  }, [map, active])
  useEffect(() => {
    markers.current.forEach((m, i) => m.getElement().classList.toggle('actual', i === step))
  }, [step, active])
  return null
}
