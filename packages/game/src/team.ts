import type { Digimon, Grade } from './types'

const GRADE_RANK: Record<Grade, number> = { D: 0, C: 1, B: 2, A: 3, S: 4, SS: 5, SSS: 6 }

/** Whether a team holds two Digimon in the same current form, which INV7 forbids. */
export function hasRepeatedForm(species: readonly string[]): boolean {
  return new Set(species).size !== species.length
}

/**
 * The team members an evolution pushes out because their form repeats (INV13): of two in the same
 * form, the lower level leaves, then the smaller, then the lower original grade; a full tie takes
 * both out. Nothing else breaks the tie.
 */
export function formConflicts(
  members: readonly (Pick<Digimon, 'species' | 'level' | 'size' | 'origin'> & { id: string })[],
): string[] {
  // An egg-less Digimon (a fusion) ranks under every grade.
  const key = (each: (typeof members)[number]) => [
    each.level,
    each.size,
    each.origin ? GRADE_RANK[each.origin.grade] : -1,
  ]
  const compare = (a: number[], b: number[]) =>
    a.reduce((order, value, index) => order || value - (b[index] ?? 0), 0)
  const out: string[] = []
  for (const species of new Set(members.map((each) => each.species))) {
    const same = members
      .filter((each) => each.species === species)
      .sort((a, b) => compare(key(b), key(a)))
    const [top, second] = same
    if (!top || !second) continue
    const tied = compare(key(top), key(second)) === 0
    for (const each of tied ? same : same.slice(1)) out.push(each.id)
  }
  return members.filter((each) => out.includes(each.id)).map((each) => each.id)
}
