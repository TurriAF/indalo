import { useVisited } from './passport.js'
import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import { PLACES } from './data/places.js'
import { BBOX } from '../render/area.js'

// Lugares de la zona de Almería: de lejos (vista de provincia) solo se deja la Alcazaba, para que no se amontonen
const inCity = ([lon, lat]) => lon > BBOX.west && lon < BBOX.east && lat > BBOX.south && lat < BBOX.north

// Marcadores accesibles: cada lugar es un botón con nombre. Los monumentos llevan su ilustración.
export default function PlaceMarkers({ map, lang, t, selectedId, onSelect }) {
  const els = useRef(new Map())
  const visited = useVisited()

  useEffect(() => {
    if (!map) return
    const markers = PLACES.map((p) => {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = (p.art ? 'marca marca-arte' : 'marca marca-punto') + (p.labelAbove ? ' nombre-arriba' : '') + (p.category === 'pueblo' ? ' marca-pueblo' : '') + (inCity(p.coords) && p.id !== 'alcazaba' ? ' marca-ciudad' : '')
      btn.dataset.id = p.id
      if (p.art) {
        const img = document.createElement('img')
        img.src = `/art/${p.art}.svg`
        img.alt = ''
        img.width = 120
        img.height = 98
        img.draggable = false
        btn.append(img)
      } else {
        const dot = document.createElement('span')
        dot.className = 'punto'
        dot.setAttribute('aria-hidden', 'true')
        btn.append(dot)
      }
      const name = document.createElement('span')
      name.className = 'nombre'
      btn.append(name)
      btn.addEventListener('click', (e) => { e.stopPropagation(); onSelect(p.id, btn) })
      els.current.set(p.id, btn)
      // Los monumentos se anclan por abajo (se apoyan en el suelo); los puntos, por el centro.
      // En los pueblos, el nombre ya está dibujado justo en ese punto: el marcador sube un poco para no taparlo
      const offset = p.category === 'pueblo' ? [0, p.art ? -16 : -26] : [0, 0]
      return new maplibregl.Marker({ element: btn, anchor: p.art ? 'bottom' : 'center', offset }).setLngLat(p.coords).addTo(map)
    })
    return () => { markers.forEach((m) => m.remove()); els.current.clear() }
  }, [map]) // eslint-disable-line react-hooks/exhaustive-deps

  // Nombres y etiquetas accesibles en el idioma elegido
  useEffect(() => {
    for (const p of PLACES) {
      const btn = els.current.get(p.id)
      if (!btn) continue
      btn.querySelector('.nombre').textContent = p.name[lang]
      btn.setAttribute('aria-label', t.openPlace(p.name[lang]))
    }
  }, [lang, t, map])

  useEffect(() => {
    for (const [id, btn] of els.current) {
      btn.classList.toggle('activa', id === selectedId)
      if (id === selectedId) btn.setAttribute('aria-current', 'true')
      else btn.removeAttribute('aria-current')
    }
  }, [selectedId, map])

  // Pasaporte: los visitados llevan un sello
  useEffect(() => {
    for (const [id, btn] of els.current) btn.classList.toggle('visitada', visited.has(id))
  }, [visited, map])

  return null
}
