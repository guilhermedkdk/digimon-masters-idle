import type { Digimon, Farm, PotionKind, World } from '../src'
import { agumon, gabumon } from './fixtures'

/** A small world for farm tests: Gabumon in Farm maps, with and without a boss, and two Hunts. */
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
      ticketChance: 0,
      boss: null,
      unlock: { accountLevel: 1 },
    },
    {
      id: 'lair',
      enemies: ['gabumon'],
      levels: { min: 1, max: 1 },
      ticketChance: 35_000,
      boss: [{ species: 'agumon', level: 5, size: 100 }],
      unlock: { accountLevel: 1 },
    },
    {
      id: 'arena',
      enemies: ['gabumon'],
      levels: { min: 10, max: 10 },
      ticketChance: 0,
      boss: [{ species: 'agumon', level: 50, size: 100 }],
      unlock: { accountLevel: 1 },
    },
  ],
  hunts: [
    {
      id: 'trial',
      stage: 'rookie',
      affinity: 'vaccine',
      boss: [
        { species: 'agumon', level: 1, size: 120 },
        { species: 'gabumon', level: 1, size: 120 },
      ],
      skillOrder: [2, 1],
      unlock: { accountLevel: 15 },
    },
    {
      id: 'summit',
      stage: 'champion',
      affinity: 'data',
      boss: [
        { species: 'gabumon', level: 75, size: 120 },
        { species: 'agumon', level: 75, size: 120 },
      ],
      skillOrder: [1, 2],
      unlock: { accountLevel: 60 },
    },
  ],
  tamers: {
    tai: { passive: { kind: 'atk', bonus: 0.1 }, partner: 'agumon', state: 'approved' },
  },
  starterGroups: [],
  chips: ['chip-fire', 'chip-ice'],
  tracks: { account: [], tamer: [] },
}

export function digimon(species: string, level: number, overrides: Partial<Digimon> = {}): Digimon {
  return { species, level, xp: 0, reserve: 0, size: 100, origin: null, ...overrides }
}

/** A potion stock, none of a kind unless given. */
export function potions(counts: Partial<Record<PotionKind, number>>): Record<PotionKind, number> {
  return { small: 0, medium: 0, large: 0, superior: 0, ultimate: 0, ...counts }
}

/** An online farm that starts its first battle at instant 0, its skills in field order. */
export function farm(overrides: Partial<Farm> = {}): Farm {
  const team = overrides.team ?? [{ digimon: digimon('agumon', 50), hp: 362 }]
  return {
    map: 'forest',
    team,
    skillOrder: team.map((_, index) => (index + 1) as 1 | 2 | 3),
    tamer: { id: 'tai', level: 1, xp: 0 },
    account: { level: 1, xp: 0 },
    potions: potions({}),
    autoPotion: true,
    potionThreshold: 0.5,
    lastSettledAt: 0,
    firstHatchAt: null,
    // Online and around unless a test says otherwise.
    lastSeenAt: Number.POSITIVE_INFINITY,
    onlineUntil: Number.POSITIVE_INFINITY,
    offline: { day: 0, usedMs: 0 },
    nextBattleAt: 0,
    battleIndex: 0,
    bossClocks: {},
    leftAt: null,
    status: 'farming',
    ...overrides,
  }
}
