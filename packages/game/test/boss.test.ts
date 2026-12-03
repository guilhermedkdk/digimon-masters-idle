import { expect, test } from 'vitest'
import {
  type Farm,
  maxHp,
  nextFarmBattle,
  type Sheet,
  settleFarm,
  simulateBattle,
  type World,
} from '../src'
import { agumon, fighter, gabumon, quiet, virusTarget } from './fixtures'
import { digimon, farm, testWorld } from './world'

// The lair boss is a level-5 Agumon: G(5) = 1.08^1.5 = 1.1224, so one enemy of its level is worth
// round(11.2) = 11 experience and round(5.6) = 6 bits (provisional).

test('the boss shows up when its time comes, with the energy bar, skills and the HP of the farm', () => {
  const next = nextFarmBattle({
    farm: farm({
      map: 'lair',
      nextBossAt: 0,
      team: [
        { digimon: digimon('agumon', 1), hp: 0 },
        { digimon: digimon('agumon', 30), hp: 100 },
      ],
    }),
    world: testWorld,
    seed: 'farm-1',
  })

  expect(next).toMatchObject({ mode: 'boss', enemy: { species: 'agumon', level: 5 } })
  // The fallen member stays out (B5); the other enters with what it had left.
  expect(next?.log.start.allies).toEqual([{ maxHp: 129, hp: 100 }])
  expect(next?.log.events.some((event) => event.kind === 'energy')).toBe(true)
})

test('beating the boss pays 50 Data of its line and ten enemies worth, then the farm goes on', () => {
  const start = farm({ map: 'lair', nextBossAt: 0 })
  const boss = nextFarmBattle({ farm: start, world: testWorld, seed: 'farm-1' })
  if (!boss) throw new Error('expected the boss')

  const { farm: after, ...report } = settleFarm({
    farm: start,
    now: boss.log.endMs,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(boss.log.outcome).toBe('victory')
  expect(report).toMatchObject({
    victories: 0,
    bossVictories: 1,
    defeated: false,
    bits: 60,
    data: { agumon: 50 },
  })
  expect(after).toMatchObject({
    status: 'farming',
    battleIndex: 1,
    nextBattleAt: boss.log.endMs + 3000,
    team: [{ digimon: { level: 30, xp: 110 }, hp: boss.log.end.allies[0] }],
    tamer: { level: 1, xp: 110 },
  })
  // The next boss comes after more farm time, and the next battle is a common one.
  expect(after.nextBossAt).toBeGreaterThan(after.nextBattleAt)
  expect(nextFarmBattle({ farm: after, world: testWorld, seed: 'farm-1' })?.mode).toBe('farm')
})

test('losing to the boss sends the team back to the Hub healed', () => {
  // The arena boss is a level-50 Agumon.
  const { farm: after, ...report } = settleFarm({
    farm: farm({ map: 'arena', nextBossAt: 0, team: [{ digimon: digimon('agumon', 1), hp: 65 }] }),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(report).toMatchObject({ bossVictories: 0, defeated: true, bits: 0, data: {} })
  expect(after).toMatchObject({ status: 'stopped', nextBossAt: null, team: [{ hp: 65 }] })
})

test('an impasse with the boss earns nothing and the farm goes on', () => {
  // Two walls with no ATK nor SKI never finish each other: the battle stops at the 120 s cap.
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
        boss: { species: 'wall', level: 1 },
        unlock: { afterBossOf: null, tamerLevel: 1 },
      },
    ],
  }
  const { farm: after, ...report } = settleFarm({
    farm: farm({
      map: 'stalemate',
      nextBossAt: 0,
      team: [{ digimon: digimon('wall', 1), hp: 100 }],
    }),
    now: 125_000,
    world,
    seed: 'farm-1',
  })

  expect(report).toMatchObject({ bossVictories: 0, defeated: false, bits: 0, data: {} })
  expect(after).toMatchObject({ status: 'farming', battleIndex: 1, nextBattleAt: 123_000 })
  expect(after.nextBossAt).toBeGreaterThan(123_000)
})

test('the skills of the boss fight run in the chosen order, skipping the fallen', () => {
  // Quiet allies and an inert boss, so that only the order of the skills changes the battle.
  const approved = (sheet: Sheet, line: string) => ({ ...sheet, line, state: 'approved' as const })
  const world: World = {
    ...testWorld,
    species: {
      ...testWorld.species,
      quietAgumon: approved(quiet(agumon), 'agumon'),
      quietGabumon: approved(quiet(gabumon), 'gabumon'),
      target: approved(virusTarget, 'target'),
    },
    maps: [
      {
        id: 'den',
        enemies: ['gabumon'],
        levels: { min: 1, max: 1 },
        reward: 'data',
        boss: { species: 'target', level: 1 },
        unlock: { afterBossOf: null, tamerLevel: 1 },
      },
    ],
  }
  const hp = (sheet: Sheet) => maxHp({ sheet, level: 1, size: 100 })
  const next = nextFarmBattle({
    farm: farm({
      map: 'den',
      nextBossAt: 0,
      team: [
        { digimon: digimon('agumon', 1), hp: 0 },
        { digimon: digimon('quietGabumon', 1), hp: hp(gabumon) },
        { digimon: digimon('quietAgumon', 1), hp: hp(agumon) },
      ],
      skillOrder: [3, 1, 2],
    }),
    world,
    seed: 'farm-1',
  })
  const fight = (skillOrder: readonly (1 | 2 | 3)[]) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(quiet(gabumon)), fighter(quiet(agumon))],
      enemies: [fighter(virusTarget)],
      tamer: { kind: 'atk', bonus: 0.1 },
      skillOrder,
    })

  // Agumon, third in the team and second on the field, goes first.
  expect(next?.log).toEqual(fight([2, 1]))
  expect(next?.log).not.toEqual(fight([1, 2]))
})

