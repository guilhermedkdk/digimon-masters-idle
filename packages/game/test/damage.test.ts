import { expect, test } from 'vitest'
import { type Affinity, affinity, growth, mitigation } from '../src'

test('affinity follows the current matrix: triangle at 1.20, Free only offensive at 1.10', () => {
  // GDD 12.26, rows are the attacker and columns the target.
  const a = 1.2
  const matrix: Record<Affinity, Record<Affinity, number>> = {
    vaccine: { vaccine: 1, data: 1 / a, virus: a, free: 1 },
    data: { vaccine: a, data: 1, virus: 1 / a, free: 1 },
    virus: { vaccine: 1 / a, data: a, virus: 1, free: 1 },
    free: { vaccine: 1.1, data: 1.1, virus: 1.1, free: 1 },
  }
  const affinities = ['vaccine', 'data', 'virus', 'free'] as const
  for (const attacker of affinities) {
    for (const target of affinities) {
      expect(affinity({ attacker, target }), `${attacker} → ${target}`).toBe(
        matrix[attacker][target],
      )
    }
  }
})

test('equal level-1 fighters with 50 DEF mitigate half the damage', () => {
  // Formulas 1 (M2): K_D = 40 at level 1, so r = 0.9 × 50 / 90.
  expect(mitigation({ defense: 50, attackerLevel: 1, defenderLevel: 1 })).toBeCloseTo(0.5, 10)
})

test('lowering DEF from 50 to 40 lowers mitigation to 45%', () => {
  // Formulas 3.8: the Blue Blaster example.
  expect(mitigation({ defense: 40, attackerLevel: 1, defenderLevel: 1 })).toBeCloseTo(0.45, 10)
})

test('equal reference fighters at level 100 000 mitigate 71.67%', () => {
  // Formulas 1: DEF grows with G(N), and K_D with G(N)^0.9, so mitigation rises with level.
  const defense = 50 * growth(100_000)
  expect(mitigation({ defense, attackerLevel: 100_000, defenderLevel: 100_000 })).toBeCloseTo(
    0.7167,
    4,
  )
})

test('an attacker above the defender faces a larger K_D', () => {
  // K_D = 40 × G(def)^0.9 × G(atk)/G(def); at attacker 51 vs defender 1, K_D = 40 × 2^1.5.
  const kd = 40 * 2.8284271247461903
  expect(mitigation({ defense: 50, attackerLevel: 51, defenderLevel: 1 })).toBeCloseTo(
    (0.9 * 50) / (kd + 50),
    10,
  )
})
