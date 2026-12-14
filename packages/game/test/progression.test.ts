import { expect, test } from 'vitest'
import {
  experienceToNext,
  type MapDef,
  type Milestone,
  maxHp,
  openMaps,
  openMilestones,
} from '../src'
import { cumulativeExperience } from '../src/balance'
import { gainDigimonExperience, gainExperience } from '../src/progression'
import { agumon } from './fixtures'

test('the experience to the next level follows the approved quadratic curve', () => {
  // GDD 12.45 / Formulas 3.29: X(N) = 10(N + 9)^2.
  expect(experienceToNext(1)).toBe(1_000)
  expect(experienceToNext(5)).toBe(1_960)
  expect(experienceToNext(20)).toBe(8_410)
  expect(experienceToNext(75)).toBe(70_560)
  expect(experienceToNext(100)).toBe(118_810)
})

test('the experience gathered from level 1 follows the closed form of the curve', () => {
  // Formulas §5: C(L) = (10/6)[(L + 8)(L + 9)(2L + 17) − 1710], C(L + 1) − C(L) = X(L).
  expect(cumulativeExperience(1)).toBe(0)
  expect(cumulativeExperience(5)).toBe(5_340)
  expect(cumulativeExperience(75)).toBe(1_937_690)
  expect(cumulativeExperience(100)).toBe(4_254_690)
  for (const level of [1, 7, 44, 99]) {
    expect(cumulativeExperience(level + 1) - cumulativeExperience(level)).toBe(
      experienceToNext(level),
    )
  }
})

test('a Digimon stops at level 100 and keeps every point past it in the reserve', () => {
  // XP3 and XP5: progression up to C(100); the excess, the last credit's share included, goes whole
  // to the reserve.
  const near = { level: 99, xp: experienceToNext(99) - 10, reserve: 0 }
  expect(gainDigimonExperience(near, 25.5)).toEqual({ level: 100, xp: 0, reserve: 15.5 })
  expect(gainDigimonExperience({ level: 100, xp: 0, reserve: 15.5 }, 6.6)).toEqual({
    level: 100,
    xp: 0,
    reserve: 22.1,
  })
  // Below the cap the reserve stays, and one credit can still give several levels.
  expect(gainDigimonExperience({ level: 1, xp: 0, reserve: 3 }, 2_500)).toEqual({
    level: 3,
    xp: 290,
    reserve: 3,
  })
})

test('the account and the Tamer have no level cap', () => {
  // XP3 caps only the Digimon.
  expect(gainExperience({ level: 100, xp: 0 }, 118_810)).toEqual({ level: 101, xp: 0 })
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

const map = (id: string, accountLevel: number): MapDef => ({
  id,
  enemies: ['agumon'],
  levels: { min: 1, max: 1 },
  reward: 'dna',
  stage: 'rookie',
  boss: null,
  unlock: { accountLevel },
})
const maps = [map('m1', 1), map('m2', 10), map('m3', 20), map('m4', 5)]

test('a map opens once the account reaches its level, whatever the bosses', () => {
  // PVE20: account levels 1, 10 and 20; no boss victory needed (the responsible's reading, DEV-38).
  expect(openMaps({ maps, accountLevel: 1 })).toEqual(['m1'])
  expect(openMaps({ maps, accountLevel: 5 })).toEqual(['m1', 'm4'])
  expect(openMaps({ maps, accountLevel: 19 })).toEqual(['m1', 'm2', 'm4'])
  expect(openMaps({ maps, accountLevel: 20 })).toEqual(['m1', 'm2', 'm3', 'm4'])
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
