import { fightSpots, sprites, walkFrame, world } from '@dmi/content'
import { expect, test } from 'vitest'
import { fieldOf, plateDrops, speciesLook, stageScale, standAt } from './field'

test('the art is drawn at its own size on a PC stage and at three quarters on a phone', () => {
  expect(fieldOf(770, 552).zoom).toBe(1)
  expect(fieldOf(368, 359).zoom).toBe(0.75)
  // A stage larger than the walk's art zooms in instead of showing past it.
  expect(fieldOf(1250, 732).zoom).toBeCloseTo(1250 / walkFrame.width)
  // A stage too short for the formation zooms out further.
  expect(fieldOf(640, 280).zoom).toBeLessThan(640 / 770)
})

test('the fight stands lower on a narrow stage, whose head covers more of the field', () => {
  expect(fieldOf(770, 552).centreY).toBe(walkFrame.centreY)
  expect(fieldOf(368, 359).centreY).toBeCloseTo(0.7)
  // A stage as tall as the walk's art has no room to move the fight.
  expect(fieldOf(1024, 640).centreY).toBeCloseTo(walkFrame.centreY)
})

test('allies stand lower right, enemies upper left, slot 1 in front, all inside the stage', () => {
  for (const [width, height] of [
    [770, 552],
    [368, 359],
    [1250, 732],
  ] as const) {
    const field = fieldOf(width, height)
    const stand = (side: 'ally' | 'enemy', slot: number) =>
      standAt(field, { side, slot, size: 100, look: 1, idle: undefined })
    expect(stand('ally', 1).x).toBeGreaterThan(field.centre.x)
    expect(stand('ally', 1).y).toBeGreaterThan(field.centre.y)
    expect(stand('enemy', 1).x).toBeLessThan(field.centre.x)
    expect(stand('enemy', 1).y).toBeLessThan(field.centre.y)
    for (const side of ['ally', 'enemy'] as const) {
      for (const slot of [1, 2, 3]) {
        const { x, y, wide } = stand(side, slot)
        expect(x - wide / 2).toBeGreaterThanOrEqual(0)
        expect(x + wide / 2).toBeLessThanOrEqual(width)
        expect(y).toBeLessThan(height)
      }
    }
  }
})

test('a narrow stage closes the ranks, a wide one keeps the spots the walk was cut around', () => {
  const wide = fieldOf(770, 552)
  const [across, down] = fightSpots.ally[2]
  const last = standAt(wide, { side: 'ally', slot: 3, size: 100, look: 1, idle: undefined })
  expect(last.x - wide.centre.x).toBe(across)
  expect(last.y - wide.centre.y).toBe(down)
  expect(fieldOf(250, 359).spread).toBeLessThan(1)
})

test('a size and a stage scale both grow the drawing', () => {
  const field = fieldOf(770, 552)
  const base = standAt(field, { side: 'ally', slot: 1, size: 100, look: 1, idle: undefined })
  const large = standAt(field, { side: 'ally', slot: 1, size: 120, look: 1, idle: undefined })
  const evolved = standAt(field, { side: 'ally', slot: 1, size: 100, look: 1.1, idle: undefined })
  expect(large.tall).toBeCloseTo(base.tall * 1.2)
  expect(evolved.tall).toBeCloseTo(base.tall * 1.1)
})

test('a stage scale pulls a drawing toward its stage and never past a fifth', () => {
  expect(stageScale('rookie', undefined)).toBe(1)
  expect(stageScale('champion', 80)).toBe(1)
  expect(stageScale('rookie', 73)).toBeLessThan(1)
  expect(stageScale('ultimate', 80)).toBeGreaterThan(1)
  expect(stageScale('rookie', 400)).toBe(0.8)
  expect(stageScale('ultimate', 10)).toBe(1.2)
})

test('every species has its drawing weighed, and each evolution reads larger than the one before', () => {
  for (const id of Object.keys(world.species)) {
    expect(sprites.mass[id], id).toBeGreaterThan(0)
  }
  const onScreen = (id: string) => (sprites.mass[id] ?? 0) * speciesLook(id)
  for (const line of [
    ['agumon', 'greymon', 'metalgreymon'],
    ['patamon', 'angemon'],
    ['tentomon', 'kabuterimon'],
  ]) {
    const known = line.filter((id) => world.species[id])
    for (let step = 1; step < known.length; step++) {
      const before = known[step - 1] ?? ''
      const after = known[step] ?? ''
      expect(onScreen(after), `${before} → ${after}`).toBeGreaterThan(onScreen(before))
    }
  }
})

test('plates in one row step down until no name lies over a neighbour', () => {
  // Far enough apart, or on different heights: nothing moves.
  expect(
    plateDrops(
      [
        { x: 100, y: 50, wide: 60 },
        { x: 180, y: 50, wide: 60 },
      ],
      1,
    ),
  ).toEqual([0, 0])
  expect(
    plateDrops(
      [
        { x: 100, y: 50, wide: 90 },
        { x: 180, y: 90, wide: 90 },
      ],
      1,
    ),
  ).toEqual([0, 0])

  // Names wider than the gap: the first holds, the second clears its name row.
  const [first, second, third] = plateDrops(
    [
      { x: 100, y: 50, wide: 90 },
      { x: 180, y: 50, wide: 90 },
      { x: 260, y: 50, wide: 90 },
    ],
    1,
  )
  expect(first).toBe(0)
  expect(second).toBe(16)
  // The third is clear of the first, and the second is no longer on its row.
  expect(third).toBe(0)

  // A name long enough to reach the neighbour's bar goes under the bar as well.
  expect(
    plateDrops(
      [
        { x: 100, y: 50, wide: 90 },
        { x: 180, y: 50, wide: 140 },
      ],
      1,
    )[1],
  ).toBeGreaterThanOrEqual(25)
})
