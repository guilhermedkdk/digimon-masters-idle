import { expect, test } from 'vitest'
import { formConflicts, hasRepeatedForm } from '../src'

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
  expect(hasRepeatedForm(['gabumon', 'garurumon', 'weregarurumon'])).toBe(false)
  expect(hasRepeatedForm(['garurumon', 'agumon', 'garurumon'])).toBe(true)
})

test('after an evolution, the lower level leaves the team, then the smaller, then the lower grade', () => {
  // GDD INV13, compared in this order; the others keep their places.
  expect(formConflicts([member('a', 'greymon', 20), member('b', 'greymon', 21)])).toEqual(['a'])
  expect(formConflicts([member('a', 'greymon', 20, 120), member('b', 'greymon', 20, 110)])).toEqual(
    ['b'],
  )
  expect(
    formConflicts([member('a', 'greymon', 20, 110, 'S'), member('b', 'greymon', 20, 110, 'D')]),
  ).toEqual(['b'])
  expect(formConflicts([member('a', 'greymon', 20), member('b', 'agumon', 20)])).toEqual([])
})

test('a full tie takes both out of the team', () => {
  expect(
    formConflicts([
      member('a', 'greymon', 20),
      member('b', 'greymon', 20),
      member('c', 'agumon', 3),
    ]),
  ).toEqual(['a', 'b'])
})
