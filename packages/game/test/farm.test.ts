import { expect, test } from 'vitest'
import { nextFarmBattle, settleFarm, type World } from '../src'
import { agumon } from './fixtures'
import { digimon, farm, testWorld } from './world'

// A level-30 Agumon (129 HP) fells a level-1 Gabumon with its first basic, at 2 s, after taking
// one hit of 45 × (1 − 0.585) × 1.2 = 22.4 → 22. With 3 s of rest, battles end at 2, 7, 12 s…

test('battles that ended since the last settlement pay Data, bits and experience', () => {
  const { farm: after, ...report } = settleFarm({
    farm: farm(),
    now: 10_000,
    world: testWorld,
    seed: 'farm-1',
  })

  // Two battles ended (2 s and 7 s); the third, from 10 s, has not finished.
  expect(report).toEqual({
    victories: 2,
    bossVictories: 0,
    defeated: false,
    bits: 10,
    data: { gabumon: 2 },
    chips: {},
    protections: 0,
    potionsUsed: 0,
  })
  expect(after).toMatchObject({
    nextBattleAt: 10_000,
    battleIndex: 2,
    lastSettledAt: 10_000,
    status: 'farming',
    team: [{ digimon: { level: 30, xp: 20 }, hp: 129 - 44 }],
    tamer: { level: 1, xp: 20 },
  })
})

test('settling in steps gives the same result as settling once', () => {
  const once = settleFarm({ farm: farm(), now: 61_000, world: testWorld, seed: 'farm-1' })
  const first = settleFarm({ farm: farm(), now: 23_500, world: testWorld, seed: 'farm-1' })
  const second = settleFarm({ farm: first.farm, now: 61_000, world: testWorld, seed: 'farm-1' })

  expect(second.farm).toEqual(once.farm)
  expect(first.victories + second.victories).toBe(once.victories)
})

test('a potion is used between battles once HP falls under the threshold', () => {
  // After three battles Agumon has 63 of 129 HP, under 50%; a potion heals 30% (39).
  const { farm: after, potionsUsed } = settleFarm({
    farm: farm({ potions: 5 }),
    now: 13_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(potionsUsed).toBe(1)
  expect(after.potions).toBe(4)
  expect(after.team[0]?.hp).toBe(102)
})

test('an impasse earns nothing and the farm goes on to the next battle', () => {
  // Two walls with no ATK never finish each other: the battle stops at the 120 s cap.
  const wall = { ...agumon, distribution: { hp: 0.5, atk: 0, ski: 0, def: 0.5 } }
  const world: World = {
    ...testWorld,
    species: { ...testWorld.species, wall: { ...wall, line: 'wall', state: 'approved' } },
    maps: [
      {
        id: 'stalemate',
        enemies: ['wall'],
        levels: { min: 1, max: 1 },
        reward: 'data',
        boss: null,
        unlock: { afterBossOf: null, tamerLevel: 1 },
      },
    ],
  }
  const { farm: after, ...report } = settleFarm({
    farm: farm({ map: 'stalemate', team: [{ digimon: digimon('wall', 1), hp: 100 }] }),
    now: 130_000,
    world,
    seed: 'farm-1',
  })

  expect(report).toMatchObject({ victories: 0, defeated: false, bits: 0, data: {} })
  expect(after).toMatchObject({ status: 'farming', battleIndex: 1, nextBattleAt: 123_000 })
})

test('a fallen Digimon stays out and earns nothing until the Hub', () => {
  const { farm: after } = settleFarm({
    farm: farm({
      team: [
        { digimon: digimon('agumon', 1), hp: 1 },
        { digimon: digimon('agumon', 30), hp: 129 },
      ],
    }),
    now: 10_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(after.team[0]).toMatchObject({ hp: 0, digimon: { xp: 0 } })
  expect(after.team[1]).toMatchObject({ digimon: { xp: 20 } })
})

test('when the whole team falls, it goes back to the Hub healed and the farm stops', () => {
  const { farm: after, ...report } = settleFarm({
    farm: farm({ map: 'arena', team: [{ digimon: digimon('agumon', 1), hp: 65 }] }),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(report).toMatchObject({ victories: 0, defeated: true, data: {}, bits: 0 })
  expect(after.status).toBe('stopped')
  expect(after.team[0]?.hp).toBe(65)
})

test('a stopped farm yields nothing', () => {
  const stopped = farm({ status: 'stopped' })
  const result = settleFarm({ farm: stopped, now: 60_000, world: testWorld, seed: 'farm-1' })

  expect(result.victories).toBe(0)
  expect(result.farm).toEqual({ ...stopped, lastSettledAt: 60_000 })
})

test('only 8 hours count, and the next battle starts at the settlement', () => {
  // A level-200 Agumon only takes 1 damage per battle; each battle cycle takes 5 s, so battles
  // ending by 8 h are 2 s + 5 s × k for k = 0…5759.
  const hours = 3_600_000
  const { farm: after, victories } = settleFarm({
    farm: farm({ team: [{ digimon: digimon('agumon', 200), hp: 10_000 }], potions: 1_000 }),
    now: 20 * hours,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(victories).toBe(5760)
  expect(after.nextBattleAt).toBe(20 * hours)
  expect(after.lastSettledAt).toBe(20 * hours)
})

test('the resource map drops chips and protections instead of Data', () => {
  const { data, chips, protections } = settleFarm({
    farm: farm({
      map: 'cave',
      team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
      potions: 1_000,
    }),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  // 720 battles in an hour; provisional chances of 5% for a chip and 3% for a protection.
  const chipCount = Object.values(chips).reduce((sum, count) => sum + count, 0)
  expect(data).toEqual({})
  expect(Object.keys(chips).every((chip) => testWorld.chips.includes(chip))).toBe(true)
  expect(chipCount).toBeGreaterThan(20)
  expect(chipCount).toBeLessThan(55)
  expect(protections).toBeGreaterThan(8)
  expect(protections).toBeLessThan(38)
})

test('the next farm battle is the one the settlement will apply', () => {
  const start = farm()
  const next = nextFarmBattle({ farm: start, world: testWorld, seed: 'farm-1' })

  expect(next).toMatchObject({
    startsAt: 0,
    index: 0,
    enemy: { species: 'gabumon', level: 1 },
    log: { outcome: 'victory', endMs: 2000 },
  })
  const settled = settleFarm({ farm: start, now: 2000, world: testWorld, seed: 'farm-1' })
  expect(settled.farm.team[0]?.hp).toBe(next?.log.end.allies[0])
})

test('a stopped farm has no next battle', () => {
  expect(
    nextFarmBattle({ farm: farm({ status: 'stopped' }), world: testWorld, seed: 'farm-1' }),
  ).toBeNull()
})
