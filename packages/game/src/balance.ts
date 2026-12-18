import type { Random } from './random'
import type { Grade, PotionKind, Stage } from './types'

// Every number here comes from docs/game-design/, tagged with its state there.
// "provisional" marks a value the game design has not defined yet (docs/SPEC.md, Lacunas).

export const BASE_BUDGET = 200 // approved (GDD 11, O1)
export const HP_PER_VIT = 2 // approved (VIT1): max HP is twice the VIT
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
export const BOSS_START_ENERGY = 600 // approved (B6): both bars of every Farm and Hunt boss fight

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

// Approved for D to S (INV10). SS and SSS come after the MVP and are not extrapolated: they keep
// S's time only because no MVP egg has them.
export const HATCH_MS = {
  D: 30 * 60_000,
  C: 80 * 60_000,
  B: 210 * 60_000,
  A: 540 * 60_000,
  S: 1440 * 60_000,
  SS: 1440 * 60_000,
  SSS: 1440 * 60_000,
} as const satisfies Record<Grade, number>

// Energy a recycled egg gives, by grade and whatever its upgrade (INV3, INV4). SS and SSS as S.
export const RECYCLE_ENERGY = {
  D: 10,
  C: 20,
  B: 30,
  A: 50,
  S: 100,
  SS: 100,
  SSS: 100,
} as const satisfies Record<Grade, number>

export const DNA_PER_EGG = 100 // approved (AQ-O1)
export const BITS_PER_EGG = 1000 // approved (ECO11)

// GDD AQ-O3: conventional MVP eggs use D through S; SS and SSS remain future grades.
export const GRADE_ODDS = {
  D: 490,
  C: 300,
  B: 150,
  A: 50,
  S: 10,
  SS: 0,
  SSS: 0,
} as const satisfies Record<Grade, number>

