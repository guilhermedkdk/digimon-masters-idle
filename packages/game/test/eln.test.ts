import { expect, test } from 'vitest'
import { eln, growth } from '../src'

// Blue Blaster's duration (GDD 12.41): 4 s at the reference SKI of 65.
const blueBlaster = { reference: 4000, k0: 65 }

test('at the reference SKI and level 1 the effect is the reference value', () => {
  expect(eln(blueBlaster, { ski: 65, level: 1 })).toBeCloseTo(4000, 9)
})

test('below the soft cap the effect is linear in SKI, so 20% less SKI is 20% less effect', () => {
  // Formulas 3.22: −20% SKI turns Blue Blaster's 4 s into 3.2 s.
  expect(eln(blueBlaster, { ski: 52, level: 1 })).toBeCloseTo(3200, 9)
  expect(eln(blueBlaster, { ski: 0, level: 1 })).toBe(0)
})

test('level adds at most 10% on top of a SKI that grew with the curve', () => {
  // r = 1 × [1 + 0.10 × (1 − 1/G(N))] when SKI grows exactly with G(N).
  const g = growth(100)
  expect(eln(blueBlaster, { ski: 65 * g, level: 100 })).toBeCloseTo(
    4000 * (1 + 0.1 * (1 - 1 / g)),
    9,
  )
})

test('past r = 1.8 the soft cap bends toward, and never reaches, twice the reference', () => {
  // r = 2: F = 2 − 0.2 / (1 + 0.2 / 0.2) = 1.9.
  expect(eln(blueBlaster, { ski: 130, level: 1 })).toBeCloseTo(7600, 9)
  expect(eln(blueBlaster, { ski: 65 * 1.8, level: 1 })).toBeCloseTo(7200, 9)
  expect(eln(blueBlaster, { ski: 65_000, level: 1 })).toBeLessThan(8000)
})

test('a scaled effect with a minimum never goes under it', () => {
  // D57 and D58: max(1 s, 5 s × F(r)).
  const electroShocker = { reference: 5000, k0: 50, minimum: 1000 }
  expect(eln(electroShocker, { ski: 5, level: 1 })).toBe(1000)
  expect(eln(electroShocker, { ski: 50, level: 1 })).toBeCloseTo(5000, 9)
})
