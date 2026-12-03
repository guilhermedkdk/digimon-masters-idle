import { expect, test } from 'vitest'
import { convertDna, type Grade } from '../src'

test('an egg conversion needs 100 DNA and 1,000 Bits', () => {
  expect(convertDna({ line: 'agumon', dna: 99, bits: 1_000, reward: 'egg', seed: 's' })).toEqual({
    kind: 'refused',
    reason: 'notEnoughDna',
  })
  expect(convertDna({ line: 'agumon', dna: 100, bits: 999, reward: 'egg', seed: 's' })).toEqual({
    kind: 'refused',
    reason: 'notEnoughBits',
  })
})

test('DNA converts one for one into generic energy without spending Bits', () => {
  expect(
    convertDna({ line: 'agumon', dna: 250, bits: 7, reward: 'energy', quantity: 80, seed: 's' }),
  ).toEqual({
    kind: 'energy',
    dna: 170,
    bits: 7,
    energy: 80,
  })
})

test('100 Data buy an egg of that line at +0, with its grade drawn from the seed', () => {
  const result = convertDna({ line: 'gabumon', dna: 100, bits: 1_000, reward: 'egg', seed: 'one' })

  expect(result).toMatchObject({
    kind: 'egg',
    dna: 0,
    bits: 0,
    egg: { line: 'gabumon', upgrade: 0 },
  })
  expect(result).toEqual(
    convertDna({ line: 'gabumon', dna: 100, bits: 1_000, reward: 'egg', seed: 'one' }),
  )
})

test('high grades come out of the exchange less often', () => {
  // Provisional odds (SPEC, Lacunas): D 40%, C 28%, B 18%, A 9%, S 4%, SS 0.9%, SSS 0.1%.
  const draws = 20_000
  const counts = new Map<Grade, number>()
  for (let index = 0; index < draws; index++) {
    const result = convertDna({
      line: 'agumon',
      dna: 100,
      bits: 1_000,
      reward: 'egg',
      seed: `draw-${index}`,
    })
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
