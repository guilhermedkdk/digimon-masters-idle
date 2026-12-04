import { expect, test } from 'vitest'
import { type Egg, type UpgradeResult, upgradeCost, upgradeEgg } from '../src'

const egg = (upgrade: number): Egg => ({ line: 'agumon', grade: 'B', upgrade })

function tally(start: number, protect: boolean, draws = 20_000) {
  const counts = new Map<UpgradeResult['outcome'], number>()
  for (let index = 0; index < draws; index++) {
    const { outcome } = upgradeEgg({
      egg: egg(start),
      energy: 1_000,
      protect,
      seed: `try-${index}`,
    })
    counts.set(outcome, (counts.get(outcome) ?? 0) + 1)
  }
  return (outcome: UpgradeResult['outcome']) => (counts.get(outcome) ?? 0) / draws
}

test('each attempt spends the energy of its destination, whatever the result', () => {
  // GDD AQ-O4: +1 to +10 cost 10, 15, 25, 40, 65, 100, 150, 200, 250 and 300.
  expect(Array.from({ length: 10 }, (_, upgrade) => upgradeCost(upgrade))).toEqual([
    10, 15, 25, 40, 65, 100, 150, 200, 250, 300,
  ])
  const results = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((seed) =>
    upgradeEgg({ egg: egg(2), energy: 100, protect: false, seed }),
  )
  for (const result of results) {
    expect(result).toMatchObject({ energy: 75 })
    if (result.outcome === 'success') expect(result.egg.upgrade).toBe(3)
    else if (result.outcome === 'failure') expect(result.egg.upgrade).toBe(2)
    else throw new Error(`unexpected ${result.outcome}`)
  }
})

test('an attempt without the energy it costs is refused', () => {
  expect(upgradeEgg({ egg: egg(5), energy: 99, protect: false, seed: 's' })).toEqual({
    outcome: 'refused',
    reason: 'notEnoughEnergy',
  })
})

test('the first five steps never break an egg', () => {
  // GDD AQ-O4: toward +5, 80% success and 20% failure.
  const share = tally(4, false)
  expect(Math.abs(share('success') - 0.8)).toBeLessThan(0.011)
  expect(Math.abs(share('failure') - 0.2)).toBeLessThan(0.011)
  expect(share('destroyed')).toBe(0)
  expect(tally(0, false)('success')).toBe(1)
})

test('from the attempt toward +6 an unprotected egg can break', () => {
  // GDD AQ-O4: toward +6, 71/25/4; toward +10, 35/45/20.
  const six = tally(5, false)
  expect(Math.abs(six('success') - 0.71)).toBeLessThan(0.011)
  expect(Math.abs(six('destroyed') - 0.04)).toBeLessThan(0.005)
  const ten = tally(9, false)
  expect(Math.abs(ten('success') - 0.35)).toBeLessThan(0.011)
  expect(Math.abs(ten('failure') - 0.45)).toBeLessThan(0.011)
  expect(Math.abs(ten('destroyed') - 0.2)).toBeLessThan(0.011)
  expect(ten('protected')).toBe(0)
})

test('protection turns a break into a drop of one level and changes no odds', () => {
  // GDD 8.3 and ECO24: +7 trying +8 with protection lands on +6 instead of breaking.
  const share = tally(9, true)
  expect(share('destroyed')).toBe(0)
  expect(Math.abs(share('protected') - 0.2)).toBeLessThan(0.011)
  expect(Math.abs(share('success') - 0.35)).toBeLessThan(0.011)

  const protectedResult = Array.from({ length: 200 }, (_, index) =>
    upgradeEgg({ egg: egg(7), energy: 200, protect: true, seed: `try-${index}` }),
  ).find((result) => result.outcome === 'protected')
  expect(protectedResult).toEqual({ outcome: 'protected', egg: egg(6), energy: 0 })
})

test('an egg at +10 cannot be upgraded further', () => {
  expect(upgradeEgg({ egg: egg(10), energy: 1_000, protect: true, seed: 'x' })).toEqual({
    outcome: 'refused',
    reason: 'maxed',
  })
})
