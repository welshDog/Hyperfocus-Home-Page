import { hyperStore, type HyperStore } from '@/lib/hyper/store'

// Tiny synth for HYPER MODE. No audio files: every sound is an oscillator.
// Silent unless HYPER MODE is on AND the visitor has unmuted, except
// `force` plays (the secret anthem, which the visitor asked for).

export type SoundName = 'blip' | 'click' | 'power' | 'egg' | 'anthem'
type Note = { f: number; d: number } // Hz (0 = rest), seconds

// Note frequencies (equal temperament).
const N = {
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  A5: 880.0, B5: 987.77, C6: 1046.5, G4: 392.0, A4: 440.0,
} as const

/** The WelshDog anthem: a bouncy original chiptune, about 7 seconds. */
export function anthemNotes(): Note[] {
  const q = 0.18 // quick note
  const h = 0.36 // held note
  return [
    { f: N.C5, d: q }, { f: N.E5, d: q }, { f: N.G5, d: q }, { f: N.C6, d: h },
    { f: N.G5, d: q }, { f: N.C6, d: h }, { f: 0, d: q },
    { f: N.A5, d: q }, { f: N.G5, d: q }, { f: N.E5, d: q }, { f: N.G5, d: h },
    { f: N.D5, d: q }, { f: N.E5, d: q }, { f: N.F5, d: q }, { f: N.A5, d: h },
    { f: N.G5, d: q }, { f: N.F5, d: q }, { f: N.E5, d: q }, { f: N.D5, d: h },
    { f: N.G4, d: q }, { f: N.A4, d: q }, { f: N.B5 / 2, d: q }, { f: N.C5, d: q },
    { f: N.E5, d: q }, { f: N.G5, d: q }, { f: N.C6, d: h * 2 },
  ]
}

const SFX: Record<Exclude<SoundName, 'anthem'>, { type: OscillatorType; notes: Note[]; vol: number }> = {
  blip: { type: 'triangle', notes: [{ f: N.A5, d: 0.04 }], vol: 0.05 },
  click: { type: 'square', notes: [{ f: N.E5, d: 0.03 }, { f: N.A5, d: 0.04 }], vol: 0.05 },
  power: {
    type: 'square',
    notes: [{ f: N.C5, d: 0.06 }, { f: N.G5, d: 0.06 }, { f: N.C6, d: 0.14 }],
    vol: 0.07,
  },
  egg: {
    type: 'square',
    notes: [{ f: N.E5, d: 0.08 }, { f: N.G5, d: 0.08 }, { f: N.C6, d: 0.08 }, { f: N.E5 * 2, d: 0.2 }],
    vol: 0.07,
  },
}

type AudioCtor = new () => AudioContext

export function createSound(store: Pick<HyperStore, 'get'>) {
  let ctx: AudioContext | null = null

  function context(): AudioContext | null {
    if (ctx) return ctx
    const Ctor = (globalThis as { AudioContext?: AudioCtor }).AudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    return ctx
  }

  function schedule(c: AudioContext, type: OscillatorType, notes: Note[], vol: number) {
    let t = c.currentTime + 0.01
    for (const n of notes) {
      if (n.f > 0) {
        const osc = c.createOscillator()
        const gain = c.createGain()
        osc.type = type
        osc.frequency.setValueAtTime(n.f, t)
        gain.gain.setValueAtTime(vol, t)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + n.d * 0.95)
        osc.connect(gain)
        gain.connect(c.destination)
        osc.start(t)
        osc.stop(t + n.d)
      }
      t += n.d
    }
  }

  return {
    play(name: SoundName, opts: { force?: boolean } = {}): void {
      const { hyper, muted } = store.get()
      if (!opts.force && (!hyper || muted)) return
      const c = context()
      if (!c) return
      if (c.state === 'suspended') void c.resume()
      if (name === 'anthem') schedule(c, 'square', anthemNotes(), 0.06)
      else schedule(c, SFX[name].type, SFX[name].notes, SFX[name].vol)
    },
  }
}

export const sound = createSound(hyperStore)
