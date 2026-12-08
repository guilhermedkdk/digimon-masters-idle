import { expect, test } from 'vitest'
import { alphaBounds, pickFrames, thinnedFps, unionOf } from '../src/frames'

// A 6×4 RGBA image, transparent except where `opaque` says.
function image(opaque: [number, number][]) {
  const pixels = new Uint8Array(6 * 4 * 4)
  for (const [x, y] of opaque) pixels[(y * 6 + x) * 4 + 3] = 255
  return pixels
}

test('alpha bounds find the drawn pixels inside a cell, in sheet coordinates', () => {
  const pixels = image([
    [4, 1],
    [5, 2],
    [1, 1],
  ])

  expect(alphaBounds(pixels, 6, { left: 3, top: 0, width: 3, height: 4 })).toEqual({
    left: 4,
    top: 1,
    width: 2,
    height: 2,
  })
  expect(alphaBounds(pixels, 6, { left: 0, top: 2, width: 3, height: 2 })).toBeNull()
})

test('the union holds every box', () => {
  expect(
    unionOf([
      { left: 2, top: 5, width: 3, height: 1 },
      { left: 0, top: 6, width: 1, height: 4 },
    ]),
  ).toEqual({ left: 0, top: 5, width: 5, height: 5 })
  expect(unionOf([])).toBeNull()
})

test('frames are thinned evenly and kept whole when few', () => {
  expect(pickFrames(16, 8)).toEqual([0, 2, 4, 6, 8, 10, 12, 14])
  expect(pickFrames(20, 8)).toEqual([0, 2, 5, 7, 10, 12, 15, 17])
  expect(pickFrames(5, 8)).toEqual([0, 1, 2, 3, 4])
})

test('a thinned loop slows its fps to keep its duration', () => {
  // 8 frames at 8 fps last 1 s; 5 of them last 1 s at 5 fps.
  expect(thinnedFps(8, 5, 8)).toBe(5)
  // 48 frames at 30 fps last 1.6 s; 7 of them last 1.6 s at 4.38 fps.
  expect(thinnedFps(30, 7, 48)).toBe(4.38)
})
