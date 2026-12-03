import type { Grade, PotionKind, Stage } from './types'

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

export const DNA_PER_EGG = 100
export const BITS_PER_EGG = 1_000

// AQ-O3: conventional MVP eggs use D through S; SS and SSS remain future grades.
export const GRADE_ODDS = {
  D: 490,
  C: 300,
  B: 150,
  A: 50,
  S: 10,
  SS: 0,
  SSS: 0,
} as const satisfies Record<Grade, number>

/** One entry for each destination +1 through +10; odds are per mille. */
export const UPGRADE_STEPS = [
  { energy: 10, success: 1_000, failure: 0, destroyed: 0 },
  { energy: 15, success: 950, failure: 50, destroyed: 0 },
  { energy: 25, success: 900, failure: 100, destroyed: 0 },
  { energy: 40, success: 850, failure: 150, destroyed: 0 },
  { energy: 65, success: 800, failure: 200, destroyed: 0 },
  { energy: 100, success: 710, failure: 250, destroyed: 40 },
  { energy: 150, success: 620, failure: 300, destroyed: 80 },
  { energy: 200, success: 530, failure: 350, destroyed: 120 },
  { energy: 250, success: 440, failure: 400, destroyed: 160 },
  { energy: 300, success: 350, failure: 450, destroyed: 200 },
] as const

export const FUSION_BITS = 1000 // provisional

/** Experience from +level to the next: round(100 × N^1.5) (provisional). */
export function experienceToNext(level: number): number {
  return Math.round(100 * level ** 1.5)
}

export const OFFLINE_CAP_MS = 8 * 3_600_000 // provisional
export const REST_MS = 3000 // provisional: interval between farm battles, when potions are used
export const DNA_PER_VICTORY = 1 // provisional
/** Rookie challenge: calibrated at 720 victories/h for 30 chips/h and 0.5 protection/h. */
export const DROP_CHANCE_SCALE = 100_000_000
export const CHIP_CHANCE = 4_166_667
export const PROTECTION_CHANCE = 69_444

export const POTIONS = {
  small: { price: 30, heal: { kind: 'flat', amount: 50 } },
  medium: { price: 75, heal: { kind: 'flat', amount: 150 } },
  large: { price: 180, heal: { kind: 'flat', amount: 400 } },
  superior: { price: 375, heal: { kind: 'flat', amount: 1_000 } },
  ultimate: { price: 600, heal: { kind: 'fraction', amount: 0.5 } },
} as const satisfies Record<
  PotionKind,
  { price: number; heal: { kind: 'flat' | 'fraction'; amount: number } }
>

/** Experience each surviving Digimon and the active Tamer earn per defeated enemy (provisional). */
export function experiencePerEnemy(enemyGrowth: number): number {
  return Math.round(10 * enemyGrowth)
}

/** Bits per defeated enemy (provisional). */
export function bitsPerEnemy(enemyGrowth: number): number {
  return Math.round(5 * enemyGrowth)
}

export const BOSS_COOLDOWN_MS = 3_600_000 // provisional
export const BOSS_DNA = 50 // provisional: DNA of the boss's species per victory
export const BOSS_REWARD_MULTIPLIER = 10 // provisional: a boss pays like ten enemies of its level

export const EGG_LIMIT = 100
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
