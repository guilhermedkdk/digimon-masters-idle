import type { Digimon, Farm, World } from '../src'
import { agumon, gabumon } from './fixtures'

/** A small world for farm tests: Gabumon in Data maps, with and without a boss, and a resource map. */
export const testWorld: World = {
  species: {
    agumon: { ...agumon, line: 'agumon', state: 'approved' },
    gabumon: { ...gabumon, line: 'gabumon', state: 'approved' },
  },
  evolutions: [],
  recipes: [],
  maps: [
    {
      id: 'forest',
      enemies: ['gabumon'],
      levels: { min: 1, max: 1 },
      reward: 'data',
      boss: null,
      unlock: { afterBossOf: null, tamerLevel: 1 },
    },
    {
      id: 'lair',
      enemies: ['gabumon'],
      levels: { min: 1, max: 1 },
      reward: 'data',
      boss: { species: 'agumon', level: 5 },
      unlock: { afterBossOf: null, tamerLevel: 1 },
    },
    {
      id: 'cave',
      enemies: ['gabumon'],
      levels: { min: 1, max: 1 },
      reward: 'items',
      boss: null,
      unlock: { afterBossOf: 'forest', tamerLevel: 1 },
    },
    {
      id: 'arena',
      enemies: ['gabumon'],
      levels: { min: 10, max: 10 },
      reward: 'data',
      boss: { species: 'agumon', level: 50 },
      unlock: { afterBossOf: null, tamerLevel: 1 },
    },
  ],
  tamers: { tai: { passive: { kind: 'atk', bonus: 0.1 }, state: 'approved' } },
  starterGroups: [],
  chips: ['chip-fire', 'chip-ice'],
}

export function digimon(species: string, level: number, overrides: Partial<Digimon> = {}): Digimon {
  return { species, level, xp: 0, size: 100, origin: null, ...overrides }
}

/** A farm that starts its first battle at instant 0, its skills in field order. */
export function farm(overrides: Partial<Farm> = {}): Farm {
  const team = overrides.team ?? [{ digimon: digimon('agumon', 30), hp: 129 }]
  return {
    map: 'forest',
    team,
    skillOrder: team.map((_, index) => (index + 1) as 1 | 2 | 3),
    tamer: { id: 'tai', level: 1, xp: 0 },
    potions: 0,
    potionThreshold: 0.5,
    lastSettledAt: 0,
    nextBattleAt: 0,
    battleIndex: 0,
    nextBossAt: null,
    status: 'farming',
    ...overrides,
  }
}
