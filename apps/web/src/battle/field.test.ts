import { fightSpots, sprites, tamerSpot, walkFrame, world } from '@dmi/content'
import { expect, test } from 'vitest'
import {
  alertOver,
  type CloseupFigure,
  type CloseupRow,
  closeups,
  fieldOf,
  plateDrops,
  plateLift,
  speciesLook,
  stageScale,
  standAt,
  tamerStand,
} from './field'

test('the art is drawn at its own size on a PC stage and at three quarters on a phone', () => {
  expect(fieldOf(770, 552).zoom).toBe(1)
  expect(fieldOf(368, 359).zoom).toBe(0.75)
  // A stage larger than the walk's art zooms in instead of showing past it.
  expect(fieldOf(1250, 732).zoom).toBeCloseTo(1250 / walkFrame.width)
  // A stage too short for the formation zooms out further.
  expect(fieldOf(640, 280).zoom).toBeLessThan(640 / 770)
})

test('the fight stands centred under the head, and clear of the energy bars at the bottom', () => {
  const lowestFeet = (width: number, height: number) =>
    standAt(fieldOf(width, height), { side: 'ally', slot: 3, size: 100, look: 1, idle: undefined })
      .y
  // A PC stage has room under the fight, so it stands lower than the walk's own centre: halfway
  // between the head's line (48 px) and the bottom edge, plus the lean of the formation.
  expect(fieldOf(770, 552).centre.y).toBeCloseTo((48 + 552) / 2 + 63)
  expect(fieldOf(770, 552).centreY).toBeGreaterThan(walkFrame.centreY)
  // The bars of a boss fight rest at the bottom (62 px there, 42 on a phone): no feet under them.
  expect(lowestFeet(770, 552)).toBeLessThan(552 - 62)
  expect(lowestFeet(1250, 575)).toBeLessThan(575 - 62)
  expect(lowestFeet(368, 359)).toBeLessThan(359 - 42)
  // A phone's stage is short: the bars hold the fight higher than its middle would.
  expect(fieldOf(368, 359).centre.y).toBeLessThan((34 + 359) / 2 + 63 * 0.75)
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

test('the mark of an enemy noticing the team keeps one distance over its name, wherever the plate is', () => {
  const field = fieldOf(770, 552)
  const feet = 300
  const overName = (effects: boolean, drop: number) => {
    const plate = feet - plateLift(field, { tall: 100, effects }) + drop
    return plate - alertOver(plate, field.labelScale)
  }
  // Room kept for effects lifts the plate, and a neighbour's name steps it down: the mark follows.
  expect(overName(true, 0)).toBe(overName(false, 0))
  expect(overName(false, 8)).toBe(overName(false, 0))
  // It ends clear of the name's row.
  expect(overName(false, 0)).toBeGreaterThan(16)
  // On a narrow stage it closes in as the names shrink.
  const narrow = fieldOf(368, 359)
  expect(100 - alertOver(100, narrow.labelScale)).toBeLessThan(overName(false, 0))
})

test('the Tamer stands behind its team at the size of its art, further down the way it came', () => {
  const field = fieldOf(770, 552)
  const idle = { frameWidth: 86, scale: 1, anchor: { x: 41, y: 122 } }
  const tamer = tamerStand(field, idle)
  expect(tamer.x - field.centre.x).toBe(tamerSpot[0])
  expect(tamer.y - field.centre.y).toBe(tamerSpot[1])
  expect(tamer.artScale).toBe(1)
  expect(tamer.tall).toBe(122)
  // Behind every ally: lower and further right than the last of them.
  for (const slot of [1, 2, 3]) {
    const ally = standAt(field, { side: 'ally', slot, size: 100, look: 1, idle: undefined })
    expect(tamer.x).toBeGreaterThan(ally.x)
    expect(tamer.y).toBeGreaterThan(ally.y)
  }
  // A PC stage has room for it: the fight keeps the middle.
  expect(field.centre.x).toBe(385)
})

test('a phone slides the fight left for the Tamer, who keeps inside the stage and over the bars', () => {
  const field = fieldOf(368, 359)
  const idle = { frameWidth: 86, scale: 1, anchor: { x: 41, y: 122 } }
  const tamer = tamerStand(field, idle)
  expect(field.centre.x).toBe(184 - 26)
  expect(tamer.x + tamer.wide / 2).toBeLessThanOrEqual(368)
  expect(tamer.y).toBeLessThan(field.floor)
  expect(field.floor).toBe(359 - 60)
  // Still behind the last ally, and no enemy leaves by the other edge.
  const last = standAt(field, { side: 'ally', slot: 3, size: 100, look: 1, idle: undefined })
  expect(tamer.x).toBeGreaterThan(last.x)
  expect(tamer.y).toBeGreaterThan(last.y)
  const far = standAt(field, { side: 'enemy', slot: 3, size: 100, look: 1, idle: undefined })
  expect(far.x - far.wide / 2).toBeGreaterThanOrEqual(0)
  // Between the two the slide grows with what the Tamer lacks, never past its most.
  expect(fieldOf(450, 400).centre.x).toBeGreaterThan(225 - 26)
  expect(fieldOf(450, 400).centre.x).toBeLessThan(225)
})

// A band as the VS cut gives it: flat edges 200 px apart and, unless told, 400 px for the row.
const flatRow = (figures: CloseupFigure[], flip = false, wide = 400): CloseupRow => ({
  band: { width: 1000, height: 200 },
  box: { left: flip ? 1000 - wide : 0, width: wide },
  figures,
  flip,
  edges: () => ({ ceiling: 0, floor: 200 }),
})
// A drawing 50 px wide and 100 px tall in the middle of its 60 by 110 frame, toes 9 px below the
// ground point.
const drawing = (look: number): CloseupFigure => ({
  strip: { frameWidth: 60, frameHeight: 110, anchor: { x: 30, y: 96 }, scale: 1 },
  size: 100,
  look,
  body: { left: 5, right: 55, top: 5, bottom: 105 },
})

test('close-ups keep the proportions the field draws, the lowest pixel on the edge of their band', () => {
  const [row] = closeups([flatRow([drawing(1), drawing(0.5)])])
  const [large, small] = row ?? []
  expect(large?.scale).toBeCloseTo((small?.scale ?? 0) * 2)
  // The drawing's end, 105 px down the frame, lands on the band's floor.
  expect((large?.top ?? 0) + 105 * (large?.scale ?? 0)).toBeCloseTo(200)
  expect((small?.top ?? 0) + 105 * (small?.scale ?? 0)).toBeCloseTo(200)
})

test('a row of close-ups is as large as its band holds, clear of its upper edge', () => {
  // One drawing 100 px tall in a band 200 px tall, 16 px kept clear over its head.
  const [row] = closeups([flatRow([drawing(1)])])
  expect(row?.[0]?.scale).toBeCloseTo((200 - 16) / 100)
  // Three of them in 250 px run out of width first: 250 px less the margin (34 px) and two gaps
  // (12 px each), over three drawings 50 px wide.
  const [three] = closeups([flatRow([drawing(1), drawing(1), drawing(1)], false, 250)])
  expect(three?.[0]?.scale).toBeCloseTo((250 - 34 - 24) / 150)
})

test('close-ups keep one margin and one gap, whatever each frame leaves empty', () => {
  const padded: CloseupFigure = {
    ...drawing(1),
    strip: { frameWidth: 120, frameHeight: 110, anchor: { x: 90, y: 96 }, scale: 1 },
    body: { left: 65, right: 115, top: 5, bottom: 105 },
  }
  const figures = [drawing(1), padded, drawing(1)]
  const [row] = closeups([flatRow(figures)])
  const drawn = (row ?? []).map((at, index) => ({
    left: (at?.left ?? 0) + (figures[index]?.body?.left ?? 0) * (at?.scale ?? 0),
    right: (at?.left ?? 0) + (figures[index]?.body?.right ?? 0) * (at?.scale ?? 0),
  }))
  expect(drawn[0]?.left).toBeCloseTo(34)
  expect((drawn[1]?.left ?? 0) - (drawn[0]?.right ?? 0)).toBeCloseTo(12)
  expect((drawn[2]?.left ?? 0) - (drawn[1]?.right ?? 0)).toBeCloseTo(12)
  // A team facing left runs from the band's right end, its frames mirrored: the same margin there.
  const [flipped] = closeups([flatRow(figures, true)])
  const first = flipped?.[0]
  const mirroredRight =
    (first?.left ?? 0) + (60 - (figures[0]?.body?.left ?? 0)) * (first?.scale ?? 0)
  expect(mirroredRight).toBeCloseTo(400 - 34)
})

test('neither band draws its close-ups past the other by more than half', () => {
  // Alone, one drawing fits at 1.84; three in 220 px hold the other band to 1.08.
  const [alone, three] = closeups([
    flatRow([drawing(1)]),
    flatRow([drawing(1), drawing(1), drawing(1)], true, 220),
  ])
  const tight = (220 - 34 - 24) / 150
  expect(three?.[0]?.scale).toBeCloseTo(tight)
  expect(alone?.[0]?.scale).toBeCloseTo(tight * 1.5)
})

test('every species has the box of its drawing, inside its idle frame', () => {
  for (const id of Object.keys(world.species)) {
    const strip = sprites.species[id]?.se.idle
    const body = sprites.bodies[id]
    if (!strip) continue
    expect(body, id).toBeDefined()
    expect(body?.left, id).toBeGreaterThanOrEqual(0)
    expect(body?.right, id).toBeLessThanOrEqual(strip.frameWidth)
    expect(body?.right, id).toBeGreaterThan(body?.left ?? 0)
    expect(body?.top, id).toBeLessThan(strip.anchor.y)
    expect(body?.bottom, id).toBeGreaterThan(body?.top ?? 0)
    expect(body?.bottom, id).toBeLessThanOrEqual(strip.frameHeight)
  }
})
