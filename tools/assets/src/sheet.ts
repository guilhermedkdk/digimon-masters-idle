import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import sharp from 'sharp'
import { alphaBounds, type Box, unionOf } from './frames'

// Without the cache, sharp lets go of every file at once; on Windows a cached file stays locked.
sharp.cache(false)

const MAX_TEXTURE = 4096
// Full alpha precision: lossy alpha is what frays the outline once the sprite is magnified.
const WEBP = { quality: 92, alphaQuality: 100, smartSubsample: true, effort: 6 } as const

/** Where one trimmed frame sits in the file and inside the full frame. */
export interface FrameTrim {
  /** Left edge in the file; every trimmed frame starts at the file's top. */
  x: number
  left: number
  top: number
  width: number
  height: number
}

/** One prepared animation: a horizontal strip of frames and where it stands on the ground. */
export interface Strip {
  frameWidth: number
  frameHeight: number
  frames: number
  fps: number
  /** The ground point, in pixels from the frame's top-left corner. */
  anchor: { x: number; y: number }
  /** Memory once decoded on the GPU: width × height × 4 bytes. */
  bytes: number
  /** The share of the original resolution kept. */
  scale: number
  /** Present when each frame was cut to its own drawing instead of the box all of them share. */
  trim?: FrameTrim[]
}

/** A frame taken from another direction than the cut's own column. */
export interface SheetCell {
  column: number
  row: number
}

/**
 * Where to cut one direction of a sheet whose columns are directions and rows are frames. A frame
 * given as a cell comes from its own column, so a strip can turn through the directions.
 */
export interface SheetCut {
  source: string
  columns: number
  rows: number
  column: number
  frames: readonly (number | SheetCell)[]
}

interface Cut {
  data: Buffer
  width: number
  height: number
  cellWidth: number
  cellHeight: number
  cells: Box[]
  // The box every frame shares, relative to its cell.
  box: Box
}

async function cut(input: SheetCut): Promise<Cut> {
  const { data, info } = await sharp(input.source)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const cellWidth = Math.floor(info.width / input.columns)
  const cellHeight = Math.floor(info.height / input.rows)
  const cells = input.frames.map((frame) => {
    const { column, row } = typeof frame === 'number' ? { column: input.column, row: frame } : frame
    return { left: column * cellWidth, top: row * cellHeight, width: cellWidth, height: cellHeight }
  })
  const relative = cells.flatMap((cell): Box[] => {
    const bounds = alphaBounds(data, info.width, cell)
    return bounds ? [{ ...bounds, left: bounds.left - cell.left, top: bounds.top - cell.top }] : []
  })
  const box = unionOf(relative) ?? { left: 0, top: 0, width: 1, height: 1 }
  return { data, width: info.width, height: info.height, cellWidth, cellHeight, cells, box }
}

