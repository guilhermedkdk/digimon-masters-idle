import { expect, test } from 'vitest'
import { type Grade, hatch, hatchDurationMs, recycleEnergy, sizeRange } from '../src'

test('each upgrade raises the lower bound by the grade step, up to the grade ceiling', () => {
  // GDD 8.2, approved in Q15: columns +0, +5 and +10.
  const table: Record<Grade, [[number, number], [number, number], number]> = {
    D: [[80, 110], [95, 110], 110],
    C: [[92, 122], [107, 122], 122],
    B: [[105, 135], [120, 135], 135],
    A: [[118, 148], [133, 148], 148],
    S: [[130, 160], [145, 160], 160],
    SS: [[150, 170], [160, 170], 170],
    SSS: [[170, 180], [175, 180], 180],
  }
  const grades = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'] as const
  for (const grade of grades) {
    const [[min0, max0], [min5, max5], top] = table[grade]
    expect(sizeRange({ grade, upgrade: 0 }), `${grade} +0`).toEqual({ min: min0, max: max0 })
    expect(sizeRange({ grade, upgrade: 5 }), `${grade} +5`).toEqual({ min: min5, max: max5 })
    expect(sizeRange({ grade, upgrade: 10 }), `${grade} +10`).toEqual({ min: top, max: top })
  }
})

test('incubation takes the approved time of each grade', () => {
  // GDD INV10: D 30 min, C 1 h 20, B 3 h 30, A 9 h, S 24 h.
  const grades: Grade[] = ['D', 'C', 'B', 'A', 'S']
  expect(grades.map((grade) => hatchDurationMs(grade) / 60_000)).toEqual([30, 80, 210, 540, 1440])
})

test('recycling eggs gives energy by grade, whatever their upgrade', () => {
  // GDD INV3 and INV4: D 10, C 20, B 30, A 50, S 100; D +2 gives the same as D +0.
  expect(recycleEnergy([{ grade: 'D' }])).toBe(10)
  expect(recycleEnergy(['D', 'C', 'B', 'A', 'S'].map((grade) => ({ grade: grade as Grade })))).toBe(
    210,
  )
})

test('a hatched rookie starts at level 1 with a size in hundredths drawn from the egg range', () => {
  const egg = { line: 'agumon', grade: 'SSS', upgrade: 0 } as const
  const sizes = Array.from(
    { length: 2000 },
    (_, index) => hatch({ egg, seed: `egg-${index}` }).size,
  )

  expect(hatch({ egg, seed: 'egg-1' })).toEqual({
    species: 'agumon',
    level: 1,
    xp: 0,
    reserve: 0,
    size: sizes[1],
    origin: { grade: 'SSS', upgrade: 0 },
  })
  // BAL3: two decimals, uniform over the range (formulas 1.1); the mean sits near 175.
  const hundredths = (size: number) => Math.abs(size * 100 - Math.round(size * 100)) < 1e-9
  expect(sizes.every((size) => hundredths(size) && size >= 170 && size <= 180)).toBe(true)
  expect(sizes.some((size) => !Number.isInteger(size))).toBe(true)
  const mean = sizes.reduce((sum, size) => sum + size, 0) / sizes.length
  expect(mean).toBeGreaterThan(174.5)
  expect(mean).toBeLessThan(175.5)
})

test('the same seed hatches the same size, and +10 always hatches the ceiling', () => {
  const egg = { line: 'gabumon', grade: 'B', upgrade: 3 } as const
  expect(hatch({ egg, seed: 'same' }).size).toBe(hatch({ egg, seed: 'same' }).size)
  for (const seed of ['a', 'b', 'c', 'd']) {
    expect(hatch({ egg: { ...egg, upgrade: 10 }, seed }).size).toBe(135)
  }
})
