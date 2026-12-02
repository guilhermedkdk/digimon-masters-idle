import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import sharp from 'sharp'
import { alphaBounds, type Box, unionOf } from './frames'

// Without the cache, sharp lets go of every file at once; on Windows a cached file stays locked.
sharp.cache(false)

const MAX_TEXTURE = 4096

/** One prepared animation: a horizontal strip of equal frames and where the feet stand. */
export interface Strip {
  frameWidth: number
  frameHeight: number
  frames: number
  fps: number
  /** The feet, in pixels from the frame's top-left corner. */
  anchor: { x: number; y: number }
  /** Memory once decoded on the GPU: width × height × 4 bytes. */
  bytes: number
}

/**
 * Cuts one direction of a sheet (columns are directions, rows are frames), crops every frame to
 * the box all of them share, scales it and writes the frames side by side as WebP. The anchor
 * sits at the cell's horizontal centre and at `footY` (cell pixels), or at the bottom of the
 * drawing when the sheet does not say.
 */
export async function prepareStrip(input: {
  source: string
  columns: number
  rows: number
  column: number
  frames: readonly number[]
  fps: number
  footY: number | null
  scale: number
  output: string
}): Promise<Strip> {
  const { data, info } = await sharp(input.source)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const cellWidth = Math.floor(info.width / input.columns)
  const cellHeight = Math.floor(info.height / input.rows)
  const cells = input.frames.map((row) => ({
    left: input.column * cellWidth,
    top: row * cellHeight,
    width: cellWidth,
    height: cellHeight,
  }))

  // Every frame is cropped to the same box, relative to its cell, so the feet never jump.
  const relative = cells.flatMap((cell): Box[] => {
    const bounds = alphaBounds(data, info.width, cell)
    return bounds ? [{ ...bounds, left: bounds.left - cell.left, top: bounds.top - cell.top }] : []
  })
  const box = unionOf(relative) ?? { left: 0, top: 0, width: 1, height: 1 }

  const frameWidth = Math.max(1, Math.round(box.width * input.scale))
  const frameHeight = Math.max(1, Math.round(box.height * input.scale))
  // Many phones refuse WebGL textures wider than this; fail here instead of on the site.
  if (frameWidth * cells.length > MAX_TEXTURE) {
    throw new Error(`${input.output} would be ${frameWidth * cells.length} px wide`)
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
        .resize(frameWidth, frameHeight, { fit: 'fill' })
        .png()
        .toBuffer(),
    ),
  )

  await mkdir(dirname(input.output), { recursive: true })
  await sharp({
    create: {
      width: frameWidth * frames.length,
      height: frameHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(frames.map((frame, index) => ({ input: frame, left: index * frameWidth, top: 0 })))
    .webp({ quality: 85, alphaQuality: 90, effort: 5 })
    .toFile(input.output)

  const footY = input.footY ?? box.top + box.height
  return {
    frameWidth,
    frameHeight,
    frames: frames.length,
    fps: input.fps,
    anchor: {
      x: Math.round((cellWidth / 2 - box.left) * input.scale),
      y: Math.round((footY - box.top) * input.scale),
    },
    bytes: frameWidth * frames.length * frameHeight * 4,
  }
}
