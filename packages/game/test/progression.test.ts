import { expect, test } from 'vitest'
import {
  experienceToNext,
  type MapDef,
  type Milestone,
  maxHp,
  openMaps,
  openMilestones,
} from '../src'
import { agumon } from './fixtures'

test('the experience to the next level follows the approved quadratic curve', () => {
  // GDD 12.45 / Formulas 3.29: X(N) = 10(N + 9)^2.
  expect(experienceToNext(1)).toBe(1_000)
  expect(experienceToNext(5)).toBe(1_960)
  expect(experienceToNext(20)).toBe(8_410)
  expect(experienceToNext(75)).toBe(70_560)
  expect(experienceToNext(100)).toBe(118_810)
})

test('max HP is twice the natural VIT, rounded and never below 1', () => {
  // GDD VIT1: K_HP = 2, so Agumon's VIT 65 gives 130 HP at level 1 and size 100.
  expect(maxHp({ sheet: agumon, level: 1, size: 100 })).toBe(130)
  expect(maxHp({ sheet: agumon, level: 1, size: 180 })).toBe(234)
  expect(
    maxHp({
      sheet: { ...agumon, distribution: { vit: 0, atk: 1, ski: 0, def: 0 } },
      level: 1,
      size: 100,
    }),
  ).toBe(1)
})

const map = (id: string, afterBossOf: string | null, tamerLevel: number): MapDef => ({
  id,
  enemies: ['agumon'],
  levels: { min: 1, max: 1 },
  reward: 'dna',
  stage: 'rookie',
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

test('a milestone opens at its level and closes once claimed', () => {
  // PROG5: claimed by hand, once per account or Tamer and milestone, without expiry.
  const milestone = (level: number): Milestone => ({
    level,
    bits: 1000,
    potions: null,
    chips: 0,
    protections: 0,
    partnerEgg: null,
  })
  const track = [milestone(10), milestone(20), milestone(30)]

  expect(openMilestones({ track, level: 9, claimed: [] })).toEqual([])
  expect(openMilestones({ track, level: 25, claimed: [] }).map(({ level }) => level)).toEqual([
    10, 20,
  ])
  expect(openMilestones({ track, level: 25, claimed: [10] }).map(({ level }) => level)).toEqual([
    20,
  ])
})
