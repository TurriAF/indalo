import { describe, it, expect } from 'vitest'
import { readVisited, toggleVisited } from '../src/passport.js'

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } }

describe('pasaporte', () => {
  it('marca y desmarca lugares, y sobrevive a datos dañados', () => {
    const store = memory()
    expect(readVisited(store).size).toBe(0)
    toggleVisited('alcazaba', store)
    toggleVisited('catedral', store)
    expect([...readVisited(store)]).toEqual(['alcazaba', 'catedral'])
    toggleVisited('alcazaba', store)
    expect([...readVisited(store)]).toEqual(['catedral'])
    store.setItem('indalo:visitados', '{roto')
    expect(readVisited(store).size).toBe(0)
  })
})
