import type { GameState } from '@dmi/protocol'

export const NOW = Date.UTC(2026, 11, 1, 12)

/** A farming account with Agumon standing and Gabumon fallen, fresh for each test. */
export function sampleState(): GameState {
  return {
    now: NOW,
    account: {
      nickname: 'Taichi',
      level: 2,
      xp: 40,
      bits: 500,
      activeTamer: 'tai',
      potion: 'small',
      potionThreshold: 30,
      autoPotion: true,
      firstHatchAt: null,
    },
    tamers: [{ id: 'tai', level: 3, xp: 10 }],
    digimon: [
      {
        id: 'd1',
        species: 'agumon',
        level: 4,
        xp: 0,
        size: 100,
        hp: 120,
        maxHp: 150,
        origin: { grade: 'C', upgrade: 0 },
        favorite: false,
      },
      {
        id: 'd2',
        species: 'gabumon',
        level: 4,
        xp: 0,
        size: 100,
        hp: 0,
        maxHp: 140,
        origin: { grade: 'C', upgrade: 0 },
        favorite: false,
      },
    ],
    eggs: [],
    incubator: null,
    inventory: {
      potions: { small: 2, medium: 0, large: 0, superior: 0, ultimate: 0 },
      protections: 0,
      chips: {},
      energy: 0,
    },
    dna: { agumon: 40 },
    farm: {
      id: 'farm-1',
      map: 'forest',
      team: ['d1', 'd2'],
      skillOrder: ['d1', 'd2'],
      status: 'farming',
      nextBattleAt: NOW - 1000,
      battleIndex: 0,
      bossClocks: {},
      leftAt: null,
    },
    offline: { usedMs: 0, quotaMs: 6 * 3_600_000 },
    maps: ['forest'],
    bosses: {},
    milestones: { account: [], tamers: { tai: [] } },
    presets: [],
    sinceLastVisit: {
      victories: 3,
      bossVictories: 0,
      defeated: false,
      bits: 45,
      dna: { agumon: 12 },
      chips: {},
      protections: 0,
      potionsUsed: 0,
      offlineMs: 0,
      eggs: [],
      hatched: [],
    },
  }
}
