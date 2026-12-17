import { expect, test } from 'vitest'
import { type Digimon, evolve, fuse, totalExperience } from '../src'

const agumon: Digimon = {
  species: 'agumon',
  level: 20,
  xp: 12,
  reserve: 0,
  size: 131,
  origin: { grade: 'S', upgrade: 2 },
}
const toGreymon = {
  from: 'agumon',
  to: 'greymon',
  level: 20,
  chip: 'chip-fire',
  chipCost: 20,
}

test('evolving swaps the species and keeps level, size and origin, spending the chip', () => {
  // GDD 9: evolution is permanent and keeps the level; size is kept through evolution (8.1).
  expect(evolve({ digimon: agumon, evolution: toGreymon, chips: 20 })).toEqual({
    kind: 'evolved',
    digimon: { ...agumon, species: 'greymon' },
    chip: 'chip-fire',
    chipCost: 20,
  })
})

test('evolving needs the level, the chip and the right species', () => {
  expect(evolve({ digimon: { ...agumon, level: 19 }, evolution: toGreymon, chips: 20 })).toEqual({
    kind: 'refused',
    reason: 'levelTooLow',
  })
  expect(evolve({ digimon: agumon, evolution: toGreymon, chips: 19 })).toEqual({
    kind: 'refused',
    reason: 'missingChip',
  })
  expect(
    evolve({ digimon: { ...agumon, species: 'gabumon' }, evolution: toGreymon, chips: 20 }),
  ).toEqual({ kind: 'refused', reason: 'wrongSpecies' })
})

const paildramon = {
  parents: ['exveemon', 'stingmon'],
  result: 'paildramon',
  level: 75,
  chip: 'evolution',
  chipCost: 180,
} as const
const exveemon: Digimon = {
  species: 'exveemon',
  level: 75,
  xp: 5,
  reserve: 0,
  size: 100,
  origin: null,
}
const stingmon: Digimon = {
  species: 'stingmon',
  level: 76,
  xp: 9,
  reserve: 0,
  size: 160,
  origin: null,
}

test('a Jogress averages the experience gathered and the size, and spends 180 chips', () => {
  // J4, J5 and J8: 100% and 160% make 130%, grade B by the Jogress ranges (J6). Level 75 holds
  // 10 × Σ(n + 9)² for n = 1..74 = 1,937,690 experience, and level 76 adds 10 × 84² = 70,560; the
  // average of 1,937,695 and 2,008,259 is 1,972,977, level 75 and 35,287 toward 76.
  const expected = {
    kind: 'fused',
    digimon: {
      species: 'paildramon',
      level: 75,
      xp: 35_287,
      reserve: 0,
      size: 130,
      origin: { grade: 'B', upgrade: 0 },
    },
    chips: 20,
  }
  expect(fuse({ first: exveemon, second: stingmon, recipe: paildramon, chips: 200 })).toEqual(
    expected,
  )
  expect(fuse({ first: stingmon, second: exveemon, recipe: paildramon, chips: 200 })).toEqual(
    expected,
  )
  expect(totalExperience({ level: 75, xp: 5 })).toBe(1_937_695)
})

test('the size of a Jogress keeps two decimals and sets its grade by the Jogress ranges', () => {
  // J5 and J6: 110.01 is already C, and 135.01 is A.
  const fused = (a: number, b: number) =>
    fuse({
      first: { ...exveemon, size: a },
      second: { ...stingmon, size: b },
      recipe: paildramon,
      chips: 180,
    })
  expect(fused(110, 110.02)).toMatchObject({ digimon: { size: 110.01, origin: { grade: 'C' } } })
  expect(fused(110, 110)).toMatchObject({ digimon: { size: 110, origin: { grade: 'D' } } })
  expect(fused(135, 135.04)).toMatchObject({ digimon: { size: 135.02, origin: { grade: 'A' } } })
  expect(fused(80.33, 80.01)).toMatchObject({ digimon: { size: 80.17 } })
})

test('a Jogress rounds a half cent of experience and of size up (BAL3, J4, J5)', () => {
  // The totals 1,937,695.01 and 2,008,259.02 average 1,972,977.015, kept as 35,287.02 toward 76;
  // 100.01% and 100.02% average 100.015%, kept as 100.02%.
  const result = fuse({
    first: { ...exveemon, xp: 5.01, size: 100.01 },
    second: { ...stingmon, xp: stingmon.xp + 0.02, size: 100.02 },
    recipe: paildramon,
    chips: 180,
  })
  expect(result).toMatchObject({ digimon: { level: 75, xp: 35_287.02, size: 100.02 } })
})

test('a Jogress sums the reserves of both into the result, apart from its progression', () => {
  // J4 caps the average by XP3 and XP5; the reserve of the two goes whole to the result's
  // (provisional, DEV-47). Level 100 holds C(100) = 4,254,690.
  const capped = (reserve: number) => ({ level: 100, xp: 0, reserve })
  expect(
    fuse({
      first: { ...exveemon, ...capped(120.5) },
      second: { ...stingmon, ...capped(30.25) },
      recipe: paildramon,
      chips: 180,
    }),
  ).toMatchObject({ digimon: { level: 100, xp: 0, reserve: 150.75 } })
  // 4,254,690 and 1,937,695 average 3,096,192.5, level 89 and 9,592.5 toward 90.
  expect(
    fuse({
      first: { ...exveemon, ...capped(40) },
      second: { ...stingmon, level: 75, xp: 5, reserve: 2 },
      recipe: paildramon,
      chips: 180,
    }),
  ).toMatchObject({ digimon: { level: 89, xp: 9592.5, reserve: 42 } })
})

test('a Jogress needs the recipe species, the level on both and the chips', () => {
  expect(fuse({ first: exveemon, second: exveemon, recipe: paildramon, chips: 180 })).toEqual({
    kind: 'refused',
    reason: 'sameDigimon',
  })
  expect(
    fuse({ first: exveemon, second: { ...stingmon, level: 74 }, recipe: paildramon, chips: 180 }),
  ).toEqual({ kind: 'refused', reason: 'levelTooLow' })
  expect(
    fuse({ first: exveemon, second: { ...exveemon }, recipe: paildramon, chips: 180 }),
  ).toEqual({
    kind: 'refused',
    reason: 'wrongSpecies',
  })
  expect(fuse({ first: exveemon, second: stingmon, recipe: paildramon, chips: 179 })).toEqual({
    kind: 'refused',
    reason: 'missingChip',
  })
})
