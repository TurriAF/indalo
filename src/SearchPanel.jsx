import { useEffect, useId, useMemo, useRef, useState } from 'react'

// El índice de calles solo se descarga al abrir el buscador
let searchModule = null
const loadSearch = () => (searchModule ??= import('./search.js'))

// Buscador con el patrón «combobox» de ARIA: se escribe, se elige con flechas y Enter
export default function SearchPanel({ lang, t, onPick, onClose }) {
  const [query, setQuery] = useState('')
  const [rawActive, setActive] = useState(0)
  const input = useRef(null)
  const listId = useId()
  const [search, setSearch] = useState(null)
  const results = useMemo(() => (search ? search(query, lang) : []), [search, query, lang])
  useEffect(() => {
    input.current?.focus()
    loadSearch().then((m) => setSearch(() => m.search))
  }, [])
  // La opción activa siempre es válida, aunque se pulse Enter justo después de escribir
  const active = results.length ? Math.min(rawActive, results.length - 1) : -1

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setActive((active + 1) % results.length) }
    else if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActive((active - 1 + results.length) % results.length) }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); onPick(results[active]) }
    else if (e.key === 'Escape') { e.preventDefault(); query ? setQuery('') : onClose() }
  }
  const showList = Boolean(search) && query.trim().length >= 2

  return (
    <section className="panel buscador" aria-labelledby="buscador-titulo">
      <button type="button" className="cerrar" onClick={onClose} aria-label={t.close}>×</button>
      <h2 id="buscador-titulo">{t.searchTitle}</h2>
      <label className="buscador-campo">
        <span className="sr-only">{t.searchLabel}</span>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
        <input
          ref={input} type="text" role="combobox" autoComplete="off" spellCheck="false"
          placeholder={t.searchPlaceholder} value={query} onChange={(e) => { setQuery(e.target.value); setActive(0) }} onKeyDown={onKeyDown}
          aria-expanded={showList && results.length > 0} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        />
      </label>
      <ul id={listId} role="listbox" aria-label={t.searchLabel} hidden={!showList || results.length === 0}>
        {results.map((r, i) => (
          <li key={r.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}
            onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(r)} onMouseMove={() => setActive(i)}>
            <span className={r.kind === 'place' ? 'punto' : r.kind === 'town' ? 'pueblo-icono' : 'calle-icono'} aria-hidden="true" />
            <span className="buscador-nombre">{r.name}</span>
            <span className="buscador-tipo">{r.kind === 'place' ? t.placeKind : r.kind === 'town' ? t.townKind : r.town}</span>
          </li>
        ))}
      </ul>
      <p className="buscador-estado" role="status">
        {showList ? (results.length ? t.resultsCount(results.length) : t.noResults) : ''}
      </p>
    </section>
  )
}
