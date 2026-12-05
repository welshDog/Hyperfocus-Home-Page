import { afterEach, describe, expect, it, vi } from 'vitest'
import { anthemNotes, createSound } from '@/lib/hyper/sound'
import { createHyperStore } from '@/lib/hyper/store'

describe('anthemNotes', () => {
  const notes = anthemNotes()

  it('is a short tune', () => {
    expect(notes.length).toBeGreaterThanOrEqual(16)
    expect(notes.length).toBeLessThanOrEqual(32)
    expect(notes.reduce((t, n) => t + n.d, 0)).toBeLessThanOrEqual(12)
  })

  it('uses sane pitches and positive durations (0 = rest)', () => {
    for (const n of notes) {
      expect(n.d).toBeGreaterThan(0)
      if (n.f !== 0) {
        expect(n.f).toBeGreaterThanOrEqual(100)
        expect(n.f).toBeLessThanOrEqual(2000)
      }
    }
  })
})

describe('sound.play', () => {
  const made = vi.fn()
  class FakeCtx {
    currentTime = 0
    state = 'running'
    destination = {}
    constructor() {
      made()
    }
    resume() {
      return Promise.resolve()
    }
    createOscillator() {
      return {
        type: '',
        frequency: { setValueAtTime() {} },
        connect() {},
        start() {},
        stop() {},
      }
    }
    createGain() {
      return {
        gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
      }
    }
  }

  afterEach(() => {
    made.mockReset()
    vi.unstubAllGlobals()
  })

  function setup(state: { hyper: boolean; muted: boolean }) {
    vi.stubGlobal('AudioContext', FakeCtx)
    const store = createHyperStore(null)
    store.setHyper(state.hyper)
    store.setMuted(state.muted)
    return createSound(store)
  }

  it('stays silent when HYPER MODE is off', () => {
    setup({ hyper: false, muted: false }).play('blip')
    expect(made).not.toHaveBeenCalled()
  })

  it('stays silent when muted', () => {
    setup({ hyper: true, muted: true }).play('blip')
    expect(made).not.toHaveBeenCalled()
  })

  it('plays when on and unmuted, reusing one AudioContext', () => {
    const sound = setup({ hyper: true, muted: false })
    sound.play('blip')
    sound.play('click')
    expect(made).toHaveBeenCalledTimes(1)
  })

  it('force-plays the anthem even with HYPER MODE off (the visitor asked for it)', () => {
    setup({ hyper: false, muted: true }).play('anthem', { force: true })
    expect(made).toHaveBeenCalledTimes(1)
  })
})
