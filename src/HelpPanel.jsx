import { useEffect, useRef } from 'react'

// «¿Qué estoy viendo?»: leyenda del mapa y atajos de teclado
export default function HelpPanel({ t, onClose, onWelcome }) {
  const heading = useRef(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <section className="panel ayuda" aria-labelledby="ayuda-titulo" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <button type="button" className="cerrar" onClick={onClose} aria-label={t.close}>×</button>
      <h2 id="ayuda-titulo" ref={heading} tabIndex={-1}>{t.helpTitle}</h2>
      <p>{t.helpIntro}</p>
      <ul className="leyenda">
        {t.legend.map(([key, text]) => (
          <li key={key}><span className={`muestra muestra-${key}`} aria-hidden="true" />{text}</li>
        ))}
      </ul>
      <h3>{t.keysTitle}</h3>
      <dl className="teclas">
        {t.keys.map(([keys, text]) => (
          <div key={text}>
            <dt>{keys.map((k, i) => <kbd key={i}>{k}</kbd>)}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <button type="button" className="boton-suave" onClick={onWelcome}>{t.showWelcome}</button>
    </section>
  )
}
