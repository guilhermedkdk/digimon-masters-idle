import { expect, test } from 'vitest'
import { exchangeData, type Grade } from '../src'

test('an exchange needs 100 Data of the line', () => {
  expect(exchangeData({ line: 'agumon', data: 99, reward: 'egg', seed: 's' })).toEqual({
    kind: 'refused',
    reason: 'notEnoughData',
  })
})

test('100 Data buy an upgrade item of that line', () => {
  expect(exchangeData({ line: 'agumon', data: 250, reward: 'upgradeItem', seed: 's' })).toEqual({
    kind: 'upgradeItem',
    line: 'agumon',
    data: 150,
  })
})

test('100 Data buy an egg of that line at +0, with its grade drawn from the seed', () => {
  const result = exchangeData({ line: 'gabumon', data: 100, reward: 'egg', seed: 'one' })

  expect(result).toMatchObject({ kind: 'egg', data: 0, egg: { line: 'gabumon', upgrade: 0 } })
  expect(result).toEqual(exchangeData({ line: 'gabumon', data: 100, reward: 'egg', seed: 'one' }))
})

test('high grades come out of the exchange less often', () => {
  // Provisional odds (SPEC, Lacunas): D 40%, C 28%, B 18%, A 9%, S 4%, SS 0.9%, SSS 0.1%.
  const draws = 20_000
  const counts = new Map<Grade, number>()
  for (let index = 0; index < draws; index++) {
    const result = exchangeData({ line: 'agumon', data: 100, reward: 'egg', seed: `draw-${index}` })
    if (result.kind !== 'egg') throw new Error('expected an egg')
    counts.set(result.egg.grade, (counts.get(result.egg.grade) ?? 0) + 1)
  }
  const share = (grade: Grade) => (counts.get(grade) ?? 0) / draws

  // About three standard deviations for 20 000 draws.
  const near = (grade: Grade, expected: number, tolerance: number) =>
    expect(Math.abs(share(grade) - expected), grade).toBeLessThan(tolerance)
  near('D', 0.4, 0.011)
  near('C', 0.28, 0.01)
  near('B', 0.18, 0.009)
  near('A', 0.09, 0.006)
  near('S', 0.04, 0.005)
  expect(share('SS')).toBeGreaterThan(0.004)
  expect(share('SS')).toBeLessThan(0.014)
  expect(share('SSS')).toBeGreaterThan(0)
  expect(share('SSS')).toBeLessThan(0.004)
})
