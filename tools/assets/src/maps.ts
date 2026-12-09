import { existsSync } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import sharp, { type OverlayOptions } from 'sharp'
import { z } from 'zod'

// [name, x, y, width, height, depth] and, for a slice of a wide object, [..., sliceLeft, slices].
const placed = z.union([
  z.tuple([z.string(), z.number(), z.number(), z.number(), z.number(), z.number()]),
  z.tuple([
    z.string(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
  ]),
])
const mapData = z.object({
  tile: z.number(),
  cols: z.number(),
  rows: z.number(),
  objetos: z.array(placed),
})

/** A window of a biome map, in the map's own pixels. */
export interface MapWindow {
  biome: string
  x: number
  y: number
  width: number
  height: number
}

/**
 * Paints one window of a biome map from `<mapsDir>/<biome>`: the ground tiles it covers and then
 * the objects that reach into it, back to front, written as one WebP of `outputWidth` px.
 */
export async function prepareBackground(input: {
  mapsDir: string
  window: MapWindow
  brightness?: number
  outputWidth: number
  output: string
}): Promise<void> {
  const { window } = input
  const folder = join(input.mapsDir, window.biome)
  const map = mapData.parse(JSON.parse(await readFile(join(folder, 'mapa.json'), 'utf8')))
  const layers: OverlayOptions[] = []

  for (let row = 0; row < map.rows; row++) {
    for (let col = 0; col < map.cols; col++) {
      const left = col * map.tile - window.x
      const top = row * map.tile - window.y
      if (left >= window.width || top >= window.height) continue
      if (left + map.tile <= 0 || top + map.tile <= 0) continue
      const file = join(folder, 't', `${col}_${row}.webp`)
      if (!existsSync(file)) continue
      layers.push(...(await clipped(await readFile(file), left, top, window)))
    }
  }

  const objects = map.objetos
    .filter(([, x, y, width, height]) => {
      const left = x - window.x
      const top = y - window.y
      return left < window.width && top < window.height && left + width > 0 && top + height > 0
    })
    .sort((a, b) => a[5] - b[5])
  for (const object of objects) {
    const [name, x, y, width, height] = object
    const file = join(input.mapsDir, 'objetos', `${name}.webp`)
    if (!existsSync(file)) continue
    let image = sharp(file)
    if (object.length === 8) {
      // A slice: `width` px of the source starting at `sliceLeft`.
      const meta = await image.metadata()
      const sliceLeft = object[6]
      if (sliceLeft + width > (meta.width ?? 0)) continue
      image = image.extract({ left: sliceLeft, top: 0, width, height: meta.height ?? height })
    }
    const buffer = await image.resize(width, height, { fit: 'fill' }).png().toBuffer()
    layers.push(...(await clipped(buffer, x - window.x, y - window.y, window)))
  }

  await mkdir(dirname(input.output), { recursive: true })
  const canvas = await sharp({
    create: {
      width: window.width,
      height: window.height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    },
  })
    .composite(layers)
    .png()
    .toBuffer()
  await sharp(canvas)
    .resize(input.outputWidth)
    .modulate({ brightness: input.brightness ?? 1 })
    .removeAlpha()
    .webp({ quality: 82, effort: 5 })
    .toFile(input.output)
}

// sharp refuses overlays that leave the canvas, so each one is cut to the window first.
async function clipped(
  buffer: Buffer,
  left: number,
  top: number,
  window: MapWindow,
): Promise<OverlayOptions[]> {
  const meta = await sharp(buffer).metadata()
  const width = meta.width ?? 0
  const height = meta.height ?? 0
  const cutLeft = Math.max(0, -left)
  const cutTop = Math.max(0, -top)
  const keepWidth = Math.min(width - cutLeft, window.width - Math.max(0, left))
  const keepHeight = Math.min(height - cutTop, window.height - Math.max(0, top))
  if (keepWidth <= 0 || keepHeight <= 0) return []
  const input = await sharp(buffer)
    .extract({ left: cutLeft, top: cutTop, width: keepWidth, height: keepHeight })
    .png()
    .toBuffer()
  return [{ input, left: Math.max(0, left), top: Math.max(0, top) }]
}
