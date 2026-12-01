import { HATCH_MS, MAX_UPGRADE, SIZE_RANGES } from './balance'
import { createRandom } from './random'
import type { Digimon, Egg, Grade } from './types'

/** The sizes an egg can still hatch with: its lower bound rises a tenth of the width per upgrade. */
export function sizeRange(egg: Pick<Egg, 'grade' | 'upgrade'>): { min: number; max: number } {
  const { min, max } = SIZE_RANGES[egg.grade]
  const upgrade = Math.min(MAX_UPGRADE, Math.max(0, egg.upgrade))
  return { min: min + ((max - min) / MAX_UPGRADE) * upgrade, max }
}

/** How long an egg of this grade stays in the incubator. */
export function hatchDurationMs(grade: Grade): number {
  return HATCH_MS[grade]
}

/**
 * The rookie of the egg's line, at level 1, with a whole size drawn uniformly from the egg's
 * range (formulas 1.1). The seed comes from the server; the same seed hatches the same size.
 */
export function hatch(input: { egg: Egg; seed: string }): Digimon {
  const { min, max } = sizeRange(input.egg)
  return {
    species: input.egg.line,
    level: 1,
    size: createRandom(input.seed).integer(Math.ceil(min), Math.floor(max)),
    origin: { grade: input.egg.grade, upgrade: input.egg.upgrade },
  }
}
