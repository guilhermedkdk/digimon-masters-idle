import { expect, test } from 'vitest'
import { type Egg, type UpgradeResult, upgradeEgg, upgradeEnergyCost } from '../src'

const egg = (upgrade: number): Egg => ({ line: 'agumon', grade: 'B', upgrade })

function tally(start: number, protect: boolean, draws = 20_000) {
  const counts = new Map<UpgradeResult['outcome'], number>()
  for (let index = 0; index < draws; index++) {
    const { outcome } = upgradeEgg({ egg: egg(start), protect, seed: `try-${index}` })
    counts.set(outcome, (counts.get(outcome) ?? 0) + 1)
  }
  return (outcome: UpgradeResult['outcome']) => (counts.get(outcome) ?? 0) / draws
}

test('a successful attempt raises the egg one level, a failed one keeps it', () => {
  const results = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((seed) =>
    upgradeEgg({ egg: egg(2), protect: false, seed }),
  )
  for (const result of results) {
    if (result.outcome === 'success') expect(result.egg.upgrade).toBe(3)
    else if (result.outcome === 'failure') expect(result.egg.upgrade).toBe(2)
    else throw new Error(`unexpected ${result.outcome}`)
  }
})

test('the approved safe steps never destroy an egg', () => {
  const share = tally(4, false) // +4 -> +5: 80/20/0
  expect(Math.abs(share('success') - 0.8)).toBeLessThan(0.011)
  expect(Math.abs(share('failure') - 0.2)).toBeLessThan(0.011)
  expect(share('destroyed')).toBe(0)
})

test('each risky destination uses its approved odds', () => {
  const share = tally(7, false) // +7 -> +8: 53/35/12
  expect(Math.abs(share('success') - 0.53)).toBeLessThan(0.011)
  expect(Math.abs(share('failure') - 0.35)).toBeLessThan(0.011)
  expect(Math.abs(share('destroyed') - 0.12)).toBeLessThan(0.011)
  expect(share('protected')).toBe(0)
})

test('protection turns a destruction into a drop of one level and changes no odds', () => {
  // GDD 8.3: +7 trying +8 with protection lands on +6 instead of breaking.
  const share = tally(7, true)
  expect(share('destroyed')).toBe(0)
  expect(Math.abs(share('protected') - 0.12)).toBeLessThan(0.011)
  expect(Math.abs(share('success') - 0.53)).toBeLessThan(0.011)

  const protectedResult = Array.from({ length: 200 }, (_, index) =>
    upgradeEgg({ egg: egg(7), protect: true, seed: `try-${index}` }),
  ).find((result) => result.outcome === 'protected')
  expect(protectedResult).toEqual({ outcome: 'protected', egg: egg(6) })
})

test('every destination has its approved generic energy cost', () => {
  expect(Array.from({ length: 10 }, (_, upgrade) => upgradeEnergyCost(upgrade))).toEqual([
    10, 15, 25, 40, 65, 100, 150, 200, 250, 300,
  ])
})

test('an egg at +10 cannot be upgraded further', () => {
  expect(upgradeEgg({ egg: egg(10), protect: true, seed: 'x' })).toEqual({
    outcome: 'refused',
    reason: 'maxed',
  })
})
