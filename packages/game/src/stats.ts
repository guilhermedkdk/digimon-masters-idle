import {
  BASE_BUDGET,
  ELN_LEVEL_GAIN,
  ELN_LINEAR_LIMIT,
  ELN_SOFT_WIDTH,
  GROWTH_EXPONENT,
  GROWTH_K,
  HP_PER_VIT,
  STAGE_MULTIPLIER,
} from './balance'
import type { Linear, Scaled, Sheet, Stage, Stats } from './types'

/** The level curve G(N) that scales every natural stat (GDD 11). */
export function growth(level: number): number {
  return (1 + (level - 1) / GROWTH_K) ** GROWTH_EXPONENT
}

/**
 * The stats a Digimon has on its own: budget `200 × G(N) × E × size/100 × F`, split by the
 * species distribution. `size` is in percent (80 to 180); F is 1 unless the sheet says otherwise.
 */
export function naturalStats(input: {
  stage: Stage
  distribution: Stats
  form?: number
  level: number
  size: number
}): Stats {
  const budget =
    BASE_BUDGET *
    growth(input.level) *
    STAGE_MULTIPLIER[input.stage] *
    (input.size / 100) *
    (input.form ?? 1)
  const { vit, atk, ski, def } = input.distribution
  return { vit: budget * vit, atk: budget * atk, ski: budget * ski, def: budget * def }
}

/** Twice the natural VIT, rounded, at least 1: the HP a Digimon has at full health (VIT1). */
export function maxHp(input: { sheet: Sheet; level: number; size: number }): number {
  const stats = naturalStats({ ...input.sheet, level: input.level, size: input.size })
  return Math.max(1, Math.round(HP_PER_VIT * stats.vit))
}

/**
 * A limited effect's value by the ELN (formulas 3.22, GDD H13): `reference × F(r)`, with
 * `r = SKI / (k0 × G(N)) × [1 + 0.1 × (1 − 1/G(N))]`. F is linear up to r = 1.8 and then bends
 * toward, never reaching, twice the reference. `ski` is the executor's effective SKI.
 */
export function eln(scaled: Scaled, executor: { ski: number; level: number }): number {
  const g = growth(executor.level)
  const r = (Math.max(0, executor.ski) / (scaled.k0 * g)) * (1 + ELN_LEVEL_GAIN * (1 - 1 / g))
  const f =
    r <= ELN_LINEAR_LIMIT ? r : 2 - ELN_SOFT_WIDTH / (1 + (r - ELN_LINEAR_LIMIT) / ELN_SOFT_WIDTH)
  return Math.max(scaled.minimum ?? 0, scaled.reference * f)
}

/** An Alpha intensity at the executor's effective SKI (ALN3): `min(cap, base + perSki × SKI)`. */
export function linearIntensity(value: Linear, ski: number): number {
  return Math.min(value.cap, value.base + value.perSki * Math.max(0, ski))
}
