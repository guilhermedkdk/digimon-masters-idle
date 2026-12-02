import { FUSION_BITS } from './balance'
import type { Digimon, Evolution, FusionRecipe } from './types'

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

/** What a fusion did: the new Digimon and the bits left. */
export type FuseResult =
  | { kind: 'fused'; digimon: Digimon; bits: number }
  | { kind: 'refused'; reason: 'sameDigimon' | 'wrongSpecies' | 'levelTooLow' | 'notEnoughBits' }

/**
 * Fuses two different Digimon of a recipe, in any order, into its result. Both must be at the
 * recipe level; the result takes the average size and level, rounded down, and both are
 * consumed. The server still checks that the two are distinct rows.
 */
export function fuse(input: {
  first: Digimon
  second: Digimon
  recipe: FusionRecipe
  bits: number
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
  if (input.bits < FUSION_BITS) return { kind: 'refused', reason: 'notEnoughBits' }
  return {
    kind: 'fused',
    digimon: {
      species: recipe.result,
      level: Math.floor((first.level + second.level) / 2),
      xp: 0,
      size: Math.floor((first.size + second.size) / 2),
      origin: null,
    },
    bits: input.bits - FUSION_BITS,
  }
}
