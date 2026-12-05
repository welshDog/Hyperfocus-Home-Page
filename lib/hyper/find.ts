import { hyperStore } from '@/lib/hyper/store'
import type { EggId } from '@/lib/hyper/eggs'

export const EGG_EVENT = 'wd-egg-found'
export type EggFoundDetail = { id: EggId; isNew: boolean }

/**
 * Record an egg find (saved straight away) and tell the EggHub so it can
 * celebrate. Safe to call from any component, any page.
 */
export function findEgg(id: EggId): void {
  const isNew = hyperStore.addEgg(id)
  window.dispatchEvent(
    new CustomEvent<EggFoundDetail>(EGG_EVENT, { detail: { id, isNew } }),
  )
}

export const OPEN_TRACKER_EVENT = 'wd-egg-tracker'
export function openEggTracker(): void {
  window.dispatchEvent(new Event(OPEN_TRACKER_EVENT))
}
