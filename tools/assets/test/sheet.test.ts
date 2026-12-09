import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { prepareStrip } from '../src/sheet'

let folder: string

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'dmi-assets-'))
})

afterEach(async () => {
  await rm(folder, { recursive: true, force: true })
})

// A sheet of 3 directions (columns) × 2 frames (rows), cells of 20×20 px. The middle column has
// a block that moves between frames; the first column has a block that must be ignored.
async function sheet(): Promise<string> {
  const block = (width: number, height: number, color: { r: number; g: number; b: number }) =>
    sharp({ create: { width, height, channels: 4, background: { ...color, alpha: 1 } } })
      .png()
      .toBuffer()
  const file = join(folder, 'sheet.png')
  await sharp({
    create: { width: 60, height: 40, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: await block(8, 10, { r: 255, g: 0, b: 0 }), left: 20 + 4, top: 6 },
      { input: await block(8, 10, { r: 255, g: 0, b: 0 }), left: 20 + 6, top: 20 + 8 },
      { input: await block(18, 18, { r: 0, g: 0, b: 255 }), left: 1, top: 1 },
    ])
    .png()
    .toFile(file)
  return file
}

test('one direction is cropped to the box its frames share, scaled and laid side by side', async () => {
  const output = join(folder, 'out', 'strip.webp')
  const strip = await prepareStrip({
    source: await sheet(),
    columns: 3,
    rows: 2,
    column: 1,
    frames: [0, 1],
    fps: 10,
    footY: null,
    scale: 0.5,
    output,
  })

  // The blocks span x 4..14 and y 6..18 of the cell: 10 × 12, halved to 5 × 6.
  expect(strip).toEqual({
    frameWidth: 5,
    frameHeight: 6,
    frames: 2,
    fps: 10,
    anchor: { x: 3, y: 6 },
    bytes: 10 * 6 * 4,
    scale: 0.5,
  })
  const written = await sharp(output).metadata()
  expect([written.format, written.width, written.height]).toEqual(['webp', 10, 6])
})

test('the sheet foot line sets the anchor when it is known', async () => {
  const strip = await prepareStrip({
    source: await sheet(),
    columns: 3,
    rows: 2,
    column: 1,
    frames: [0, 1],
    fps: 10,
    footY: 16,
    scale: 0.5,
    output: join(folder, 'strip.webp'),
  })

  expect(strip.anchor).toEqual({ x: 3, y: 5 })
})

test('trimmed, each frame keeps only its drawing and says where it sits in the shared box', async () => {
  const output = join(folder, 'trimmed.webp')
  const strip = await prepareStrip({
    source: await sheet(),
    columns: 3,
    rows: 2,
    column: 1,
    frames: [0, 1],
    fps: 10,
    footY: null,
    scale: 1,
    trim: true,
    output,
  })

  // The shared box is 10 × 12 from (4, 6); each 8 × 10 block sits at its corner of it.
  expect(strip).toMatchObject({ frameWidth: 10, frameHeight: 12, anchor: { x: 6, y: 12 } })
  expect(strip.trim).toEqual([
    { x: 0, left: 0, top: 0, width: 8, height: 10 },
    { x: 8, left: 2, top: 2, width: 8, height: 10 },
  ])
  expect(strip.bytes).toBe(16 * 10 * 4)
  const written = await sharp(output).metadata()
  expect([written.width, written.height]).toEqual([16, 10])
})

test('an outline rims every frame and moves the anchor with the room it adds', async () => {
  const output = join(folder, 'outlined.webp')
  const strip = await prepareStrip({
    source: await sheet(),
    columns: 3,
    rows: 2,
    column: 1,
    frames: [0, 1],
    fps: 10,
    footY: null,
    scale: 1,
    outline: true,
    output,
  })

  // The 10 × 12 box gains 2 px on each side; the feet move with it.
  expect(strip).toMatchObject({ frameWidth: 14, frameHeight: 16, anchor: { x: 8, y: 14 } })
  // The rim is dark and opaque right outside the drawing: x 2 + 8, y 2 + 5 of the first frame.
  const { data, info } = await sharp(output).raw().toBuffer({ resolveWithObject: true })
  const at = (x: number, y: number) =>
    data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 4)
  const [r, g, b, a] = at(10, 7)
  expect(a).toBeGreaterThan(200)
  expect(Math.max(r ?? 0, g ?? 0, b ?? 0)).toBeLessThan(60)
})
