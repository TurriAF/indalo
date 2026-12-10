import { useEffect, useRef } from 'react'
import { CATEGORIES } from './data/places.js'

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
  const directions = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=%3B${lat}%2C${lon}`
  return (
    <aside ref={panel} className="panel ficha" aria-labelledby="ficha-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={tour ? t.exitTour : t.close}>×</button>
      {tour}
      {place.art && <img className="ficha-arte" src={`/art/${place.art}.svg`} alt="" width="160" height="130" />}
      <p className="ficha-meta">{CATEGORIES[place.category][lang]} · {place.epoch[lang]}</p>
      <h2 id="ficha-titulo" ref={heading} tabIndex={-1}>{place.name[lang]}</h2>
      {place.text[lang].map((para, i) => <p key={i}>{para}</p>)}
      <div className="dato">
        <strong>{t.fact}</strong>
        <p>{place.fact[lang]}</p>
      </div>
      <div className="ficha-acciones">
        <a className="boton" href={directions} target="_blank" rel="noreferrer">{t.directions}</a>
        <a className="fuente" href={place.source} target="_blank" rel="noreferrer">{t.source}</a>
      </div>
    </aside>
  )
}
