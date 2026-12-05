import type { Tier } from '../engine/types'

/** Level 1, 2, 3 colors (stored as Explorers, Creators, Innovators). */
export const TIER_STYLE: Record<Tier, { bg: string; fg: string; dot: string; blurb: string }> = {
  Explorers: { bg: 'bg-[#FFF1E5]', fg: 'text-orange-deep', dot: '#FF7F1C', blurb: 'Slower pace, more guided practice.' },
  Creators: { bg: 'bg-sky', fg: 'text-deep', dot: '#056FEC', blurb: 'Ready for the grade at the normal pace.' },
  Innovators: { bg: 'bg-[#FFF8CC]', fg: 'text-[#8A6A00]', dot: '#E5B800', blurb: 'Strong for this grade. Give extension challenges.' },
}
