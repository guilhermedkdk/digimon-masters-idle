import { type MapWalk, sprites, walkFrame, world } from '@dmi/content'
import { type Combatant, simulateBattle } from '@dmi/game'
import { expect, test } from 'vitest'
import { fieldOf } from './field'
import {
  CROSS_MS,
  placeOf,
  shotAhead,
  shotsAt,
  sightOf,
  spotOf,
  touches,
  trailAt,
  WALK_MS,
  walkAt,
  walkMsTo,
} from './walk'

function fighter(species: string, hp?: number): Combatant {
  const sheet = world.species[species]
  if (!sheet) throw new Error(`unknown species ${species}`)
  return { species, sheet, level: 1, size: 100, ...(hp === undefined ? {} : { hp }) }
}

// The farm duel of the game tests: Agumon fells Gabumon at 4 s.
const duel = simulateBattle({
  mode: 'farm',
  allies: [fighter('agumon', 65)],
  enemies: [fighter('gabumon', 60)],
})

// Two stretches of three and two stops, the second on a step of its own.
const walk: MapWalk = {
  ground: '/maps/test/g/',
  tile: 256,
  art: [],
  stretches: [
    { start: { x: 1000, y: 1000 }, stops: 3, step: { x: -150, y: -75 }, tiles: [], objects: [] },
    { start: { x: 5000, y: 4000 }, stops: 2, step: { x: -160, y: -40 }, tiles: [], objects: [] },
  ],
}

test('between battles the team walks to the next stop, where the next enemies already stand', () => {
  // Battle 3 starts at 10 s; the 2 s rest before it ends with a 1 s walk.
  const next = { index: 3, startsAt: 10_000, log: duel }
  expect(walkAt(next, 8_000)).toEqual({ stop: 2, walking: false })
  expect(walkAt(next, 9_500)).toEqual({ stop: 2.5, walking: true })
  expect(walkAt(next, 10_000)).toEqual({ stop: 3, walking: false })
  expect(walkAt(next, 12_000).stop).toBe(3)

  // The battle before it, won, walks on from its own stop on the same clock.
  const won = { index: 2, startsAt: 10_000 - 2000 - duel.endMs, log: duel }
  expect(duel.outcome).toBe('victory')
  expect(walkAt(won, 8_500)).toEqual({ stop: 2, walking: false })
  expect(walkAt(won, 9_500)).toEqual({ stop: 2.5, walking: true })
  expect(walkAt(won, 11_000)).toEqual({ stop: 3, walking: false })
})

test('a walk in from further back covers every stop on the way, in the same time', () => {
  const next = { index: 5, startsAt: 10_000, log: duel, from: 3 }
  expect(walkAt(next, 8_000)).toEqual({ stop: 3, walking: false })
  expect(walkAt(next, 9_500)).toEqual({ stop: 4, walking: true })
  expect(walkAt(next, 10_000)).toEqual({ stop: 5, walking: false })
})

test('a team held on its stop does not walk on by itself', () => {
  const held = { index: 2, startsAt: 0, log: duel, leavesAt: Number.POSITIVE_INFINITY }
  expect(walkAt(held, duel.endMs + 60_000)).toEqual({ stop: 2, walking: false })
})

test('a team that lost does not walk on', () => {
  const lost = simulateBattle({
    mode: 'farm',
    allies: [fighter('agumon', 10)],
    enemies: [fighter('gabumon', 600)],
  })
  expect(lost.outcome).toBe('defeat')
  expect(walkAt({ index: 5, startsAt: 0, log: lost }, lost.endMs + 5000).stop).toBe(5)
})

test('the stretches are walked in order and around again, each pass a run of its own', () => {
  expect(placeOf(walk, 0)).toEqual({ stretch: 0, stop: 0, run: 0 })
  expect(placeOf(walk, 2)).toEqual({ stretch: 0, stop: 2, run: 0 })
  expect(placeOf(walk, 3)).toEqual({ stretch: 1, stop: 0, run: 1 })
  expect(placeOf(walk, 4)).toEqual({ stretch: 1, stop: 1, run: 1 })
  expect(placeOf(walk, 5)).toEqual({ stretch: 0, stop: 0, run: 2 })
  expect(placeOf(walk, 13)).toEqual({ stretch: 1, stop: 0, run: 5 })
  // The stop before the first battle is the last of the lap before.
  expect(placeOf(walk, -1)).toEqual({ stretch: 1, stop: 1, run: -1 })
  expect(spotOf(walk, placeOf(walk, 4))).toEqual({ x: 4840, y: 3960 })
})

