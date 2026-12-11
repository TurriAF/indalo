import { useEffect, useId, useState } from 'react'
import { getWeather, describe } from './weather.js'
import { WEATHER_TEXT } from './weatherText.js'
import { AgendaList } from './Agenda.jsx'

// Iconos dibujados con trazo de tinta, sin relleno de colores chillones
const paths = {
  sol: <><circle cx="12" cy="12" r="4.5" fill="#f2c15e" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  luna: <path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z" fill="#efe2b8" />,
  nube: <path d="M7 18.5h10.2a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.4A3.3 3.3 0 0 0 7 18.5z" fill="#fbf4e3" />,
  solnube: <><circle cx="9" cy="8.5" r="3.6" fill="#f2c15e" /><path d="M9 2.2v1.6M3 8.5h1.6M4.8 4.3l1.1 1.1" /><path d="M8.5 19.5h9.2a3.6 3.6 0 0 0 .3-7.2 5 5 0 0 0-9.6 1.2 3 3 0 0 0 .1 6z" fill="#fbf4e3" /></>,
  lluvia: <><path d="M7 15h10.2a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.4A3.3 3.3 0 0 0 7 15z" fill="#fbf4e3" /><path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3" stroke="#4f8fae" /></>,
  tormenta: <><path d="M7 14h10.2a4 4 0 0 0 .4-8 5.6 5.6 0 0 0-10.8 1.4A3.3 3.3 0 0 0 7 14z" fill="#fbf4e3" /><path d="M12.5 14.5l-2 3.5h3l-2 3.5" stroke="#b5532c" /></>,
  niebla: <path d="M4 9h16M6 12.5h13M4 16h15M7 19.5h10" />,
}

const fmt = (n, lang) => n.toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES')

export default function WeatherChip({ lang, t, light, agenda, onEvent, zone }) {
  const [w, setW] = useState(null)
  const [error, setError] = useState(false)
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  useEffect(() => {
    let alive = true
    const load = () => getWeather(Date.now(), globalThis.localStorage, globalThis.fetch, zone).then((d) => alive && (setW(d), setError(false))).catch(() => alive && setError(true))
    load()
    const id = setInterval(load, 10 * 60 * 1000)
    return () => { alive = false; clearInterval(id) }
  }, [zone])

  if (error && !w) return null
  const d = w && describe(w.code)
  const icon = w && (d.icon === 'sol' && !w.isDay ? 'luna' : d.icon)
  return (
    <section className="panel tiempo" aria-label={t.weatherLabel(zone.name)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      {w ? (
        <>
          <button type="button" className="tiempo-boton" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen((o) => !o)}>
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{paths[icon]}</svg>
            <strong>{w.temp}°</strong>
            <span className="tiempo-texto">{WEATHER_TEXT[d.kind][lang]}</span>
            {zone.id !== 'almeria' && <span className="tiempo-lugar">· {zone.name}</span>}
            {w.sea?.temp != null && <span className="tiempo-mar">· {t.seaShort} {w.sea.temp}°</span>}
            {agenda?.now.length > 0 && (
              <span className="tiempo-fiesta" title={agenda.now.map((e) => e.name[lang]).join(', ')}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 15V2" stroke="#3a2d26" strokeWidth="1.6" strokeLinecap="round" /><path d="M3.6 2.6h9.4l-2.4 3.2 2.4 3.2H3.6z" fill="#d9467a" stroke="#3a2d26" strokeWidth="1.3" strokeLinejoin="round" /></svg>
                <span className="sr-only">{t.eventToday(agenda.now.map((e) => e.name[lang]).join(", "))}</span>
              </span>
            )}
            <svg className="flecha" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
          <div id={detailsId} className="tiempo-detalle" hidden={!open}>
            <h2>{t.todayTitle(zone.name)}</h2>
            <dl>
              {w.sun?.rise && <><dt>{t.sunrise}</dt><dd>{w.sun.rise}</dd></>}
              {w.sun?.set && <><dt>{t.sunset}</dt><dd>{w.sun.set}</dd></>}
              {w.sun?.uv != null && <><dt>{t.uv}</dt><dd>{w.sun.uv}</dd></>}
              <dt>{t.wind}</dt><dd>{w.wind} km/h</dd>
              {w.sea?.temp != null && <><dt>{t.seaTemp}</dt><dd>{w.sea.temp} °C</dd></>}
              {w.sea?.waves != null && <><dt>{t.waves}</dt><dd>{fmt(w.sea.waves, lang)} m</dd></>}
              {light && <><dt>{t.mapLight}</dt><dd>{t.lightPhase[light.phase]}{light.forced && ` (${t.forcedAt} ${light.forced})`}</dd></>}
            </dl>
            {agenda && <AgendaList agenda={agenda} lang={lang} t={t} onGo={(ev) => { setOpen(false); onEvent(ev) }} />}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="fuente">{t.weatherSource}</a>
          </div>
        </>
      ) : <span>{t.weatherLoading}</span>}
    </section>
  )
}
