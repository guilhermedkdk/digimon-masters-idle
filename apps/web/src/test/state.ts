import type { GameState } from '@dmi/protocol'

export const NOW = Date.UTC(2026, 11, 1, 12)

/** A farming account with Agumon standing and Gabumon fallen, fresh for each test. */
export function sampleState(): GameState {
  return {
    now: NOW,
    account: { nickname: 'Taichi', bits: 500, activeTamer: 'tai', potionThreshold: 30 },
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
        origin: null,
      },
      { id: 'd2', species: 'gabumon', level: 4, xp: 0, size: 100, hp: 0, maxHp: 140, origin: null },
    ],
    eggs: [],
    incubator: null,
    inventory: { potions: 2, protections: 0, chips: {}, upgradeItems: {} },
    data: { agumon: 40 },
    farm: {
      id: 'farm-1',
      map: 'forest',
      team: ['d1', 'd2'],
      skillOrder: ['d1', 'd2'],
      status: 'farming',
      nextBattleAt: NOW - 1000,
      battleIndex: 0,
      nextBossAt: null,
    },
    maps: ['forest'],
    bosses: {},
    sinceLastVisit: {
      victories: 3,
      bossVictories: 0,
      defeated: false,
      bits: 45,
      data: { agumon: 12 },
      chips: {},
      protections: 0,
      potionsUsed: 0,
    },
  }
}
