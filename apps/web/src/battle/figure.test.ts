import { expect, test } from 'vitest'
import { driftOf } from './figure'

// An action cut frame by frame: it opens standing, 20 px wide and 40 tall, in a 100 × 60 frame.
const strip = {
  trim: [
    { x: 0, left: 40, top: 10, width: 20, height: 40 },
    { x: 20, left: 70, top: 6, width: 24, height: 60 },
    { x: 44, left: 6, top: 0, width: 24, height: 34 },
    { x: 68, left: 28, top: 0, width: 24, height: 20 },
  ],
}

test('the standing shadow follows a lunge along the diagonal, down the stage or up it', () => {
  // Facing the camera, the second frame reaches 32 px right: 16 px down the stage, its claws there.
  expect(driftOf(strip, { x: 70, y: 6, width: 24, height: 60 })).toEqual({
    across: 32,
    along: 16,
    up: 0,
  })
  // Facing away, the third goes 32 px left and its lowest pixel 16 px up: still on the ground.
  expect(driftOf(strip, { x: 6, y: 0, width: 24, height: 34 })).toEqual({
    across: -32,
    along: -16,
    up: 0,
  })
})

test('a drawing that leaps leaves its shadow on the ground', () => {
  // The fourth frame went 10 px left, 5 px up the stage, and ends 30 px above where it stood.
  expect(driftOf(strip, { x: 28, y: 0, width: 24, height: 20 })).toEqual({
    across: -10,
    along: -5,
    up: 25,
  })
})

test('a strip of whole frames stands still', () => {
  expect(driftOf({}, null)).toEqual({ across: 0, along: 0, up: 0 })
  expect(driftOf(strip, null)).toEqual({ across: 0, along: 0, up: 0 })
})
