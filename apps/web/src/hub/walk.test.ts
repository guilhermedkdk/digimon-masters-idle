import { hub, hubArt } from '@dmi/content'
import { describe, expect, test } from 'vitest'
import {
  createGrid,
  facingOf,
  groundDistance,
  route,
  type Spot,
  stands,
  step,
  WALK_SPEED,
  type Walker,
} from './walk'

// 10 × 10 px cells; a wall down column 4 with a gap at the bottom row, and a pond at the far right
// that nobody can get into.
const ROWS = [
  '....#.....',
  '....#.....',
  '....#.....',
  '....#...##',
  '....#...#.',
  '....#...##',
  '..........',
]
const at = (col: number, row: number): Spot => ({ x: col * 100 + 50, y: row * 100 + 50 })
const grid = () => createGrid({ rows: ROWS, cellWidth: 100, cellHeight: 100, spawn: at(0, 0) })
const walker = (spot: Spot): Walker => ({ ...spot, facing: 2, moving: false, path: [] })

describe('createGrid', () => {
  test('marks only what the arrival can walk to', () => {
    const made = grid()
    expect(made.reachable.has(0)).toBe(true)
    // The cell inside the pond is free but walled in.
    expect(made.reachable.has(4 * 10 + 9)).toBe(false)
    expect(made.reachable.has(4 * 10 + 4)).toBe(false)
  })

  test('blocks the cells under the props', () => {
    const made = createGrid({
      rows: ROWS,
      cellWidth: 100,
      cellHeight: 100,
      spawn: at(0, 0),
      props: [at(1, 1)],
    })
    expect(stands(made, at(1, 1))).toBe(false)
    expect(made.reachable.has(10 + 1)).toBe(false)
  })
})

describe('route', () => {
  test('walks around the wall through its gap', () => {
    const path = route(grid(), at(0, 0), at(6, 0))
    expect(path.at(-1)).toEqual(at(6, 0))
    // Nothing on the way crosses the wall above the gap.
    expect(path.some((spot) => spot.y >= 600)).toBe(true)
    for (const spot of path) expect(stands(grid(), spot)).toBe(true)
  })

  test('goes straight when nothing is in the way', () => {
    expect(route(grid(), at(0, 0), at(2, 3))).toEqual([at(2, 3)])
  })

  test('ends at the closest reachable place when the target cannot be stood on', () => {
    const path = route(grid(), at(0, 0), at(9, 4))
    const end = path.at(-1) as Spot
    expect(stands(grid(), end)).toBe(true)
    expect(groundDistance(end, at(9, 4))).toBeLessThan(250)
  })
})

describe('step', () => {
  test('follows the path at the walking speed and stops at its end', () => {
    const start = { ...walker(at(0, 0)), path: [at(3, 0)] }
    const moved = step(grid(), start, 0.5, null)
    expect(moved.x - start.x).toBeCloseTo(WALK_SPEED * 0.5)
    expect(moved).toMatchObject({ facing: 0, moving: true })
    const arrived = step(grid(), moved, 10, null)
    expect(arrived).toMatchObject({ ...at(3, 0), path: [] })
    expect(step(grid(), arrived, 0.1, null).moving).toBe(false)
  })

  test('a held key walks, drops the path and covers half the ground up the screen', () => {
    const start = { ...walker(at(1, 2)), path: [at(3, 0)] }
    const right = step(grid(), start, 0.1, { x: 1, y: 0 })
    expect(right).toMatchObject({ facing: 0, moving: true, path: [] })
    expect(right.x - start.x).toBeCloseTo(WALK_SPEED * 0.1)
    const up = step(grid(), start, 0.1, { x: 0, y: -1 })
    expect(up.facing).toBe(6)
    expect(start.y - up.y).toBeCloseTo(WALK_SPEED * 0.1 * 0.5)
  })

  test('slides along a wall instead of stopping', () => {
    // Pressed against the wall's left side, walking right and down.
    const start = walker({ x: 385, y: 250 })
    const moved = step(grid(), start, 0.1, { x: 1, y: 1 })
    expect(moved.moving).toBe(true)
    expect(moved.x).toBe(start.x)
    expect(moved.y).toBeGreaterThan(start.y)
  })
})

test('facings go clockwise from east on the 2:1 ground', () => {
  expect(facingOf(1, 0)).toBe(0)
  expect(facingOf(1, 0.5)).toBe(1)
  expect(facingOf(0, 1)).toBe(2)
  expect(facingOf(-1, 0)).toBe(4)
  expect(facingOf(0, -1)).toBe(6)
  expect(facingOf(1, -0.5)).toBe(7)
})

test('in the real city, every point can be reached from the arrival', () => {
  const city = createGrid({
    rows: hubArt.grid.rows,
    cellWidth: hubArt.grid.cell.width,
    cellHeight: hubArt.grid.cell.height,
    spawn: hub.spawn,
  })
  for (const point of hub.points) {
    const stand = { x: point.x + point.stand.x, y: point.y + point.stand.y }
    const path = route(city, hub.spawn, stand)
    expect(path.length, point.id).toBeGreaterThan(0)
    expect(groundDistance(path.at(-1) as Spot, stand), point.id).toBeLessThan(64)
  }
})