async function writeStrip(frames: Buffer[], width: number, height: number, output: string) {
  // Many phones refuse WebGL textures wider than this; fail here instead of on the site.
  if (width * frames.length > MAX_TEXTURE) {
    throw new Error(`${output} would be ${width * frames.length} px wide`)
  }
  await mkdir(dirname(output), { recursive: true })
  await sharp({
    create: {
      width: width * frames.length,
      height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(frames.map((frame, index) => ({ input: frame, left: index * width, top: 0 })))
    .webp(WEBP)
    .toFile(output)
}

// The dark rim other games draw around their sprites: it hides the stair-steps a magnified
// outline would show. One art pixel wide, softened, so it reads as ink and not as a border.
const OUTLINE = { width: 1, blur: 0.5, color: { r: 24, g: 16, b: 12 } }
// Room around each frame for the rim and its softening.
const OUTLINE_PAD = 2

async function outlined(frame: Buffer): Promise<Buffer> {
  const padded = await sharp(frame)
    .extend({
      top: OUTLINE_PAD,
      bottom: OUTLINE_PAD,
      left: OUTLINE_PAD,
      right: OUTLINE_PAD,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer()
  const { width = 1, height = 1 } = await sharp(padded).metadata()
  const alpha = await sharp(padded).extractChannel('alpha').png().toBuffer()
  // sharp's erode grows the light parts of a mask, which here is the drawing.
  const grown = await sharp(alpha).erode(OUTLINE.width).blur(OUTLINE.blur).png().toBuffer()
  const rim = await sharp({ create: { width, height, channels: 3, background: OUTLINE.color } })
    .joinChannel(grown)
    .png()
    .toBuffer()
  return sharp(rim)
    .composite([{ input: padded }])
    .png()
    .toBuffer()
}

/**
 * Cuts one direction of a sheet, crops every frame to the box all of them share, scales it and
 * writes the frames side by side as WebP. The anchor sits at the cell's horizontal centre and at
 * `footY` (cell pixels), or at the bottom of the drawing when nothing says where the ground is. With
 * `outline`, every frame gets a dark rim. With `trim`, each frame keeps only its own drawing and
 * `trim` says where it sits in the full frame: a lunge or a fall then stops paying for the space
 * its other frames cover.
 */
export async function prepareStrip(
  input: SheetCut & {
    fps: number
    footY: number | null
    scale: number
    outline?: boolean
    trim?: boolean
    output: string
  },
): Promise<Strip> {
  const sheet = await cut(input)
  const { box } = sheet
  const { scale } = input
  const pad = input.outline ? OUTLINE_PAD : 0
  const scaledWidth = Math.max(1, Math.round(box.width * scale))
  const scaledHeight = Math.max(1, Math.round(box.height * scale))
  const frameWidth = scaledWidth + pad * 2
  const frameHeight = scaledHeight + pad * 2
  const raw = { raw: { width: sheet.width, height: sheet.height, channels: 4 as const } }
  const footY = input.footY ?? box.top + box.height
  const shared = {
    frameWidth,
    frameHeight,
    frames: sheet.cells.length,
    fps: input.fps,
    anchor: {
      x: Math.round((sheet.cellWidth / 2 - box.left) * scale) + pad,
      y: Math.round((footY - box.top) * scale) + pad,
    },
    scale,
  }

  // Every frame whole: the shared box, scaled, with its rim.
  const wholes = await Promise.all(
    sheet.cells.map(async (cell) => {
      const frame = await sharp(sheet.data, raw)
        .extract({
          left: cell.left + box.left,
          top: cell.top + box.top,
          width: box.width,
          height: box.height,
        })
        .resize(scaledWidth, scaledHeight, { fit: 'fill' })
        .png()
        .toBuffer()
      return input.outline ? outlined(frame) : frame
    }),
  )

  if (!input.trim) {
    await writeStrip(wholes, frameWidth, frameHeight, input.output)
    return { ...shared, bytes: frameWidth * wholes.length * frameHeight * 4 }
  }

  const pieces = await Promise.all(
    wholes.map(async (whole) => {
      const { data, info } = await sharp(whole).raw().toBuffer({ resolveWithObject: true })
      const own = alphaBounds(data, info.width, {
        left: 0,
        top: 0,
        width: info.width,
        height: info.height,
      }) ?? { left: 0, top: 0, width: 1, height: 1 }
      return { own, buffer: await sharp(whole).extract(own).png().toBuffer() }
    }),
  )
  const height = Math.max(...pieces.map(({ own }) => own.height))
  const placed: FrameTrim[] = []
  let x = 0
  for (const { own } of pieces) {
    placed.push({ x, left: own.left, top: own.top, width: own.width, height: own.height })
    x += own.width
  }
  if (x > MAX_TEXTURE) throw new Error(`${input.output} would be ${x} px wide`)
  await mkdir(dirname(input.output), { recursive: true })
  await sharp({
    create: { width: x, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(
      pieces.map(({ buffer }, index) => ({ input: buffer, left: placed[index]?.x ?? 0, top: 0 })),
    )
    .webp(WEBP)
    .toFile(input.output)
  return { ...shared, bytes: x * height * 4, trim: placed }
}

/** The artist's shadows of a sheet: one cell for each cell of the body, lying over it at `rect`. */
export interface ShadowSheet {
  source: string
  /** Where a shadow cell lies over the body's cell, in shares of that cell: x, y, width, height. */
  rect: readonly [number, number, number, number]
}

/** The prepared shadows of a strip, frame for frame. */
export interface Shadow {
  frameWidth: number
  frameHeight: number
  /** The strip's ground point, in pixels from the shadow frame's top-left corner. */
  anchor: { x: number; y: number }
  bytes: number
  scale: number
}

// The ground starts where the shadow's bulk does: the lowest row that holds this share of the
// heaviest one. A tail or a ribbon casts a thin shadow further down and never becomes the feet.
const GROUND_SHARE = 1 / 3

/**
 * The ground line of one direction of a sheet, read off its shadows: `ground` in the body's cell
 * pixels, and `reach`, how far below it the drawing's lowest pixel goes. The pack has no foot line
 * of its own; a sheet that says one (`pe`) means the lowest pixel of its first frame.
 */
export async function measureGround(
  body: SheetCut,
  shadow: ShadowSheet,
): Promise<{ ground: number; reach: number }> {
  const drawing = await cut(body)
  const cast = await cut({ ...body, source: shadow.source })
  const rows = new Float64Array(cast.cellHeight)
  for (const cell of cast.cells) {
    for (let y = 0; y < cell.height; y++) {
      for (let x = 0; x < cell.width; x++) {
        rows[y] =
          (rows[y] ?? 0) + (cast.data[((cell.top + y) * cast.width + cell.left + x) * 4 + 3] ?? 0)
      }
    }
  }
  // Three rows at a time, so one stray row neither sets the heaviest nor the lowest.
  const smooth = Array.from(
    rows,
    (row, index) => ((rows[index - 1] ?? 0) + row + (rows[index + 1] ?? 0)) / 3,
  )
  const heaviest = Math.max(...smooth)
  if (heaviest <= 0) throw new Error(`${shadow.source} casts no shadow in column ${body.column}`)
  const base = smooth.findLastIndex((row) => row >= heaviest * GROUND_SHARE)
  const [, top, , tall] = shadow.rect
  const ground = Math.round((top + ((base + 0.5) / cast.cellHeight) * tall) * drawing.cellHeight)
  return { ground, reach: drawing.box.top + drawing.box.height - ground }
}

/**
 * Cuts the shadows of the frames `body` names, crops them to the box they share and writes them
 * side by side, black on clear. They keep at most `scale` of the art's resolution and never more
 * than their own sheet has; the anchor is the body's ground point, so both land on one spot.
 */
export async function prepareShadow(input: {
  body: SheetCut
  shadow: ShadowSheet
  /** The ground line, in the body's cell pixels. */
  ground: number
  scale: number
  output: string
}): Promise<Shadow> {
  const { body, shadow } = input
  const { width = 0, height = 0 } = await sharp(body.source).metadata()
  const cellWidth = Math.floor(width / body.columns)
  const cellHeight = Math.floor(height / body.rows)
  const cast = await cut({ ...body, source: shadow.source })
  const { box } = cast
  const [left, top, wide, tall] = shadow.rect
  // Art pixels a shadow pixel covers.
  const stretchX = (wide * cellWidth) / cast.cellWidth
  const stretchY = (tall * cellHeight) / cast.cellHeight
  const scale = Math.min(input.scale, 1 / stretchX, 1 / stretchY)
  const frameWidth = Math.max(1, Math.round(box.width * stretchX * scale))
  const frameHeight = Math.max(1, Math.round(box.height * stretchY * scale))
  const raw = { raw: { width: cast.width, height: cast.height, channels: 4 as const } }
  const frames = await Promise.all(
    cast.cells.map(async (cell) => {
      const alpha = await sharp(cast.data, raw)
        .extract({
          left: cell.left + box.left,
          top: cell.top + box.top,
          width: box.width,
          height: box.height,
        })
        .resize(frameWidth, frameHeight, { fit: 'fill' })
        .extractChannel('alpha')
        .png()
        .toBuffer()
      return sharp({
        create: {
          width: frameWidth,
          height: frameHeight,
          channels: 3,
          background: { r: 0, g: 0, b: 0 },
        },
      })
        .joinChannel(alpha)
        .png()
        .toBuffer()
    }),
  )
  await writeStrip(frames, frameWidth, frameHeight, input.output)
  return {
    frameWidth,
    frameHeight,
    anchor: {
      x: Math.round((cellWidth / 2 - (left * cellWidth + box.left * stretchX)) * scale),
      y: Math.round((input.ground - (top * cellHeight + box.top * stretchY)) * scale),
    },
    bytes: frameWidth * frames.length * frameHeight * 4,
    scale,
  }
}

/**
 * A combat effect: `frames` cells of `cellWidth` × `cellHeight` read left to right, top to bottom
 * from a sheet `columns` wide, trimmed to the box they share and written as one strip.
 */
export async function prepareEffect(input: {
  source: string
  cellWidth: number
  cellHeight: number
  columns: number
  frames: readonly number[]
  output: string
}): Promise<Pick<Strip, 'frameWidth' | 'frameHeight' | 'frames' | 'bytes'>> {
  const { data, info } = await sharp(input.source)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const cells = input.frames.map((index) => ({
    left: (index % input.columns) * input.cellWidth,
    top: Math.floor(index / input.columns) * input.cellHeight,
    width: input.cellWidth,
    height: input.cellHeight,
  }))
  // Trimmed symmetrically, so the effect stays centred on the cell's middle.
  const bounds = unionOf(
    cells.flatMap((cell): Box[] => {
      const found = alphaBounds(data, info.width, cell)
      return found ? [{ ...found, left: found.left - cell.left, top: found.top - cell.top }] : []
    }),
  ) ?? { left: 0, top: 0, width: input.cellWidth, height: input.cellHeight }
  const marginX = Math.min(bounds.left, input.cellWidth - bounds.left - bounds.width)
  const marginY = Math.min(bounds.top, input.cellHeight - bounds.top - bounds.height)
  const box = {
    left: marginX,
    top: marginY,
    width: input.cellWidth - marginX * 2,
    height: input.cellHeight - marginY * 2,
  }
  const frames = await Promise.all(
    cells.map((cell) =>
      sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
        .extract({
          left: cell.left + box.left,
          top: cell.top + box.top,
          width: box.width,
          height: box.height,
        })
        .png()
        .toBuffer(),
    ),
  )
  await writeStrip(frames, box.width, box.height, input.output)
  return {
    frameWidth: box.width,
    frameHeight: box.height,
    frames: frames.length,
    bytes: box.width * frames.length * box.height * 4,
  }
}
