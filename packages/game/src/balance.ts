import type { Stage } from './types'

// Every number here comes from docs/game-design/, tagged with its state there.
// "provisional" marks a value the game design has not defined yet (docs/SPEC.md, Lacunas).

export const BASE_BUDGET = 200 // approved (GDD 11, O1)
export const GROWTH_K = 50 // approved (P2)
export const GROWTH_EXPONENT = 1.5 // approved (P2)
export const FORM_MULTIPLIER = 1 // approved for every MVP form (E6)

export const MITIGATION_K0 = 40 // approved (M2)
export const MITIGATION_DEFENSE_EXPONENT = 0.9 // approved (M2, gamma)
export const MITIGATION_LEVEL_GAP_EXPONENT = 1 // approved (M2, delta)
export const MITIGATION_CAP = 0.9 // approved (M2, m_max)

export const AFFINITY_ADVANTAGE = 1.2 // approved (AF6–AF8)
export const FREE_ADVANTAGE = 1.1 // approved, offensive only (GDD 12.26)

export const ENERGY_CAPACITY = 1000 // approved as 100 points (D13), kept in tenths

export const MAX_BATTLE_MS = 120_000 // provisional: no winner by then counts as a defeat

export const STAGE_MULTIPLIER = {
  rookie: 1,
  champion: 1.5,
  ultimate: 2.25,
} as const satisfies Record<Stage, number> // approved (E3)
