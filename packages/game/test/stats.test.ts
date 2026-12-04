import { expect, test } from 'vitest'
import { naturalStats } from '../src'

// Agumon's approved sheet, as fractions of the budget (GDD 12.23: 65/65/35/35 of 200).
const agumon = {
  stage: 'rookie',
  distribution: { vit: 0.325, atk: 0.325, ski: 0.175, def: 0.175 },
} as const

function expectStats(
  actual: ReturnType<typeof naturalStats>,
  expected: ReturnType<typeof naturalStats>,
) {
  for (const stat of ['vit', 'atk', 'ski', 'def'] as const) {
    expect(actual[stat]).toBeCloseTo(expected[stat], 6)
  }
}

test('a rookie at level 1 and size 100 has the reference sheet of 200 points', () => {
  expectStats(naturalStats({ ...agumon, level: 1, size: 100 }), {
    vit: 65,
    atk: 65,
    ski: 35,
    def: 35,
  })
})

test('size multiplies all four stats directly', () => {
  // GDD 8.2: size 180 has 2.25 times the stats of size 80.
  expectStats(naturalStats({ ...agumon, level: 1, size: 180 }), {
    vit: 117,
    atk: 117,
    ski: 63,
    def: 63,
  })
  expectStats(naturalStats({ ...agumon, level: 1, size: 80 }), {
    vit: 52,
    atk: 52,
    ski: 28,
    def: 28,
  })
})

test('a champion has 300 points and an ultimate at size 80 matches a rookie at size 180', () => {
  // GDD 3.5 (Champion = 300 per form) and 1.2 (B_Ultimate,80 = B_Rookie,180).
  expectStats(naturalStats({ ...agumon, stage: 'champion', level: 1, size: 100 }), {
    vit: 97.5,
    atk: 97.5,
    ski: 52.5,
    def: 52.5,
  })
  expectStats(
    naturalStats({ ...agumon, stage: 'ultimate', level: 1, size: 80 }),
    naturalStats({ ...agumon, level: 1, size: 180 }),
  )
})

test('a Jogress has the form factor F = 1.5, so Paildramon has 675 points', () => {
  // GDD 12.44 (J1): 175/190/190/120 at level 1 and size 100.
  const paildramon = {
    stage: 'ultimate',
    distribution: { vit: 175 / 675, atk: 190 / 675, ski: 190 / 675, def: 120 / 675 },
    form: 1.5,
  } as const
  expectStats(naturalStats({ ...paildramon, level: 1, size: 100 }), {
    vit: 175,
    atk: 190,
    ski: 190,
    def: 120,
  })
})

test('level 51 doubles the curve base, so stats grow by 2^1.5', () => {
  const twoRootTwo = 2.8284271247461903
  expectStats(naturalStats({ ...agumon, level: 51, size: 100 }), {
    vit: 65 * twoRootTwo,
    atk: 65 * twoRootTwo,
    ski: 35 * twoRootTwo,
    def: 35 * twoRootTwo,
  })
})
