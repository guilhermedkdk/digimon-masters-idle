import { expect, test } from 'vitest'
import { type Digimon, evolve, fuse } from '../src'

const agumon: Digimon = {
  species: 'agumon',
  level: 20,
  xp: 12,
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

const paildramon = { parents: ['exveemon', 'stingmon'], result: 'paildramon', level: 100 } as const
const exveemon: Digimon = { species: 'exveemon', level: 100, xp: 5, size: 120, origin: null }
const stingmon: Digimon = { species: 'stingmon', level: 110, xp: 9, size: 151, origin: null }

test('a fusion averages size and level, rounding down, and costs bits', () => {
  // SPEC: both Champions at the Ultimate level; result at the average size and level.
  const expected = {
    kind: 'fused',
    digimon: { species: 'paildramon', level: 105, xp: 0, size: 135, origin: null },
    bits: 500,
  }
  expect(fuse({ first: exveemon, second: stingmon, recipe: paildramon, bits: 1500 })).toEqual(
    expected,
  )
  expect(fuse({ first: stingmon, second: exveemon, recipe: paildramon, bits: 1500 })).toEqual(
    expected,
  )
})

test('a fusion needs the recipe species, the level on both and the bits', () => {
  expect(fuse({ first: exveemon, second: exveemon, recipe: paildramon, bits: 1500 })).toEqual({
    kind: 'refused',
    reason: 'sameDigimon',
  })
  expect(
    fuse({ first: exveemon, second: { ...stingmon, level: 99 }, recipe: paildramon, bits: 1500 }),
  ).toEqual({ kind: 'refused', reason: 'levelTooLow' })
  expect(
    fuse({ first: exveemon, second: { ...exveemon }, recipe: paildramon, bits: 1500 }),
  ).toEqual({
    kind: 'refused',
    reason: 'wrongSpecies',
  })
  expect(fuse({ first: exveemon, second: stingmon, recipe: paildramon, bits: 999 })).toEqual({
    kind: 'refused',
    reason: 'notEnoughBits',
  })
})
