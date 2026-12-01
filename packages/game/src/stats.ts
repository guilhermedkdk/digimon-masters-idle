import {
  BASE_BUDGET,
  FORM_MULTIPLIER,
  GROWTH_EXPONENT,
  GROWTH_K,
  STAGE_MULTIPLIER,
} from './balance'
import type { Sheet, Stage, Stats } from './types'

/** The level curve G(N) that scales every natural stat (GDD 11). */
export function growth(level: number): number {
  return (1 + (level - 1) / GROWTH_K) ** GROWTH_EXPONENT
}

/**
 * The stats a Digimon has on its own: budget `200 × G(N) × E × size/100 × F`, split by the
 * species distribution. `size` is in percent (80 to 180).
 */
export function naturalStats(input: {
  stage: Stage
  distribution: Stats
  level: number
  size: number
}): Stats {
  const budget =
    BASE_BUDGET *
    growth(input.level) *
    STAGE_MULTIPLIER[input.stage] *
    (input.size / 100) *
    FORM_MULTIPLIER
  const { hp, atk, ski, def } = input.distribution
  return { hp: budget * hp, atk: budget * atk, ski: budget * ski, def: budget * def }
}

/** Natural HP rounded to a whole number, at least 1: the HP a Digimon has at full health. */
export function maxHp(input: { sheet: Sheet; level: number; size: number }): number {
  const stats = naturalStats({ ...input.sheet, level: input.level, size: input.size })
  return Math.max(1, Math.round(stats.hp))
}
