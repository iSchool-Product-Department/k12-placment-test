import { describe, expect, it } from 'vitest'
import bankJson from '../data/bank.json'
import { seeded, simulate, startGrade } from '../engine/engine'
import type { Question } from '../engine/types'
import { why } from './AdminApp'

const bank = bankJson as Question[]
describe('admin: the reason in one sentence', () => {
  it('says up, down or same to match the placement, and names the level', () => {
    const rng = seeded(5), seen = new Set<string>()
    for (let i = 0; i < 400; i++) {
      const age = 6 + Math.floor(rng() * 13), r = simulate(rng() * 8 - 1, age, bank, undefined, rng), g = r.placement!.grade, g0 = startGrade(age), w = why(r)
      const kind = r.tier!.reasons.includes('forcedExplorers') ? 'warm' : g > g0 ? 'up' : g < g0 ? 'down' : 'same'
      seen.add(kind)
      expect(w, w).toContain({ warm: 'warm-up', up: 'moved them up', down: 'placed them in', same: 'fit Grade' }[kind])
      expect(w).toContain(`Grade ${g}`)
      expect(w).toMatch(/Level [123]: /)
      expect(w).not.toMatch(/undefined|NaN/)
    }
    expect([...seen].sort()).toEqual(['down', 'same', 'up', 'warm'])
  })
})
