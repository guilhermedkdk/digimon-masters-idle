import type { Grade, Stage } from './types'

// Every number here comes from docs/game-design/, tagged with its state there.
// "provisional" marks a value the game design has not defined yet (docs/SPEC.md, Lacunas).

export const BASE_BUDGET = 200 // approved (GDD 11, O1)
export const GROWTH_K = 50 // approved (P2)
export const GROWTH_EXPONENT = 1.5 // approved (P2)

export const ELN_LINEAR_LIMIT = 1.8 // approved (H13): F(r) = r up to here
export const ELN_SOFT_WIDTH = 0.2 // approved (H13): how fast F bends toward its asymptote of 2
export const ELN_LEVEL_GAIN = 0.1 // approved (H13): the most level adds on top of SKI

export const MITIGATION_K0 = 40 // approved (M2)
export const MITIGATION_DEFENSE_EXPONENT = 0.9 // approved (M2, gamma)
export const MITIGATION_LEVEL_GAP_EXPONENT = 1 // approved (M2, delta)
export const MITIGATION_CAP = 0.9 // approved (M2, m_max)

export const AFFINITY_ADVANTAGE = 1.2 // approved (AF6–AF8)
export const FREE_ADVANTAGE = 1.1 // approved, offensive only (GDD 12.26)

export const ENERGY_CAPACITY = 1000 // approved as 100 points (D13), kept in tenths

export const MAX_BATTLE_MS = 120_000 // provisional (DEV-05): no winner by then is an impasse

export const STAGE_MULTIPLIER = {
  rookie: 1,
  champion: 1.5,
  ultimate: 2.25,
} as const satisfies Record<Stage, number> // approved (E3)

export const MAX_UPGRADE = 10 // approved (Q3)

// Size range at +0 for each grade, in percent; each upgrade adds a tenth of the width to the
// lower bound (approved, Q15).
export const SIZE_RANGES = {
  D: { min: 80, max: 110 },
  C: { min: 92, max: 122 },
  B: { min: 105, max: 135 },
  A: { min: 118, max: 148 },
  S: { min: 130, max: 160 },
  SS: { min: 150, max: 170 },
  SSS: { min: 170, max: 180 },
} as const satisfies Record<Grade, { min: number; max: number }>

// Provisional: 10 min for D, doubling with each grade.
export const HATCH_MS = {
  D: 10 * 60_000,
  C: 20 * 60_000,
  B: 40 * 60_000,
  A: 80 * 60_000,
  S: 160 * 60_000,
  SS: 320 * 60_000,
  SSS: 640 * 60_000,
} as const satisfies Record<Grade, number>

export const DATA_PER_EXCHANGE = 100 // provisional, the responsible's example

// Provisional chance of each grade in an egg exchange, in per mille (they add up to 1000).
export const GRADE_ODDS = {
  D: 400,
  C: 280,
  B: 180,
  A: 90,
  S: 40,
  SS: 9,
  SSS: 1,
} as const satisfies Record<Grade, number>

// Provisional odds per attempt, in per mille: up to +4 nothing breaks; from +5 an attempt can
// destroy the egg. Protection changes only the consequence of a destruction (GDD 8.3).
export const UPGRADE_ODDS = {
  safe: { success: 800, failure: 200, destroyed: 0 },
  risky: { success: 500, failure: 350, destroyed: 150 },
} as const
export const FIRST_RISKY_UPGRADE = 5 // provisional: "around +5" was only an example

export const FUSION_BITS = 1000 // provisional

/** Experience from +level to the next: round(100 × N^1.5) (provisional). */
export function experienceToNext(level: number): number {
  return Math.round(100 * level ** 1.5)
}

export const OFFLINE_CAP_MS = 8 * 3_600_000 // provisional
export const REST_MS = 3000 // provisional: interval between farm battles, when potions are used
export const POTION_HEAL = 0.3 // provisional: share of max HP a potion heals
export const DATA_PER_VICTORY = 1 // provisional
export const CHIP_CHANCE = 50 // provisional, per mille per victory in the resource map
export const PROTECTION_CHANCE = 30 // provisional, per mille per victory in the resource map

/** Experience each surviving Digimon and the active Tamer earn per defeated enemy (provisional). */
export function experiencePerEnemy(enemyGrowth: number): number {
  return Math.round(10 * enemyGrowth)
}

/** Bits per defeated enemy (provisional). */
export function bitsPerEnemy(enemyGrowth: number): number {
  return Math.round(5 * enemyGrowth)
}

export const BOSS_MEAN_INTERVAL_MS = 10 * 60_000 // provisional: mean farm time until the boss (B2)
export const BOSS_DATA = 50 // provisional: Data of the boss's line per victory
export const BOSS_REWARD_MULTIPLIER = 10 // provisional: a boss pays like ten enemies of its level
export const BOSS_CHIP_CHANCE = 250 // provisional, per mille per boss victory

export const POTION_PRICE = 20 // provisional, in bits
export const EGG_LIMIT = 50 // provisional: eggs an account keeps; the exchange stops when full
export const SECOND_TAMER_LEVEL = 10 // provisional: the other Tamer of the starter group opens here

const GRADE_ORDER = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'] as const satisfies readonly Grade[]

/** Bits an egg sells for (provisional): 10 × (grade position + 1). */
export function eggPrice(grade: Grade): number {
  return 10 * (GRADE_ORDER.indexOf(grade) + 1)
}

/** Bits a dismissed Digimon gives (provisional): round(20 × G(N) × E). */
export function dismissPrice(input: { level: number; stage: Stage }): number {
  const growth = (1 + (input.level - 1) / GROWTH_K) ** GROWTH_EXPONENT
  return Math.round(20 * growth * STAGE_MULTIPLIER[input.stage])
}
