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

test('an MVP exchange draws only grades D through S with the approved odds', () => {
  // GDD AQ-O3: D 49%, C 30%, B 15%, A 5%, S 1%; SS/SSS unavailable in the MVP.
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
  near('D', 0.49, 0.011)
  near('C', 0.3, 0.01)
  near('B', 0.15, 0.008)
  near('A', 0.05, 0.005)
  near('S', 0.01, 0.003)
  expect(share('SS')).toBe(0)
  expect(share('SSS')).toBe(0)
})
