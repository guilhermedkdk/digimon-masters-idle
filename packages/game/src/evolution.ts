import { cumulativeExperience, JOGRESS_GRADES } from './balance'
import { gainDigimonExperience } from './progression'
import type { Digimon, Evolution, FusionRecipe, Grade } from './types'

/** What an evolution did: the Digimon in its new species and the chip it spent. */
export type EvolveResult<T extends Digimon> =
  | { kind: 'evolved'; digimon: T; chip: string; chipCost: number }
  | { kind: 'refused'; reason: 'wrongSpecies' | 'levelTooLow' | 'missingChip' }

/**
 * Evolves a Digimon along one edge of the evolution graph. Evolution is permanent and keeps
 * everything but the species (GDD 9); stats follow from the new species. `chips` is how many of
 * the required chip the account holds.
 */
export function evolve<T extends Digimon>(input: {
  digimon: T
  evolution: Evolution
  chips: number
}): EvolveResult<T> {
  const { digimon, evolution } = input
  if (digimon.species !== evolution.from) return { kind: 'refused', reason: 'wrongSpecies' }
  if (digimon.level < evolution.level) return { kind: 'refused', reason: 'levelTooLow' }
  if (input.chips < evolution.chipCost) return { kind: 'refused', reason: 'missingChip' }
  return {
    kind: 'evolved',
    digimon: { ...digimon, species: evolution.to },
    chip: evolution.chip,
    chipCost: evolution.chipCost,
  }
}

/** What a Jogress did: the new Digimon and the chips left. */
export type FuseResult =
  | { kind: 'fused'; digimon: Digimon; chips: number }
  | { kind: 'refused'; reason: 'sameDigimon' | 'wrongSpecies' | 'levelTooLow' | 'missingChip' }

/** Progression experience gathered since level 1, partial progress included, reserve apart (J4). */
export function totalExperience(digimon: Pick<Digimon, 'level' | 'xp'>): number {
  return cumulativeExperience(digimon.level) + digimon.xp
}

/** A persisted fraction raised to its second decimal (BAL3), past float noise in the third. */
export function ceilHundredths(value: number): number {
  return Math.ceil(Math.round(value * 1000) / 10) / 100
}

function jogressGrade(size: number): Grade {
  return JOGRESS_GRADES.find(([, upTo]) => size <= upTo)?.[0] ?? 'SSS'
}

/**
 * Fuses two different Digimon of a recipe, in any order, into its result (J1 to J12). Both must
 * be at the recipe level; it spends the recipe's chips. The result averages the experience
 * gathered since level 1 and the size, sums the reserves, takes its grade from that size, and both
 * parents are consumed. The server still checks that the two are distinct rows.
 */
export function fuse(input: {
  first: Digimon
  second: Digimon
  recipe: FusionRecipe
  chips: number
}): FuseResult {
  const { first, second, recipe } = input
  if (first === second) return { kind: 'refused', reason: 'sameDigimon' }
  const [a, b] = recipe.parents
  const matches =
    (first.species === a && second.species === b) || (first.species === b && second.species === a)
  if (!matches) return { kind: 'refused', reason: 'wrongSpecies' }
  if (first.level < recipe.level || second.level < recipe.level) {
    return { kind: 'refused', reason: 'levelTooLow' }
  }
  if (input.chips < recipe.chipCost) return { kind: 'refused', reason: 'missingChip' }
  const experience = ceilHundredths((totalExperience(first) + totalExperience(second)) / 2)
  // The average is capped by XP3 and XP5, and the reserves of both add up in the result's
  // (provisional, DEV-47).
  const { level, xp, reserve } = gainDigimonExperience(
    { level: 1, xp: 0, reserve: first.reserve + second.reserve },
    experience,
  )
  const size = ceilHundredths((first.size + second.size) / 2)
  return {
    kind: 'fused',
    digimon: {
      species: recipe.result,
      level,
      xp,
      reserve,
      size,
      origin: { grade: jogressGrade(size), upgrade: 0 },
    },
    chips: input.chips - recipe.chipCost,
  }
}
