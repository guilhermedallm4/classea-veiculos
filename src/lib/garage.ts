import { useSyncExternalStore } from 'react'

type State = { favorites: string[]; compare: string[]; recent: string[] }
const KEY = 'classea-garage-v1'
const MAX_COMPARE = 3

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { favorites: s.favorites ?? [], compare: s.compare ?? [], recent: s.recent ?? [] }
  } catch {
    return { favorites: [], compare: [], recent: [] }
  }
}

let state: State = load()
const listeners = new Set<() => void>()
function set(next: Partial<State>) {
  state = { ...state, ...next }
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l))

export function useGarage() {
  const s = useSyncExternalStore(subscribe, () => state)
  return {
    ...s,
    isFav: (id: string) => s.favorites.includes(id),
    inCompare: (id: string) => s.compare.includes(id),
    toggleFav(id: string) {
      set({ favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [id, ...s.favorites] })
      return !s.favorites.includes(id)
    },
    toggleCompare(id: string): 'added' | 'removed' | 'full' {
      if (state.compare.includes(id)) return set({ compare: state.compare.filter((x) => x !== id) }), 'removed'
      if (state.compare.length >= MAX_COMPARE) return 'full'
      set({ compare: [...state.compare, id] })
      return 'added'
    },
    clearCompare: () => set({ compare: [] }),
    pushRecent(id: string) {
      if (state.recent[0] === id) return
      set({ recent: [id, ...state.recent.filter((x) => x !== id)].slice(0, 8) })
    },
  }
}
