import { expect, test } from 'vitest'
import { CHIP_CHANCE, DROP_CHANCE_SCALE, POTIONS, PROTECTION_CHANCE, settleFarm } from '../src'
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
    defeated: false,
    bits: 10,
    dna: { gabumon: 2 },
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
  // After three battles Agumon has 63 of 129 HP, under 50%; a Small potion heals 50 HP.
  const { farm: after, potionsUsed } = settleFarm({
    farm: farm({ potion: { kind: 'small', quantity: 5 } }),
    now: 13_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(potionsUsed).toBe(1)
  expect(after.potion.quantity).toBe(4)
  expect(after.team[0]?.hp).toBe(113)
})

test('the five potions expose their approved healing and prices', () => {
  expect(POTIONS).toEqual({
    small: { price: 30, heal: { kind: 'flat', amount: 50 } },
    medium: { price: 75, heal: { kind: 'flat', amount: 150 } },
    large: { price: 180, heal: { kind: 'flat', amount: 400 } },
    superior: { price: 375, heal: { kind: 'flat', amount: 1_000 } },
    ultimate: { price: 600, heal: { kind: 'fraction', amount: 0.5 } },
  })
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

  expect(report).toMatchObject({ victories: 0, defeated: true, dna: {}, bits: 0 })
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
    farm: farm({
      team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
      potion: { kind: 'ultimate', quantity: 10_000 },
    }),
    now: 20 * hours,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(victories).toBe(5760)
  expect(after.nextBattleAt).toBe(20 * hours)
  expect(after.lastSettledAt).toBe(20 * hours)
})

test('the Rookie resource map uses the calibrated chip and protection chances', () => {
  expect(CHIP_CHANCE / DROP_CHANCE_SCALE).toBeCloseTo(30 / 720, 6)
  expect(PROTECTION_CHANCE / DROP_CHANCE_SCALE).toBeCloseTo(0.5 / 720, 6)
  const { dna, chips, protections } = settleFarm({
    farm: farm({
      map: 'cave',
      team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
      potion: { kind: 'small', quantity: 1_000 },
    }),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  // 720 battles/h; 4.1667% targets 30 chips/h and 0.0694% targets 0.5 protection/h.
  const chipCount = Object.values(chips).reduce((sum, count) => sum + count, 0)
  expect(dna).toEqual({})
  expect(Object.keys(chips).every((chip) => testWorld.chips.includes(chip))).toBe(true)
  expect(chipCount).toBeGreaterThan(15)
  expect(chipCount).toBeLessThan(50)
  expect(protections).toBeGreaterThanOrEqual(0)
  expect(protections).toBeLessThan(4)
})