// One attempt toward each destination +1 to +10: its energy and its odds in per mille (approved,
// AQ-O4). Protection changes only the consequence of a break (ECO24).
export const UPGRADE_STEPS = [
  { energy: 10, success: 1000, failure: 0, destroyed: 0 },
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

// J6: a Jogress takes the lowest grade whose range holds its size, by the upper bound of each.
export const JOGRESS_GRADES = [
  ['D', 110],
  ['C', 122],
  ['B', 135],
  ['A', 148],
  ['S', 160],
  ['SS', 170],
  ['SSS', 180],
] as const satisfies readonly (readonly [Grade, number])[]

/** GDD XP4: experience needed to advance from `level` to the next level. */
export function experienceToNext(level: number): number {
  return 10 * (level + 9) ** 2
}

/** Formulas §5: experience gathered from level 1 to reach `level`, C(L), a whole number. */
export function cumulativeExperience(level: number): number {
  return (10 * ((level + 8) * (level + 9) * (2 * level + 17) - 1710)) / 6
}

export const MAX_DIGIMON_LEVEL = 100 // approved (XP3); the account and the Tamer have no cap
// Approved (XP5): progression past C(100) = 4,254,690 goes to the reserve.
export const DIGIMON_EXPERIENCE_CAP = cumulativeExperience(MAX_DIGIMON_LEVEL)

export const OFFLINE_REWARD = 0.5 // approved (PROG13): offline farm pays half
export const OFFLINE_QUOTA_MS = 6 * 3_600_000 // approved (PROG14): offline farm time per server day
export const ONLINE_GRACE_MS = 2 * 60_000 // provisional (DEV-40): online until this long after a request
export const DAY_MS = 24 * 3_600_000
export const DAY_START_MS = 3 * 3_600_000 // provisional (DEV-40): the server day turns at 0 h in Brasília
// Provisional (DEV-40): one settlement looks back at most this far, so a long absence stays cheap.
export const SETTLEMENT_LOOKBACK_MS = 3 * DAY_MS

export const REST_MS = 2000 // approved (Digi-C11): interval between farm battles, potions included

// Price in bits and heal of each potion: absolute HP plus a share of max HP (ECO7, ECO8, ECO37),
// from the largest, which the automatic potion drinks first (ECO10).
export const POTIONS = {
  ultimate: { price: 600, heal: 0, share: 0.5 },
  superior: { price: 375, heal: 2000, share: 0 },
  large: { price: 180, heal: 800, share: 0 },
  medium: { price: 75, heal: 300, share: 0 },
  small: { price: 30, heal: 100, share: 0 },
} as const satisfies Record<PotionKind, { price: number; heal: number; share: number }>

export const START_BITS = 1000 // approved (ECO27)
export const START_POTIONS = 20 // approved (ECO28): Small HP Potions
export const STARTER_ORIGIN = { grade: 'C', upgrade: 0 } as const // approved grade (AQ-O7); +0 provisional (DEV-18)

// Drops per victory, in chances out of DROP_SCALE.
export const DROP_SCALE = 100_000
// ECO34: each enemy of a farm map drops 1, 2 or 3 DNA of its line, never none.
export const DNA_ODDS = [
  { amount: 1, chance: 60_000 },
  { amount: 2, chance: 30_000 },
  { amount: 3, chance: 10_000 },
] as const

/**
 * XP-B (XP10): experience per defeated enemy of `level` for each eligible Digimon, whatever the
 * player's level. The credit keeps two decimals, rounded up (BAL3); where to round is provisional
 * (DEV-41).
 */
export function experiencePerEnemy(level: number): number {
  // (4N² + 84N + 446) / 30 in hundredths, kept whole so the rounding sees no float error.
  return Math.ceil(((4 * level ** 2 + 84 * level + 446) * 10) / 3) / 100
}

/**
 * XP-Alpha (XP10, Formulas §5): experience per defeated enemy of `level` for each eligible Digimon,
 * x(M) / (2.7 + 8.9 · max(0, (M − 5)/95)). Same precision as the XP-B; the account and the Tamer
 * keep the XP-B (provisional, DEV-47).
 */
export function alphaExperiencePerEnemy(level: number): number {
  // x(M) · 95 / (256.5 + 8.9 · max(0, M − 5)), scaled to whole numbers so the rounding is exact.
  const numerator = (4 * level ** 2 + 84 * level + 446) * 9500
  return Math.ceil(numerator / (3 * (2565 + 89 * Math.max(0, level - 5)))) / 100
}

/** ECO33: bits per defeated enemy, a whole number drawn evenly between the two lines of its level. */
export function bitsPerEnemy(level: number, random: Random): number {
  const above = level - 1
  return random.integer(8 + Math.ceil((942 * above) / 199), 11 + Math.floor((1039 * above) / 199))
}

// HUNT5: every 10 full minutes of online farm, the boss of a farm map shows up on a 66% roll.
export const BOSS_CYCLE_MS = 10 * 60_000
export const BOSS_CHANCE = 66_000 // out of DROP_SCALE
// HUNT6: more than a minute offline, or ten minutes out of any combat even online, reset the boss
// clocks.
export const BOSS_ABSENCE_MS = 60_000
export const OUT_OF_COMBAT_MS = 10 * 60_000
// HUNT2 and HUNT3: each member of a farm map's boss pays 5 DNA of its line, a 5% roll for an egg
// of it, five times the bits and three times the experience of a common enemy of its level.
export const FARM_BOSS = { dna: 5, eggChance: 5000, bits: 5, experience: 3 } as const

// HUNT11: every Hunt victory rolls the total of generic chips, 1 to 5 at 40/30/15/10/5%, and on
// its own one egg protection at 33%.
export const HUNT_CHIP_ODDS = [
  { amount: 1, chance: 40_000 },
  { amount: 2, chance: 30_000 },
  { amount: 3, chance: 15_000 },
  { amount: 4, chance: 10_000 },
  { amount: 5, chance: 5_000 },
] as const
export const HUNT_PROTECTION_CHANCE = 33_000 // approved (HUNT11), out of DROP_SCALE
// Provisional (DEV-46): the server sees a disconnection only as missing requests, so a Hunt battle
// counts if it ends within this long of the last request; the client asks every 10 s meanwhile.
export const HUNT_LINK_MS = 20_000

export const EGG_LIMIT = 100 // approved (INV2): eggs outside the incubator
