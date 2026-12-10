import { useEffect, useRef } from 'react'

const KEY = 'indalo:bienvenida'
export const welcomeSeen = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
export const markWelcomeSeen = () => { try { localStorage.setItem(KEY, '1') } catch { /* sin almacenamiento */ } }

// Tarjeta de bienvenida: qué se puede hacer, en tres líneas, y por dónde empezar
export default function Welcome({ t, onTour, onExplore }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <section className="panel bienvenida" aria-labelledby="bienvenida-titulo" onKeyDown={(e) => e.key === 'Escape' && onExplore()}>
      <img src="/indalo.svg" alt="" width="56" height="56" />
      <h2 id="bienvenida-titulo" ref={heading} tabIndex={-1}>{t.welcomeTitle}</h2>
      <ul>
        {t.welcomeItems.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <div className="bienvenida-botones">
        <button type="button" className="boton" onClick={onTour}>{t.startTour}</button>
        <button type="button" className="boton-suave" onClick={onExplore}>{t.explore}</button>
      </div>
    </section>
  )
}
