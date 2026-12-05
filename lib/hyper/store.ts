import { useSyncExternalStore } from 'react'
import { isEggId, type EggId } from '@/lib/hyper/eggs'

// HYPER MODE state, remembered per browser. Storage can be missing or
// throw (private mode, blocked cookies): the store then just works in
// memory for this visit.

export type HyperState = { hyper: boolean; muted: boolean; eggs: EggId[] }
type KV = Pick<Storage, 'getItem' | 'setItem'>

const K_HYPER = 'wd-hyper'
const K_MUTED = 'wd-hyper-muted'
const K_EGGS = 'wd-eggs'

export const SERVER_STATE: HyperState = { hyper: false, muted: true, eggs: [] }

function read(storage: KV | null, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null
  } catch {
    return null
  }
}

function write(storage: KV | null, key: string, value: string): void {
  try {
    storage?.setItem(key, value)
  } catch {
    // Not remembered, still works this visit.
  }
}

function parseEggs(raw: string | null): EggId[] {
  if (!raw) return []
  try {
    const v: unknown = JSON.parse(raw)
    if (!Array.isArray(v)) return []
    return v.filter(isEggId).filter((id, i, all) => all.indexOf(id) === i)
  } catch {
    return []
  }
}

export function createHyperStore(storage: KV | null) {
  let state: HyperState = {
    hyper: read(storage, K_HYPER) === 'on',
    muted: read(storage, K_MUTED) !== '0',
    eggs: parseEggs(read(storage, K_EGGS)),
  }
  const listeners = new Set<() => void>()

  function set(next: Partial<HyperState>) {
    state = { ...state, ...next }
    listeners.forEach((fn) => fn())
  }

  return {
    get: (): HyperState => state,
    subscribe(fn: () => void): () => void {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    setHyper(on: boolean): void {
      write(storage, K_HYPER, on ? 'on' : 'off')
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.hyper = on ? 'on' : 'off'
      }
      set({ hyper: on })
    },
    setMuted(muted: boolean): void {
      write(storage, K_MUTED, muted ? '1' : '0')
      set({ muted })
    },
    /** True only the first time this egg is found. */
    addEgg(id: string): boolean {
      if (!isEggId(id) || state.eggs.includes(id)) return false
      const eggs = [...state.eggs, id]
      write(storage, K_EGGS, JSON.stringify(eggs))
      set({ eggs })
      return true
    },
  }
}

export type HyperStore = ReturnType<typeof createHyperStore>

function browserStorage(): KV | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

/** The one store for the page. Server renders always see SERVER_STATE. */
export const hyperStore: HyperStore = createHyperStore(browserStorage())

export function useHyper(): HyperState {
  return useSyncExternalStore(hyperStore.subscribe, hyperStore.get, () => SERVER_STATE)
}
