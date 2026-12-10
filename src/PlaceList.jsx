import { useEffect, useRef } from 'react'
import { PLACES, CATEGORIES } from './data/places.js'

// Vista lista: la alternativa al mapa para teclado y lectores de pantalla
export default function PlaceList({ lang, t, selectedId, onSelect, onClose }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <nav className="panel lista" aria-labelledby="lista-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={t.close}>×</button>
      <h2 id="lista-titulo" ref={heading} tabIndex={-1}>{t.placesTitle}</h2>
      {Object.entries(CATEGORIES).map(([cat, label]) => (
        <section key={cat}>
          <h3>{label[lang]}</h3>
          <ul>
            {PLACES.filter((p) => p.category === cat).map((p) => (
              <li key={p.id}>
                <button type="button" aria-current={p.id === selectedId || undefined} onClick={(e) => onSelect(p.id, e.currentTarget)}>
                  {p.art ? <img src={`/art/${p.art}.svg`} alt="" width="44" height="36" /> : <span className="punto" aria-hidden="true" />}
                  <span>
                    <span className="lista-nombre">{p.name[lang]}</span>
                    <span className="lista-epoca">{p.epoch[lang]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}
