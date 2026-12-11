import { useEffect, useRef } from 'react'
import { PLACES, CATEGORIES } from './data/places.js'
import { useVisited } from './passport.js'
import { CINE } from './data/cine.js'

// Vista lista: la alternativa al mapa para teclado y lectores de pantalla
export default function PlaceList({ lang, t, selectedId, onSelect, onClose }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [])
  const visited = useVisited()
  const count = PLACES.filter((p) => visited.has(p.id)).length
  return (
    <nav className="panel lista" aria-labelledby="lista-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={t.close}>×</button>
      <h2 id="lista-titulo" ref={heading} tabIndex={-1}>{t.placesTitle}</h2>
      <p className="pasaporte">
        <span className="pasaporte-barra" aria-hidden="true"><span style={{ width: `${(100 * count) / PLACES.length}%` }} /></span>
        {t.passport(count, PLACES.length)}
      </p>
      <section>
        <h3>{t.filmsTitle}</h3>
        <ul>
          {PLACES.filter((p) => CINE[p.id]).map((p) => (
            <li key={p.id}>
              <button type="button" onClick={(e) => onSelect(p.id, e.currentTarget)}>
                <svg className="claqueta" viewBox="0 0 24 24" width="44" height="30" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.6" strokeLinejoin="round"><rect x="3.5" y="9.5" width="17" height="10" rx="1.5" fill="#fbf4e3" /><path d="M3.5 9.5l15.6-4.4.8 2.9L4.3 12.4z" fill="#3a2d26" /><path d="M8 8.2l2 2.6M12.4 7l2 2.6" stroke="#fbf4e3" /></svg>
                <span>
                  <span className="lista-nombre">{p.name[lang]}</span>
                  <span className="lista-epoca">{CINE[p.id].map((f) => f.title[lang]).join(' · ')}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {Object.entries(CATEGORIES).map(([cat, label]) => (
        <section key={cat}>
          <h3>{label[lang]}</h3>
          <ul>
            {PLACES.filter((p) => p.category === cat).map((p) => (
              <li key={p.id}>
                <button type="button" aria-current={p.id === selectedId || undefined} onClick={(e) => onSelect(p.id, e.currentTarget)}>
                  {p.art ? <img src={`/art/${p.art}.svg`} alt="" width="44" height="36" /> : <span className="punto" aria-hidden="true" />}
                  <span>
                    <span className="lista-nombre">{p.name[lang]}{visited.has(p.id) && <span className="lista-visto"> ✓<span className="sr-only"> {t.visitedMark}</span></span>}</span>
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
