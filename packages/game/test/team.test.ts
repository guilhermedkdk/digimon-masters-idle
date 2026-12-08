import { expect, test } from 'vitest'
import { formConflicts, hasRepeatedForm } from '../src'

// Every form fields once; Dracomon declares a limit of two (H24).
const species = { dracomon: { teamLimit: 2 } }

const member = (
  id: string,
  species: string,
  level: number,
  size = 100,
  grade: 'D' | 'C' | 'S' | null = 'C',
) => ({
  id,
  species,
  level,
  size,
  origin: grade ? { grade, upgrade: 0 } : null,
})

test('a team takes the same line in different forms, but never two of the same form', () => {
  // GDD INV7: Gabumon + Garurumon + WereGarurumon is allowed; Garurumon + Garurumon is not.
  expect(hasRepeatedForm(['gabumon', 'garurumon', 'weregarurumon'], species)).toBe(false)
  expect(hasRepeatedForm(['garurumon', 'agumon', 'garurumon'], species)).toBe(true)
})

test('Dracomon fields up to two in a team, never three', () => {
  // H24: the limit holds when the team is built.
  expect(hasRepeatedForm(['dracomon', 'agumon', 'dracomon'], species)).toBe(false)
  expect(hasRepeatedForm(['dracomon', 'dracomon', 'dracomon'], species)).toBe(true)
})

test('after an evolution, the lower level leaves the team, then the smaller, then the lower grade', () => {
  // GDD INV13, compared in this order; the others keep their places.
  expect(formConflicts([member('a', 'greymon', 20), member('b', 'greymon', 21)], species)).toEqual([
    'a',
  ])
  expect(
    formConflicts([member('a', 'greymon', 20, 120), member('b', 'greymon', 20, 110)], species),
  ).toEqual(['b'])
  expect(
    formConflicts(
      [member('a', 'greymon', 20, 110, 'S'), member('b', 'greymon', 20, 110, 'D')],
      species,
    ),
  ).toEqual(['b'])
  expect(formConflicts([member('a', 'greymon', 20), member('b', 'agumon', 20)], species)).toEqual(
    [],
  )
})

test('a full tie takes both out of the team', () => {
  expect(
    formConflicts(
      [member('a', 'greymon', 20), member('b', 'greymon', 20), member('c', 'agumon', 3)],
      species,
    ),
  ).toEqual(['a', 'b'])
})

test('past a limit of two, only the excess leaves, and a tie at the edge takes the tied out', () => {
  // H24 with the INV13 tie-break: the two best Dracomon stay.
  expect(
    formConflicts([member('a', 'dracomon', 20), member('b', 'dracomon', 21)], species),
  ).toEqual([])
  expect(
    formConflicts(
      [member('a', 'dracomon', 20), member('b', 'dracomon', 22), member('c', 'dracomon', 21)],
      species,
    ),
  ).toEqual(['a'])
  expect(
    formConflicts(
      [member('a', 'dracomon', 20), member('b', 'dracomon', 22), member('c', 'dracomon', 20)],
      species,
    ),
  ).toEqual(['a', 'c'])
})