test('the walk into another stretch is the longer one, on both sides of the rest', () => {
  expect(walkMsTo(walk, 1)).toBe(WALK_MS)
  expect(walkMsTo(walk, 3)).toBe(CROSS_MS)
  expect(walkMsTo(walk, 5)).toBe(CROSS_MS)
  expect(walkMsTo(undefined, 3)).toBe(WALK_MS)

  // Battle 3 opens the second stretch: the team leaves the first one 1.7 s before it starts.
  const pace = { in: walkMsTo(walk, 3), out: walkMsTo(walk, 4) }
  const next = { index: 3, startsAt: 10_000, log: duel }
  expect(walkAt(next, 8_200, pace)).toEqual({ stop: 2, walking: false })
  expect(walkAt(next, 9_150, pace)).toEqual({ stop: 2.5, walking: true })
  const before = { in: walkMsTo(walk, 2), out: walkMsTo(walk, 3) }
  const won = { index: 2, startsAt: 10_000 - 2000 - duel.endMs, log: duel }
  expect(walkAt(won, 9_150, before)).toEqual({ stop: 2.5, walking: true })
})

test('on a stretch the camera eases from stop to stop', () => {
  expect(shotsAt(walk, 1)).toEqual([{ stretch: 0, stop: 1, run: 0, x: 850, y: 925, alpha: 1 }])
  const [half, ...rest] = shotsAt(walk, 1.5)
  expect(rest).toEqual([])
  expect(half).toMatchObject({ run: 0, x: 775, y: 887.5, alpha: 1 })
  // Slow out of a stop, slow into the next.
  const [early] = shotsAt(walk, 1.1)
  expect(850 - (early?.x ?? 0)).toBeLessThan(150 * 0.1)
})

test('between stretches the team keeps walking while one ground dissolves into the next', () => {
  const far = walkFrame.overrun
  const [left, entered, ...rest] = shotsAt(walk, 2.5)
  expect(rest).toEqual([])
  // The stretch it leaves runs on past its last stop; the next comes up to its first.
  expect(left).toMatchObject({ stretch: 0, run: 0, alpha: 1 })
  expect(left?.x).toBeCloseTo(700 - 150 * far * 0.5)
  expect(left?.y).toBeCloseTo(850 - 75 * far * 0.5)
  expect(entered).toMatchObject({ stretch: 1, run: 1 })
  expect(entered?.x).toBeCloseTo(5000 + 160 * far * 0.5)
  expect(entered?.y).toBeCloseTo(4000 + 40 * far * 0.5)
  expect(entered?.alpha).toBeCloseTo(0.5)

  // Its first and last tenth show one ground alone, and the new one only ever grows.
  expect(shotsAt(walk, 2.05)[1]?.alpha).toBe(0)
  expect(shotsAt(walk, 2.95)[1]?.alpha).toBe(1)
  let last = 0
  for (let part = 0.02; part < 1; part += 0.02) {
    const alpha = shotsAt(walk, 2 + part)[1]?.alpha ?? 0
    expect(alpha).toBeGreaterThanOrEqual(last)
    last = alpha
  }
  // Around again: the last stretch dissolves into the first, a run later.
  expect(shotsAt(walk, 4.5).map(({ stretch, run }) => [stretch, run])).toEqual([
    [1, 1],
    [0, 2],
  ])
})

test('the next stretch is kept ready only on the last stop of the one before', () => {
  expect(shotAhead(walk, 1)).toBeNull()
  expect(shotAhead(walk, 2)).toEqual({
    stretch: 1,
    stop: 0,
    run: 1,
    x: 5000 + 160 * walkFrame.overrun,
    y: 4000 + 40 * walkFrame.overrun,
    alpha: 0,
  })
})

