import { useCallback, useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import MapView from './MapView.jsx'
import WeatherChip from './WeatherChip.jsx'
import PlaceMarkers from './PlaceMarkers.jsx'
import PlacePanel from './PlacePanel.jsx'
import PlaceList from './PlaceList.jsx'
import SearchPanel from './SearchPanel.jsx'
import { TourIntro, TourBar, TourStops } from './Tour.jsx'
import Welcome, { welcomeSeen, markWelcomeSeen } from './Welcome.jsx'
import HelpPanel from './HelpPanel.jsx'
import ServicesPanel, { useServiceLayers } from './ServicesPanel.jsx'
import Sky, { useSky } from './Sky.jsx'
import { useAgenda, AgendaPins, showEvent } from './Agenda.jsx'
import { createSoundscape, mix, distanceToLines, metresBetween } from './sound.js'
import { liveMatch } from './data/partidos.js'
import soundscape from './data/soundscape.json'
import { START, MAX_BOUNDS } from './mapConfig.js'
import { placeById } from './data/places.js'
import { tourById } from './data/tour.js'
import { addLiveLayers, applyLight, showRoute, routeBounds } from './mapLayers.js'
import { sunElevation, lightPhase, forcedDate, madridOffset } from './sun.js'
import { useLang } from './i18n.js'
import { zoneFor, ZONES } from './weatherZones.js'
import { saveArea } from './offline.js'

// Zona del tiempo según dónde mira el mapa (cambia solo al terminar de moverse)
function useWeatherZone(map) {
  const [zone, setZone] = useState(ZONES[0])
  useEffect(() => {
    if (!map) return
    const update = () => setZone(zoneFor(map.getCenter().toArray()))
    update()
    map.on('moveend', update)
    return () => map.off('moveend', update)
  }, [map])
  return zone
}

const ROOM_FOR_BOTH = 1180
const idFromHash = () => new URLSearchParams(location.hash.slice(1)).get('lugar')
const isMobile = () => window.innerWidth < 720
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sidePadding = (left = 0) => (isMobile()
  ? { top: 70, right: 20, bottom: window.innerHeight * 0.45, left: 20 }
  : { top: 80, right: 400, bottom: 40, left })

// Luz del mapa según el sol de Almería; ?hora=21:30 la fija para probar.
// `mode`: 'auto' (según la hora) o una fase fija elegida con el botón de luz
const LIGHT_MODES = ['auto', 'dia', 'dorada', 'noche']
function useLight(map, mode) {
  const [light, setLight] = useState({ phase: 'dia', forced: null })
  useEffect(() => {
    const update = () => {
      const forced = forcedDate(location.search)
      const when = forced ?? new Date()
      const phase = lightPhase(sunElevation(when))
      let label = null
      if (forced) {
        const local = new Date(forced.getTime() + madridOffset(forced) * 60000)
        label = `${String(local.getUTCHours()).padStart(2, '0')}:${String(local.getUTCMinutes()).padStart(2, '0')}`
      }
      setLight((l) => (l.phase === phase && l.forced === label ? l : { phase, forced: label }))
    }
    update()
    const id = setInterval(update, 60 * 1000)
    return () => clearInterval(id)
  }, [])
  const phase = mode === 'auto' ? light.phase : mode
  useEffect(() => {
    document.body.dataset.luz = phase
    if (map) applyLight(map, phase)
  }, [map, phase])
  return { phase, forced: mode === 'auto' ? light.forced : null, mode }
}

// Sonido de la ciudad: apagado al entrar; al encenderlo sigue a dónde mira el mapa, la hora y el tiempo
function useSoundscape(map, on, phase, sky) {
  const engine = useRef(null)
  useEffect(() => {
    if (!on || !map) { engine.current?.stop(); return }
    engine.current ??= createSoundscape()
    const e = engine.current
    if (!e) return
    e.start()
    const update = () => {
      const center = map.getCenter().toArray()
      const now = new Date()
      e.set(mix({
        seaDistance: distanceToLines(center, soundscape.coast),
        zoom: map.getZoom(),
        phase,
        wind: sky.wind,
        sky: sky.effect,
        match: Boolean(liveMatch(now.getTime(), madridOffset(now))),
        stadiumDistance: metresBetween(center, soundscape.stadium),
      }))
    }
    update()
    map.on('moveend', update)
    const id = setInterval(update, 60 * 1000)
    // En otra pestaña, silencio
    const onVisible = () => (document.hidden ? e.suspend() : e.resume())
    document.addEventListener('visibilitychange', onVisible)
    return () => { map.off('moveend', update); clearInterval(id); document.removeEventListener('visibilitychange', onVisible) }
  }, [map, on, phase, sky.effect, sky.wind])
  useEffect(() => () => engine.current?.close(), [])
}

export default function App() {
  const [lang, setLang, t] = useLang()
  const [map, setMap] = useState(null)
  const [selectedId, setSelectedId] = useState(() => (placeById(idFromHash()) ? idFromHash() : null))
  const [listOpen, setListOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [activeServices, setActiveServices] = useState([])
  const [lightMode, setLightMode] = useState('auto')
  const [welcome, setWelcome] = useState(() => !welcomeSeen() && !idFromHash())
  const [notice, setNotice] = useState('')
  const [soundOn, setSoundOn] = useState(false)
  // null: sin paseo · -1: presentación · 0…7: parada actual
  const [tourStep, setTourStep] = useState(null)
  const [tourId, setTourId] = useState('almeria')
  const tour = tourById(tourId)
  const returnFocus = useRef(null)
  const listButton = useRef(null)
  const tourButton = useRef(null)
  const searchButton = useRef(null)
  const servicesButton = useRef(null)
  const helpButton = useRef(null)
  const streetPin = useRef(null)
  const meMarker = useRef(null)
  const place = selectedId && placeById(selectedId)
  const light = useLight(map, lightMode)
  const zone = useWeatherZone(map)
  const sky = useSky(zone)
  const agenda = useAgenda()
  useSoundscape(map, soundOn, light.phase, sky)
  useServiceLayers(map, activeServices, t)
  const touring = tourStep !== null

  useEffect(() => { if (map) addLiveLayers(map, () => applyLight(map, document.body.dataset.luz)) }, [map])

  const flyTo = useCallback((coords, withList = false) => {
    if (!map) return
    const camera = { center: coords, zoom: Math.min(17, Math.max(map.getZoom(), 16.2)), padding: sidePadding(withList ? 420 : 0) }
    reducedMotion() ? map.jumpTo(camera) : map.flyTo({ ...camera, duration: 1400 })
  }, [map])

  const clearPin = () => { streetPin.current?.remove(); streetPin.current = null }

  const goStep = useCallback((i) => {
    setTourStep(i)
    setSelectedId(tour.stops[i])
    flyTo(placeById(tour.stops[i]).coords)
    if (map) showRoute(map, true, i, tour.id)
  }, [flyTo, map, tour])

  const endTour = useCallback(() => {
    setTourStep(null)
    if (map) showRoute(map, false)
  }, [map])

  const select = useCallback((id, from) => {
    returnFocus.current = from ?? null
    clearPin()
    // Durante el paseo, pulsar una de sus paradas lleva a esa parada; otro lugar sale del paseo
    if (touring) {
      const i = tour.stops.indexOf(id)
      if (i >= 0) return goStep(i)
      endTour()
    }
    setSelectedId(id)
    setSearchOpen(false)
    setHelpOpen(false)
    setWelcome(false)
    // La lista solo se queda abierta si caben la lista, la ficha y algo de mapa
    const keepList = listOpen && window.innerWidth >= ROOM_FOR_BOTH
    if (!keepList) setListOpen(false)
    flyTo(placeById(id).coords, keepList)
  }, [flyTo, listOpen, touring, goStep, endTour, tour])

  const closePlace = useCallback(() => {
    const wasTouring = touring
    setSelectedId(null)
    if (wasTouring) endTour()
    map?.setPadding({ top: 0, right: 0, bottom: 0, left: 0 })
    const back = wasTouring ? tourButton.current : returnFocus.current?.isConnected ? returnFocus.current : listButton.current
    back?.focus()
  }, [map, touring, endTour])

  function openTour(id = tourId) {
    setListOpen(false)
    setSearchOpen(false)
    setServicesOpen(false)
    setHelpOpen(false)
    setWelcome(false)
    setSelectedId(null)
    clearPin()
    setTourStep(-1)
    setTourId(id)
    if (!map) return
    showRoute(map, true, -1, id)
    map.fitBounds(routeBounds(id), { padding: sidePadding(isMobile() ? 20 : 110), duration: reducedMotion() ? 0 : 1400 })
  }
  const closeTourIntro = () => { endTour(); map?.setPadding({ top: 0, right: 0, bottom: 0, left: 0 }); tourButton.current?.focus() }

  const pickResult = (r) => {
    if (r.kind === 'place') return select(r.id, searchButton.current)
    setSearchOpen(false)
    clearPin()
    if (!map) return
    const el = document.createElement('div')
    el.className = 'pin-calle'
    el.innerHTML = '<svg viewBox="0 0 24 32" width="28" height="36" aria-hidden="true"><path d="M12 31s-10-11-10-18a10 10 0 0 1 20 0c0 7-10 18-10 18z" fill="#b5532c" stroke="#3a2d26" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" fill="#fbf4e3"/></svg>'
    const label = document.createElement('span')
    label.className = 'nombre'
    label.textContent = r.name
    // Los pueblos ya llevan su nombre dibujado en el mapa
    if (r.kind !== 'town') el.append(label)
    streetPin.current = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(r.coords).addTo(map)
    // Un pueblo se ve entero; una calle, de cerca
    const camera = { center: r.coords, zoom: r.kind === 'town' ? 14.3 : 17, padding: { top: 0, right: 0, bottom: 0, left: 0 } }
    reducedMotion() ? map.jumpTo(camera) : map.flyTo({ ...camera, duration: 1400 })
    searchButton.current?.focus()
  }

  // Con un panel a la derecha, los botones de zoom se apartan para no quedar debajo
  useEffect(() => { document.body.classList.toggle('con-ficha', Boolean(selectedId) || tourStep === -1) }, [selectedId, tourStep])

  // Enlace compartible: #lugar=alcazaba
  useEffect(() => {
    const hash = selectedId ? `#lugar=${selectedId}` : ' '
    history.replaceState(null, '', hash === ' ' ? location.pathname + location.search : hash)
  }, [selectedId])

  // Si el enlace cambia (atrás/adelante o pegando otra dirección), se abre ese lugar
  useEffect(() => {
    const onHash = () => {
      const id = idFromHash()
      if (id && placeById(id) && id !== selectedId) select(id)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [select, selectedId])

  // Si se entra con un lugar en el enlace, el mapa vuela hasta él cuando está listo
  useEffect(() => { if (map && place) flyTo(place.coords) }, [map]) // eslint-disable-line react-hooks/exhaustive-deps

  // Los paneles de la izquierda se turnan: solo uno abierto a la vez
  const sides = { list: [listOpen, setListOpen], search: [searchOpen, setSearchOpen], services: [servicesOpen, setServicesOpen], help: [helpOpen, setHelpOpen] }
  const toggleSide = (name) => {
    for (const [key, [, set]] of Object.entries(sides)) set(key === name ? (o) => !o : false)
    setWelcome(false)
  }
  const toggleList = () => toggleSide('list')
  const toggleSearch = () => toggleSide('search')

  // Avisos breves (ubicación, etc.) que se leen en voz alta y se van solos
  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(''), 6000)
    return () => clearTimeout(id)
  }, [notice])

  const cycleLight = () => setLightMode((m) => LIGHT_MODES[(LIGHT_MODES.indexOf(m) + 1) % LIGHT_MODES.length])

  // «Ubicarme»: punto azul donde está la persona, si está dentro del mapa
  // Guardar la zona que se ve para usarla sin cobertura (el aviso avanza de cuarto en cuarto)
  const [saving, setSaving] = useState(false)
  const saveOffline = async () => {
    if (!map || saving) return
    if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return setNotice(t.offlineUnavailable)
    setSaving(true)
    setNotice(t.offlineSaving(0))
    let step = 0
    const { total, failed } = await saveArea(map, (done, all) => {
      const q = Math.floor((4 * done) / all)
      if (q > step && q < 4) { step = q; setNotice(t.offlineSaving(q * 25)) }
    })
    setSaving(false)
    setNotice(failed ? t.offlinePartial(total - failed, total) : t.offlineSaved(total))
  }

  const locate = () => {
    if (!navigator.geolocation) return setNotice(t.locateError)
    setNotice(t.locating)
    navigator.geolocation.getCurrentPosition((pos) => {
      const coords = [pos.coords.longitude, pos.coords.latitude]
      const [[w, s0], [e, n]] = MAX_BOUNDS
      if (coords[0] < w || coords[0] > e || coords[1] < s0 || coords[1] > n) return setNotice(t.outsideMap)
      setNotice(t.youAreHere)
      meMarker.current?.remove()
      const el = document.createElement('div')
      el.className = 'yo'
      el.setAttribute('role', 'img')
      el.setAttribute('aria-label', t.youAreHere)
      meMarker.current = new maplibregl.Marker({ element: el }).setLngLat(coords).addTo(map)
      const camera = { center: coords, zoom: Math.max(map.getZoom(), 16) }
      reducedMotion() ? map.jumpTo(camera) : map.flyTo({ ...camera, duration: 1400 })
    }, () => setNotice(t.locateError), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 })
  }

  const closeWelcome = (tour) => {
    markWelcomeSeen()
    setWelcome(false)
    if (tour) openTour()
    else listButton.current?.focus()
  }

  // Atajos de teclado (no cuando se escribe en un campo)
  const keyActions = useRef({})
  keyActions.current = {
    '0': () => { const camera = { ...START, padding: { top: 0, right: 0, bottom: 0, left: 0 } }; reducedMotion() ? map?.jumpTo(camera) : map?.flyTo({ ...camera, duration: 1200 }) },
    '/': () => { if (!searchOpen) toggleSearch() },
    l: locate,
    n: cycleLight,
    m: () => setSoundOn((o) => !o),
    '?': () => { if (!helpOpen) toggleSide('help') },
    w: () => map?.panBy([0, -120]),
    s: () => map?.panBy([0, 120]),
    a: () => map?.panBy([-120, 0]),
    d: () => map?.panBy([120, 0]),
  }
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
      const action = keyActions.current[e.key.toLowerCase()]
      if (!action) return
      e.preventDefault()
      action()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <header className="panel cabecera">
        <img src="/indalo.svg" alt="" width="40" height="40" />
        <div>
          <h1>Indalo</h1>
          <p>{t.tagline}</p>
        </div>
      </header>

      <nav className="panel herramientas" aria-label={t.tools}>
        <button type="button" ref={listButton} aria-expanded={listOpen} onClick={toggleList}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" fill="#f2d7a8" stroke="#3a2d26" strokeWidth="1.7" strokeLinejoin="round" /><circle cx="12" cy="10" r="2.4" fill="#b5532c" /></svg>
          <span>{t.places}</span>
        </button>
        <button type="button" ref={tourButton} aria-pressed={touring} onClick={() => (touring ? closePlace() : openTour())}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.7" strokeLinecap="round"><path d="M5 19c3-1 2-5 6-6s5-4 3-6" stroke="#b5532c" strokeDasharray="2.2 2.4" /><circle cx="5" cy="19" r="2.2" fill="#f2d7a8" /><path d="M15 3.5v5" /><path d="M15 3.8h4.5l-1.2 1.6 1.2 1.6H15" fill="#f2d7a8" strokeLinejoin="round" /></svg>
          <span>{t.tour}</span>
        </button>
        <button type="button" ref={searchButton} aria-expanded={searchOpen} onClick={toggleSearch}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.8" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.2" fill="#f2d7a8" /><path d="M15.3 15.3 20.5 20.5" strokeWidth="2.4" /></svg>
          <span>{t.search}</span>
        </button>
        <button type="button" ref={servicesButton} aria-expanded={servicesOpen} onClick={() => toggleSide('services')}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" stroke="#3a2d26" strokeWidth="1.6"><circle cx="7" cy="7" r="3.4" fill="#c2410c" /><circle cx="17" cy="7" r="3.4" fill="#15803d" /><circle cx="7" cy="17" r="3.4" fill="#1d4ed8" /><circle cx="17" cy="17" r="3.4" fill="#f2d7a8" /></svg>
          <span>{t.servicesButton}</span>
        </button>
        <button type="button" ref={helpButton} aria-expanded={helpOpen} onClick={() => toggleSide('help')}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9" fill="#f2d7a8" /><path d="M9.4 9.4a2.7 2.7 0 1 1 3.6 2.5c-.7.3-1 .8-1 1.5v.6" /><circle cx="12" cy="17" r="0.6" fill="#3a2d26" /></svg>
          <span>{t.help}</span>
        </button>
        <button type="button" lang={lang === 'es' ? 'en' : 'es'} title={t.languageLabel} onClick={() => setLang(lang === 'es' ? 'en' : 'es')}>
          <span className="idioma" aria-hidden="true">{lang === 'es' ? 'EN' : 'ES'}</span>
          <span>{t.language}</span>
        </button>
      </nav>

      <WeatherChip lang={lang} t={t} light={light} agenda={agenda} zone={zone} onEvent={(ev) => showEvent(map, ev, lang, t)} />

      <div className="panel controles-extra">
        <button type="button" onClick={cycleLight} aria-label={`${t.lightButton}: ${t.lightModes[lightMode]}`} title={`${t.lightButton}: ${t.lightModes[lightMode]}`}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.7" strokeLinecap="round">
            {lightMode === 'noche' ? <path d="M15.5 4a8 8 0 1 0 4.5 12.5A6.6 6.6 0 0 1 15.5 4z" fill="#efe2b8" />
              : lightMode === 'dorada' ? <><path d="M4 16h16M7 19.5h10" /><path d="M7 16a5 5 0 0 1 10 0" fill="#f28a3c" /></>
              : lightMode === 'dia' ? <><circle cx="12" cy="12" r="4" fill="#f2c15e" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" /></>
              : <><path d="M12 4a8 8 0 0 1 0 16z" fill="#3a2d26" /><circle cx="12" cy="12" r="8" /></>}
          </svg>
        </button>
        <button type="button" onClick={() => setSoundOn((o) => !o)} aria-pressed={soundOn} aria-label={t.sound} title={t.sound}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#f2d7a8" />
            {soundOn ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
          </svg>
        </button>
        <button type="button" onClick={saveOffline} aria-label={t.offline} title={t.offline} aria-busy={saving}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 4.5h10l5 5v10h-15z" fill="#fbf4e3" /><path d="M12 8.5v7M8.8 12.5l3.2 3.2 3.2-3.2" stroke="#2f6fae" /></svg>
        </button>
        <button type="button" onClick={locate} aria-label={t.locate} title={t.locate}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#3a2d26" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="6.5" /><circle cx="12" cy="12" r="2.6" fill="#2f6fae" stroke="none" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" /></svg>
        </button>
      </div>

      <p className="panel aviso" role="status" hidden={!notice}>{notice}</p>

      <main>
        <MapView onReady={setMap} label={t.mapLabel} />
        <PlaceMarkers map={map} lang={lang} t={t} selectedId={selectedId} onSelect={select} />
        <TourStops map={map} stops={tour.stops} active={touring} step={tourStep} onGo={goStep} />
        <AgendaPins map={map} agenda={agenda} lang={lang} t={t} />
      </main>
      <Sky effect={sky.effect} wind={sky.wind} />

      {listOpen && (
        <PlaceList lang={lang} t={t} selectedId={selectedId} onSelect={select}
          onClose={() => { setListOpen(false); listButton.current?.focus() }} />
      )}
      {searchOpen && (
        <SearchPanel lang={lang} t={t} onPick={pickResult}
          onClose={() => { setSearchOpen(false); searchButton.current?.focus() }} />
      )}
      {servicesOpen && (
        <ServicesPanel map={map} lang={lang} t={t} active={activeServices} setActive={setActiveServices}
          onClose={() => { setServicesOpen(false); servicesButton.current?.focus() }} />
      )}
      {helpOpen && (
        <HelpPanel t={t} onClose={() => { setHelpOpen(false); helpButton.current?.focus() }}
          onWelcome={() => { setHelpOpen(false); setWelcome(true) }} />
      )}
      {welcome && !place && tourStep === null && <Welcome t={t} onTour={() => closeWelcome(true)} onExplore={() => closeWelcome(false)} />}
      {tourStep === -1 && <TourIntro tour={tour} lang={lang} t={t} onPick={openTour} onStart={() => goStep(0)} onClose={closeTourIntro} />}
      {place && (
        <PlacePanel place={place} lang={lang} t={t} onClose={closePlace}
          tour={touring && tourStep >= 0 ? <TourBar tour={tour} step={tourStep} lang={lang} t={t} onGo={goStep} onExit={closePlace} /> : null} />
      )}
    </>
  )
}
