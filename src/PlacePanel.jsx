import { useEffect, useRef, useState } from 'react'
import { CATEGORIES } from './data/places.js'
import photos from './data/photos.json'
import hours from './data/hours.json'
import { readableHours } from './openingHours.js'
import { BBOX } from '../render/area.js'
import { useVisited, toggleVisited } from './passport.js'
import { CINE } from './data/cine.js'

const inCity = ([lon, lat]) => lon > BBOX.west && lon < BBOX.east && lat > BBOX.south && lat < BBOX.north

// `tour`: barra del paseo guiado (opcional), que va arriba de la ficha
export default function PlacePanel({ place, lang, t, onClose, tour }) {
  const heading = useRef(null)
  const panel = useRef(null)
  // Si se llega desde los botones del paseo, el foco se queda en ellos (la barra anuncia la parada)
  useEffect(() => {
    if (!panel.current?.contains(document.activeElement)) heading.current?.focus()
    panel.current?.scrollTo?.({ top: 0 })
  }, [place.id])

  const [lon, lat] = place.coords
  // En la zona de Almería, la ruta andando; en el resto de la provincia, en coche
  const engine = inCity(place.coords) ? 'fossgis_osrm_foot' : 'fossgis_osrm_car'
  const directions = `https://www.openstreetmap.org/directions?engine=${engine}&route=%3B${lat}%2C${lon}`
  const photo = photos[place.id]
  const visit = hours[place.id]
  const been = useVisited().has(place.id)
  const films = CINE[place.id]
  // Compartir: el enlace a su página (/lugar/<id>/), que lleva su propia imagen
  const [copied, setCopied] = useState(false)
  useEffect(() => setCopied(false), [place.id])
  const share = async () => {
    const url = `${location.origin}/lugar/${place.id}/`
    if (navigator.share) {
      try { await navigator.share({ title: place.name[lang], url }) } catch { /* cancelado */ }
      return
    }
    try { await navigator.clipboard.writeText(url); setCopied(true) } catch { prompt(t.shareCopy, url) }
  }
  return (
    <aside ref={panel} className="panel ficha" aria-labelledby="ficha-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={tour ? t.exitTour : t.close}>×</button>
      {tour}
      {place.art && <img className="ficha-arte" src={`/art/${place.art}.svg`} alt="" width="160" height="130" />}
      <p className="ficha-meta">{CATEGORIES[place.category][lang]} · {place.epoch[lang]}</p>
      <h2 id="ficha-titulo" ref={heading} tabIndex={-1}>{place.name[lang]}</h2>
      {place.text[lang].map((para, i) => <p key={i}>{para}</p>)}
      {photo && (
        <figure className="ficha-foto">
          <img src={photo.src} alt="" width={photo.width} height={photo.height} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
          <figcaption><a href={photo.page} target="_blank" rel="noreferrer">{t.photoBy(photo.author, photo.license)}</a></figcaption>
        </figure>
      )}
      {films && (
        <div className="cine">
          <strong>{t.filmsTitle}</strong>
          <ul>
            {films.map((f) => (
              <li key={f.title.es}>
                <a href={f.source} target="_blank" rel="noreferrer"><cite>{f.title[lang]}</cite> ({f.year})</a>. {f.note[lang]}
              </li>
            ))}
          </ul>
        </div>
      )}
      {visit && (
        <div className="visita">
          <strong>{t.visit}</strong>
          <dl>
            {visit.hours && <><dt>{t.hours}</dt><dd>{readableHours(visit.hours, lang)}</dd></>}
            {visit.fee && <><dt>{t.entry}</dt><dd>{visit.fee === 'no' ? t.entryFree : t.entryPaid}{visit.charge ? ` (${visit.charge})` : ''}</dd></>}
          </dl>
          <p><a href={`https://www.openstreetmap.org/${visit.osm}`} target="_blank" rel="noreferrer">{t.visitNote}</a></p>
        </div>
      )}
      <div className="dato">
        <strong>{t.fact}</strong>
        <p>{place.fact[lang]}</p>
      </div>
      <button type="button" className={'visitado' + (been ? ' si' : '')} aria-pressed={been} onClick={() => toggleVisited(place.id)}>
        <span aria-hidden="true">{been ? '✓' : '○'}</span> {t.beenHere}
      </button>
      <div className="ficha-acciones">
        <a className="boton" href={directions} target="_blank" rel="noreferrer">{t.directions}</a>
        <button type="button" className="boton boton-claro" onClick={share}>{t.share}</button>
        <span className="sr-only" role="status">{copied ? t.shareCopied : ''}</span>
        {copied && <span className="copiado" aria-hidden="true">{t.shareCopied}</span>}
        <a className="fuente" href={place.source} target="_blank" rel="noreferrer">{t.source}</a>
      </div>
    </aside>
  )
}
