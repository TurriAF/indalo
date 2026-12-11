// Pasaporte: los lugares que has marcado como visitados. Se guardan solo en este navegador (localStorage), sin
// cuentas ni servidor. Los componentes se enteran de los cambios con un evento propio.
import { useEffect, useState } from 'react'

const KEY = 'indalo:visitados'
const EVENT = 'indalo:pasaporte'

export function readVisited(store = globalThis.localStorage) {
  try {
    const list = JSON.parse(store?.getItem(KEY) ?? '[]')
    return new Set(Array.isArray(list) ? list.filter((x) => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

export function toggleVisited(id, store = globalThis.localStorage) {
  const set = readVisited(store)
  if (set.has(id)) set.delete(id)
  else set.add(id)
  try { store?.setItem(KEY, JSON.stringify([...set])) } catch { /* sin espacio: no se guarda */ }
  globalThis.dispatchEvent?.(new Event(EVENT))
  return set
}

export function useVisited() {
  const [visited, setVisited] = useState(() => readVisited())
  useEffect(() => {
    const update = () => setVisited(readVisited())
    window.addEventListener(EVENT, update)
    window.addEventListener('storage', update) // otra pestaña
    return () => { window.removeEventListener(EVENT, update); window.removeEventListener('storage', update) }
  }, [])
  return visited
}
