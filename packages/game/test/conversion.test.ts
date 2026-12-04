import { expect, test } from 'vitest'
import { convertDna, type Grade } from '../src'

const egg = (dna: number, bits: number, seed = 's') =>
  convertDna({ line: 'agumon', dna, bits, reward: 'egg', seed })

test('an egg costs 100 DNA of its line and 1,000 bits, whatever grade it draws', () => {
  // GDD AQ-O1 and ECO11.
  const result = egg(250, 1_500, 'one')

  expect(result).toMatchObject({
    kind: 'egg',
    dna: 150,
    bits: 500,
    egg: { line: 'agumon', upgrade: 0 },
  })
  expect(result).toEqual(egg(250, 1_500, 'one'))
})

test('an egg is refused without 100 DNA or without 1,000 bits', () => {
  expect(egg(99, 5_000)).toEqual({ kind: 'refused', reason: 'notEnoughDna' })
  expect(egg(100, 999)).toEqual({ kind: 'refused', reason: 'notEnoughBits' })
})

test('DNA turns into energy one for one, without bits', () => {
  // GDD AQ-O2 and ECO12; one energy for every egg family until the families exist (DEV-12).
  expect(
    convertDna({ line: 'agumon', dna: 40, bits: 0, reward: 'energy', quantity: 25, seed: 's' }),
  ).toEqual({ kind: 'energy', dna: 15, energy: 25 })
  expect(
    convertDna({ line: 'agumon', dna: 40, bits: 0, reward: 'energy', quantity: 41, seed: 's' }),
  ).toEqual({ kind: 'refused', reason: 'notEnoughDna' })
})

test('an MVP egg draws only grades D through S with the approved odds', () => {
  // GDD AQ-O3: D 49%, C 30%, B 15%, A 5%, S 1%; SS/SSS unavailable in the MVP.
  const draws = 20_000
  const counts = new Map<Grade, number>()
  for (let index = 0; index < draws; index++) {
    const result = egg(100, 1_000, `draw-${index}`)
    if (result.kind !== 'egg') throw new Error('expected an egg')
    counts.set(result.egg.grade, (counts.get(result.egg.grade) ?? 0) + 1)
  }
  const share = (grade: Grade) => (counts.get(grade) ?? 0) / draws

  // About three standard deviations for 20 000 draws.
  const near = (grade: Grade, expected: number, tolerance: number) =>
    expect(Math.abs(share(grade) - expected), grade).toBeLessThan(tolerance)
  near('D', 0.49, 0.011)
  near('C', 0.3, 0.01)
  near('B', 0.15, 0.008)
  near('A', 0.05, 0.005)
  near('S', 0.01, 0.003)
  expect(share('SS')).toBe(0)
  expect(share('SSS')).toBe(0)
})
