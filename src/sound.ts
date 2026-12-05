import { useSyncExternalStore } from 'react'

/**
 * Sound effects made in code (Web Audio), no files. Never tied to right or wrong:
 * the same sounds play whatever the answer. Read-aloud (Listen) is separate and not muted by this.
 */
const KEY = 'ischool.placement.muted'
let muted = (() => { try { return localStorage.getItem(KEY) === '1' } catch { return false } })()
const subs = new Set<() => void>()
export function setMuted(m: boolean) {
  muted = m
  try { localStorage.setItem(KEY, m ? '1' : '0') } catch { /* private mode */ }
  subs.forEach(f => f())
}
export const useMuted = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => muted)

let ctx: AudioContext | null = null
let out: BiquadFilterNode | null = null
/** One soft note: a frequency glide with a quick fade in and out. */
function tone(from: number, to: number, ms: number, { type = 'sine' as OscillatorType, vol = 0.12, delay = 0, attack = 15 } = {}) {
  if (muted) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    // A gentle high cut on every sound takes off the harsh, itchy edge.
    if (!out) { out = ctx.createBiquadFilter(); out.type = 'lowpass'; out.frequency.value = 5000; out.connect(ctx.destination) }
    const t = ctx.currentTime + delay / 1000, end = t + ms / 1000
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(from, t)
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, end)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + attack / 1000)
    g.gain.exponentialRampToValueAtTime(0.0001, end)
    o.connect(g).connect(out)
    o.start(t); o.stop(end + 0.02)
  } catch { /* no audio on this device */ }
}

export const sfx = {
  /** Picking or dropping an answer card. */
  tap: () => tone(660, 520, 70, { vol: 0.139 }),
  /** Next: the rocket moves along the bar. */
  // Three-note climb: a quick "ta-ta-ting" going up.
  whoosh: () => [1047, 1319, 1568].forEach((f, i) => tone(f, f, 110, { type: 'triangle', vol: 0.18, delay: i * 65 })),
  /** Last screen: the rocket takes off. Three rising notes. */
  liftoff: () => [523, 659, 784].forEach((f, i) => tone(f, f * 1.02, 380, { type: 'triangle', vol: 0.173, delay: 200 + i * 140 })),
  /** A stage moves one step (robot, bee, game, scene). */
  step: () => tone(440, 400, 60, { vol: 0.087 }),
  /** The robot meets a wall or rock, as the stage shows. */
  bump: () => tone(160, 90, 140, { type: 'triangle', vol: 0.156 }),
}
