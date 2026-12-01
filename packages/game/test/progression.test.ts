import { expect, test } from 'vitest'
import { experienceToNext, type MapDef, maxHp, openMaps } from '../src'
import { agumon } from './fixtures'

test('the experience to the next level grows as N^1.5', () => {
  // Provisional (SPEC, Lacunas): round(100 × N^1.5).
  expect(experienceToNext(1)).toBe(100)
  expect(experienceToNext(4)).toBe(800)
  expect(experienceToNext(100)).toBe(100_000)
})

test('max HP is the natural HP rounded, never below 1', () => {
  expect(maxHp({ sheet: agumon, level: 1, size: 100 })).toBe(65)
  expect(maxHp({ sheet: agumon, level: 1, size: 180 })).toBe(117)
  expect(
    maxHp({
      sheet: { ...agumon, distribution: { hp: 0, atk: 1, ski: 0, def: 0 } },
      level: 1,
      size: 100,
    }),
  ).toBe(1)
})

const map = (id: string, afterBossOf: string | null, tamerLevel: number): MapDef => ({
  id,
  enemies: ['agumon'],
  levels: { min: 1, max: 1 },
  reward: 'data',
  boss: null,
  unlock: { afterBossOf, tamerLevel },
})
const maps = [map('m1', null, 1), map('m2', 'm1', 10), map('m3', 'm2', 25), map('m4', 'm1', 5)]

test('a map opens once the previous boss fell and the Tamer level is reached', () => {
  expect(openMaps({ maps, bossesDefeated: [], tamerLevel: 1 })).toEqual(['m1'])
  expect(openMaps({ maps, bossesDefeated: ['m1'], tamerLevel: 5 })).toEqual(['m1', 'm4'])
  expect(openMaps({ maps, bossesDefeated: ['m1'], tamerLevel: 10 })).toEqual(['m1', 'm2', 'm4'])
  expect(openMaps({ maps, bossesDefeated: ['m1'], tamerLevel: 30 })).toEqual(['m1', 'm2', 'm4'])
  expect(openMaps({ maps, bossesDefeated: ['m1', 'm2'], tamerLevel: 30 })).toEqual([
    'm1',
    'm2',
    'm3',
    'm4',
  ])
})