test('settling in steps meets the same bosses as settling once', () => {
  const start = farm({
    map: 'lair',
    team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
    potions: 1_000,
  })
  const hours = 3_600_000
  const once = settleFarm({ farm: start, now: 2 * hours, world: testWorld, seed: 'farm-1' })
  const first = settleFarm({ farm: start, now: 0.7 * hours, world: testWorld, seed: 'farm-1' })
  const second = settleFarm({ farm: first.farm, now: 2 * hours, world: testWorld, seed: 'farm-1' })

  expect(second.farm).toEqual(once.farm)
  expect(first.bossVictories + second.bossVictories).toBe(once.bossVictories)
})

test('time lost past the offline cap does not count toward the boss', () => {
  const cap = 8 * 3_600_000
  const start = farm({
    map: 'lair',
    team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
    potions: 1_000,
    nextBossAt: cap + 60_000,
  })
  const wait = (after: Farm) => (after.nextBossAt ?? Number.NaN) - after.nextBattleAt

  const atCap = settleFarm({ farm: start, now: cap, world: testWorld, seed: 'farm-1' })
  const later = settleFarm({ farm: start, now: cap + 3_600_000, world: testWorld, seed: 'farm-1' })

  expect(later.farm.nextBattleAt).toBe(cap + 3_600_000)
  expect(wait(later.farm)).toBe(wait(atCap.farm))
  expect(nextFarmBattle({ farm: later.farm, world: testWorld, seed: 'farm-1' })?.mode).toBe('farm')
})

test('over 8 hours the boss shows up every 10 minutes or so and sometimes drops a chip', () => {
  const { bossVictories, chips } = settleFarm({
    farm: farm({
      map: 'lair',
      team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
      potions: 1_000,
    }),
    now: 8 * 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  // About 48 bosses at a provisional mean of 10 min; a quarter of them drops a chip.
  const chipCount = Object.values(chips).reduce((sum, count) => sum + count, 0)
  expect(bossVictories).toBeGreaterThan(30)
  expect(bossVictories).toBeLessThan(70)
  expect(Object.keys(chips).every((chip) => testWorld.chips.includes(chip))).toBe(true)
  expect(chipCount).toBeGreaterThan(3)
  expect(chipCount).toBeLessThan(25)
})

test('a map without a boss never meets one', () => {
  const { farm: after, bossVictories } = settleFarm({
    farm: farm(),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(bossVictories).toBe(0)
  expect(after.nextBossAt).toBeNull()
})