test('the stage sees the map around the fight, more above it than below', () => {
  const field = fieldOf(770, 552)
  expect(field.zoom).toBe(1)
  const sight = sightOf({ x: 1000, y: 1000 }, field, 0)
  expect(sight.left).toBeCloseTo(615)
  expect(sight.right).toBeCloseTo(1385)
  expect(sight.top).toBeCloseTo(1000 - field.centre.y)
  expect(sight.bottom).toBeCloseTo(1000 + 552 - field.centre.y)
  expect(sight.bottom - 1000).toBeLessThan(1000 - sight.top)
  expect(touches(sight, { left: 1380, top: 900, right: 1500, bottom: 950 })).toBe(true)
  expect(touches(sight, { left: 1390, top: 900, right: 1500, bottom: 950 })).toBe(false)
})

test('every stage the game lays out stays inside what the walk was cut for', () => {
  // PC, a wide monitor, a phone, and a phone lying down.
  for (const [width, height] of [
    [770, 552],
    [1250, 732],
    [368, 359],
    [640, 280],
    [2400, 1300],
  ] as const) {
    const field = fieldOf(width, height)
    const sight = sightOf({ x: 0, y: 0 }, field, 0)
    expect(sight.right - sight.left).toBeLessThanOrEqual(walkFrame.width + 1e-6)
    expect(-sight.top).toBeLessThanOrEqual(walkFrame.height * walkFrame.centreY + 1e-6)
    expect(sight.bottom).toBeLessThanOrEqual(walkFrame.height * (1 - walkFrame.centreY) + 1e-6)
  }
})

test('every tile and object of the prepared walks is seen from somewhere on its stretch', () => {
  // The cut leaves nothing the camera cannot reach and holds what it can at each stop.
  for (const [id, prepared] of Object.entries(sprites.walks)) {
    for (const [index, stretch] of prepared.stretches.entries()) {
      const names = new Set(stretch.tiles.map(({ column, row }) => `${column}_${row}`))
      const field = {
        width: walkFrame.width,
        height: walkFrame.height,
        zoom: 1,
        centreY: walkFrame.centreY,
      }
      for (let stop = 0; stop < stretch.stops; stop++) {
        const sight = sightOf(
          {
            x: stretch.start.x + stretch.step.x * stop,
            y: stretch.start.y + stretch.step.y * stop,
          },
          field,
          0,
        )
        const at = (pixel: number) => Math.floor(pixel / prepared.tile)
        for (const [column, row] of [
          [at(sight.left), at(sight.top)],
          [at(sight.right), at(sight.top)],
          [at(sight.left), at(sight.bottom)],
          [at(sight.right), at(sight.bottom)],
        ] as const) {
          expect(names.has(`${column}_${row}`), `${id} ${index} stop ${stop}`).toBe(true)
        }
      }
      for (const object of stretch.objects) {
        expect(prepared.art[object.art], `${id} ${index}`).toBeDefined()
      }
    }
  }
})

test('the stage that slid its fight aside sees as much more of the map on the other side', () => {
  const field = fieldOf(368, 359)
  expect(field.centre.x).toBe(158)
  const sight = sightOf({ x: 1000, y: 1000 }, field, 0)
  expect(1000 - sight.left).toBeCloseTo(158 / 0.75)
  expect(sight.right - 1000).toBeCloseTo(210 / 0.75)
})

test('the Tamer trails its team on the walk: where the team stood a beat before', () => {
  // Standing, and once it has caught up, it is on its spot.
  expect(trailAt(walk, 1, 1)).toEqual({ x: 0, y: 0 })
  // Mid-walk the camera has eased half a stop on; a beat before it was a little less far.
  const behind = trailAt(walk, 1.5, 1.3)
  expect(behind.x).toBeCloseTo(150 * (0.5 - 0.216))
  expect(behind.y).toBeCloseTo(75 * (0.5 - 0.216))
  // The team arrives first; the Tamer is still coming, back along the stretch's own step.
  const arriving = trailAt(walk, 4, 3.9)
  expect(arriving.x).toBeCloseTo(160 * 0.028)
  expect(arriving.y).toBeCloseTo(40 * 0.028)
  // A walk past several stops at once never leaves it more than half a stop behind.
  expect(trailAt(walk, 2, 0.5)).toEqual({ x: 75, y: 37.5 })
  // A map without a walk has no ground to trail on.
  expect(trailAt(undefined, 1.5, 1.3)).toEqual({ x: 0, y: 0 })
})
