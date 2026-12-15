import type { Evolution, World } from '@dmi/game'

/** One way forward from a form: a plain evolution, or a Jogress with a partner form. */
export interface LineageStep {
  species: string
  level: number
  /** Set when the player can take this step alone. */
  evolution?: Evolution
  /** The other parent of a Jogress. */
  partner?: string
}

/** A form's place in its line: what came before, and each way forward with what follows it. */
export interface Lineage {
  before: string[]
  /** Both parents, when this form comes from a Jogress. */
  parents?: readonly [string, string]
  next: { step: LineageStep; later: LineageStep[] }[]
}

type Paths = Pick<World, 'species' | 'evolutions' | 'recipes'>

function stepsFrom(species: string, world: Paths): LineageStep[] {
  return [
    ...world.evolutions
      .filter(({ from }) => from === species)
      .map((evolution) => ({ species: evolution.to, level: evolution.level, evolution })),
    ...world.recipes
      .filter(({ parents }) => parents.includes(species))
      .map(({ parents, result, level }) => ({
        species: result,
        level,
        partner: parents.find((parent) => parent !== species) ?? species,
      })),
  ]
}

// A Jogress result descends from the parent of its own line.
function previous(species: string, world: Paths): string | undefined {
  const evolved = world.evolutions.find(({ to }) => to === species)
  if (evolved) return evolved.from
  const parents = world.recipes.find(({ result }) => result === species)?.parents
  const line = world.species[species]?.line
  return parents?.find((parent) => world.species[parent]?.line === line) ?? parents?.[0]
}

/** Where `species` stands in its line, read from the world's evolutions and recipes. */
export function lineageOf(species: string, world: Paths): Lineage {
  const before: string[] = []
  for (let at = previous(species, world); at && !before.includes(at); at = previous(at, world)) {
    before.unshift(at)
  }
  const parents = world.recipes.find(({ result }) => result === species)?.parents
  return {
    before,
    ...(parents ? { parents } : {}),
    next: stepsFrom(species, world).map((step) => ({
      step,
      later: stepsFrom(step.species, world),
    })),
  }
}
