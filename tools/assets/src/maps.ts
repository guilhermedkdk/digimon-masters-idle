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

// One axis at a time: the square laid over itself shifted half its size along `axis`. The shifted
// copy joins at the edges and has its seam down the middle, where the original shows whole; a soft
// ramp between them runs the full length of the seam, so no trace of it is left.
function seamless(image: Buffer, size: number, axis: 'x' | 'y'): Buffer {
  const out = Buffer.alloc(size * size * 3)
  const half = size / 2
  // The share of the half side, from the edge in, over which the shifted copy hands over.
  const fade = 0.5
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const along = axis === 'x' ? x : y
      const t = Math.min(1, Math.min(along, size - 1 - along) / (half * fade))
      const own = t * t * (3 - 2 * t)
      const sx = axis === 'x' ? (x + half) % size : x
      const sy = axis === 'y' ? (y + half) % size : y
      const at = (y * size + x) * 3
      const shifted = (sy * size + sx) * 3
      for (let channel = 0; channel < 3; channel++) {
        out[at + channel] = Math.round(
          (image[at + channel] ?? 0) * own + (image[shifted + channel] ?? 0) * (1 - own),
        )
      }
    }
  }
  return out
}

/**
 * A square of a biome's ground that joins itself on every side, for the endless walk between
 * battles: the ground tiles of `<x, y, size>` with no objects, made seamless across, then down.
 */
export async function prepareGround(input: {
  mapsDir: string
  biome: string
  x: number
  y: number
  size: number
  brightness?: number
  output: string
}): Promise<void> {
  const { size } = input
  const folder = join(input.mapsDir, input.biome)
  const map = mapData.parse(JSON.parse(await readFile(join(folder, 'mapa.json'), 'utf8')))
  const window = { biome: input.biome, x: input.x, y: input.y, width: size, height: size }
  const layers: OverlayOptions[] = []
  for (let row = 0; row < map.rows; row++) {
    for (let col = 0; col < map.cols; col++) {
      const left = col * map.tile - window.x
      const top = row * map.tile - window.y
      if (left >= size || top >= size || left + map.tile <= 0 || top + map.tile <= 0) continue
      const file = join(folder, 't', `${col}_${row}.webp`)
      if (!existsSync(file)) continue
      layers.push(...(await clipped(await readFile(file), left, top, window)))
    }
  }
  const ground = await sharp({
    create: { width: size, height: size, channels: 3, background: { r: 0, g: 0, b: 0 } },
  })
    .composite(layers)
    .removeAlpha()
    .raw()
    .toBuffer()

  const joined = seamless(seamless(ground, size, 'x'), size, 'y')
  await mkdir(dirname(input.output), { recursive: true })
  await sharp(joined, { raw: { width: size, height: size, channels: 3 } })
    .modulate({ brightness: input.brightness ?? 1 })
    .webp({ quality: 82, effort: 5 })
    .toFile(input.output)
}

/** One object of a biome, drawn at its size in the map, for the edges of the endless walk. */
export interface Decor {
  file: string
  width: number
  height: number
}

/**
 * The named objects, each written at the size the biome's map draws it (the first whole placement
 * no larger than `maxSize`) or, if the biome never places it, at its own size up to `foreignMax`
 * and recoloured to `tint` if one is given: the trees, rocks and crystals the walk passes by.
 */
export async function prepareDecor(input: {
  mapsDir: string
  biome: string
  names: readonly string[]
  maxSize: number
  foreignMax: number
  tint?: string
  brightness?: number
  outputDir: string
  prefix: string
}): Promise<Decor[]> {
  const folder = join(input.mapsDir, input.biome)
  const map = mapData.parse(JSON.parse(await readFile(join(folder, 'mapa.json'), 'utf8')))
  await mkdir(input.outputDir, { recursive: true })
  const decor: Decor[] = []
  for (const [index, name] of input.names.entries()) {
    const placed = map.objetos.find(
      (object) =>
        object[0] === name &&
        object.length === 6 &&
        object[3] <= input.maxSize &&
        object[4] <= input.maxSize,
    )
    // An object the biome never places keeps its own size, shrunk to fit the cap.
    const own = await sharp(join(input.mapsDir, 'objetos', `${name}.webp`)).metadata()
    const fit = Math.min(1, input.foreignMax / Math.max(own.width ?? 1, own.height ?? 1))
    const width = placed ? placed[3] : Math.round((own.width ?? 0) * fit)
    const height = placed ? placed[4] : Math.round((own.height ?? 0) * fit)
    // Numbered, since some names are not safe in a URL.
    const file = `${input.prefix}-decor-${index}.webp`
    const source = join(input.mapsDir, 'objetos', `${name}.webp`)
    // An object from another biome takes on this one's tone, so it does not stand out.
    const art =
      input.tint && !placed
        ? sharp(await sharp(source).modulate({ saturation: 0.2 }).tint(input.tint).toBuffer())
        : sharp(source)
    await art
      .resize(width, height, { fit: 'fill' })
      .modulate({ brightness: input.brightness ?? 1 })
      .webp({ quality: 85, effort: 5 })
      .toFile(join(input.outputDir, file))
    decor.push({ file, width, height })
  }
  return decor
}
