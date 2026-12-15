import { existsSync } from 'node:fs'
import { mkdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import sharp, { type OverlayOptions, type Sharp } from 'sharp'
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
type Placed = z.infer<typeof placed>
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

/** A stretch to cut from a biome: its first stop, how many, and the step between them. */
export interface StretchPlan {
  start: readonly [number, number]
  stops: number
  step: readonly [number, number]
}

/** How the walk's art is cut; the stage that draws it has to agree (`walkFrame` in the content). */
export interface WalkCut {
  /** The widest the stage looks at the map, in its pixels. */
  width: number
  height: number
  /** How far down that look the fight's centre stands, from 0 to 1. */
  centreY: number
  /** Steps past a stretch's ends the team walks while one stretch dissolves into the next. */
  overrun: number
  /** Side of a ground tile. */
  tile: number
  /** A whole object this low lies on the ground: it is painted into the tiles, under every fighter. */
  flatBelow: number
  /**
   * Where the fighters stand from the fight's centre and the room each takes above its feet. A
   * standing object that would cover one of them at a stop is left out of the stretch.
   */
  fighters: { spots: readonly (readonly [number, number])[]; wide: number; tall: number }
}

/** A stretch as it was cut: `[column, row]` tiles and `[art, x, y, depth, left?, width?]` objects. */
export interface CutStretch {
  tiles: [number, number][]
  objects: ([number, number, number, number] | [number, number, number, number, number, number])[]
}

/**
 * The walk of one map as it was written: the art's files, by index, each stretch's cut and how
 * many objects each stretch left out for covering a fighter.
 */
export interface CutWalk {
  art: { file: string; width: number; height: number }[]
  stretches: CutStretch[]
  cleared: number[]
}

type Box = { left: number; top: number; right: number; bottom: number }

// Whether the segment from `a` to `b` touches the box (Liang-Barsky).
function crosses(a: readonly [number, number], b: readonly [number, number], box: Box): boolean {
  let enter = 0
  let leave = 1
  const clip = (delta: number, from: number, low: number, high: number) => {
    if (delta === 0) return from >= low && from <= high
    const first = (low - from) / delta
    const second = (high - from) / delta
    enter = Math.max(enter, Math.min(first, second))
    leave = Math.min(leave, Math.max(first, second))
    return enter <= leave
  }
  return (
    clip(b[0] - a[0], a[0], box.left, box.right) && clip(b[1] - a[1], a[1], box.top, box.bottom)
  )
}

/**
 * Cuts the stretches of a biome a map walks: the ground of everything the stage can show along
 * them, as square tiles named `<column>_<row>.webp` in `groundDir`, and each standing object at the
 * size the map gives it, numbered in `artDir`. Low objects are painted into the ground.
 */
export async function prepareWalk(input: {
  mapsDir: string
  biome: string
  stretches: readonly StretchPlan[]
  cut: WalkCut
  brightness?: number
  groundDir: string
  artDir: string
}): Promise<CutWalk> {
  const { cut } = input
  const folder = join(input.mapsDir, input.biome)
  const map = mapData.parse(JSON.parse(await readFile(join(folder, 'mapa.json'), 'utf8')))
  const brightness = input.brightness ?? 1
  // A few pixels more than the look itself: a blow shakes the stage.
  const pad = 24
  const reach = {
    left: cut.width / 2 + pad,
    right: cut.width / 2 + pad,
    up: cut.height * cut.centreY + pad,
    down: cut.height * (1 - cut.centreY) + pad,
  }
  // The camera looks at the fight's centre: it sees a box when it stands inside the box grown by
  // its own look, mirrored.
  const seen = (plan: StretchPlan, box: Box) => {
    const [x, y] = plan.start
    const [dx, dy] = plan.step
    const from = [x - dx * cut.overrun, y - dy * cut.overrun] as const
    const last = plan.stops - 1 + cut.overrun
    const to = [x + dx * last, y + dy * last] as const
    return crosses(from, to, {
      left: box.left - reach.right,
      right: box.right + reach.left,
      top: box.top - reach.down,
      bottom: box.bottom + reach.up,
    })
  }

  const per = map.tile / cut.tile
  if (!Number.isInteger(per))
    throw new Error(`${input.biome}: ${cut.tile} px does not divide its tiles`)
  const stretches: CutStretch[] = input.stretches.map(() => ({ tiles: [], objects: [] }))
  const wanted = new Map<string, [number, number]>()
  for (let row = 0; row < map.rows * per; row++) {
    for (let col = 0; col < map.cols * per; col++) {
      if (
        !existsSync(join(folder, 't', `${Math.floor(col / per)}_${Math.floor(row / per)}.webp`))
      ) {
        continue
      }
      const box = {
        left: col * cut.tile,
        top: row * cut.tile,
        right: (col + 1) * cut.tile,
        bottom: (row + 1) * cut.tile,
      }
      input.stretches.forEach((plan, index) => {
        if (!seen(plan, box)) return
        stretches[index]?.tiles.push([col, row])
        wanted.set(`${col}_${row}`, [col, row])
      })
    }
  }

  const flat = map.objetos
    .filter((object) => object.length === 6 && object[4] <= cut.flatBelow)
    .sort((a, b) => a[5] - b[5])
  await mkdir(input.groundDir, { recursive: true })
  const sources = new Set(
    [...wanted.values()].map(([col, row]) => `${Math.floor(col / per)}_${Math.floor(row / per)}`),
  )
  for (const source of sources) {
    const [sourceCol = 0, sourceRow = 0] = source.split('_').map(Number)
    const window = {
      biome: input.biome,
      x: sourceCol * map.tile,
      y: sourceRow * map.tile,
      width: map.tile,
      height: map.tile,
    }
    const layers: OverlayOptions[] = []
    for (const [name, x, y, width, height] of flat) {
      const left = x - window.x
      const top = y - window.y
      if (left >= map.tile || top >= map.tile || left + width <= 0 || top + height <= 0) continue
      const art = join(input.mapsDir, 'objetos', `${name}.webp`)
      if (!existsSync(art)) continue
      const buffer = await sharp(art).resize(width, height, { fit: 'fill' }).png().toBuffer()
      layers.push(...(await clipped(buffer, left, top, window)))
    }
    const whole = await sharp(await readFile(join(folder, 't', `${source}.webp`)))
      .resize(map.tile, map.tile, { fit: 'fill' })
      .composite(layers)
      .removeAlpha()
      .png()
      .toBuffer()
    for (let down = 0; down < per; down++) {
      for (let across = 0; across < per; across++) {
        const name = `${sourceCol * per + across}_${sourceRow * per + down}`
        if (!wanted.has(name)) continue
        await sharp(whole)
          .extract({
            left: across * cut.tile,
            top: down * cut.tile,
            width: cut.tile,
            height: cut.tile,
          })
          .modulate({ brightness })
          .webp({ quality: 82, effort: 5 })
          .toFile(join(input.groundDir, `${name}.webp`))
      }
    }
  }

  // Every standing object a stretch shows; the slices of a wide one share the part of its art
  // they cover between them.
  const standing = map.objetos.filter((object) => object.length === 8 || object[4] > cut.flatBelow)
  // What of an object is opaque, at the size the map draws it.
  const alphas = new Map<string, Promise<Buffer | null>>()
  const alphaOf = (object: Placed) => {
    const [name, , , width, height] = object
    const left = object.length === 8 ? object[6] : null
    const key = `${name}@${width}x${height}@${left}`
    const known = alphas.get(key)
    if (known) return known
    const read = (async () => {
      const source = join(input.mapsDir, 'objetos', `${name}.webp`)
      if (!existsSync(source)) return null
      const meta = await sharp(source).metadata()
      const whole =
        left === null
          ? sharp(source)
          : sharp(
              await sharp(source)
                .extract({ left, top: 0, width, height: meta.height ?? height })
                .toBuffer(),
            )
      return whole
        .resize(width, height, { fit: 'fill' })
        .ensureAlpha()
        .extractChannel('alpha')
        .raw()
        .toBuffer()
    })()
    alphas.set(key, read)
    return read
  }
  // A fight has to read: an object in front of a fighter at a stop, hiding more than a corner of
  // it, does not stand on that stretch. One only passed on the way still does.
  const { fighters } = cut
  const hidden = fighters.wide * fighters.tall * 0.04
  const covers = async (plan: StretchPlan, object: Placed) => {
    const [, x, y, width, height, depth] = object
    for (let stop = 0; stop < plan.stops; stop++) {
      for (const [across, down] of fighters.spots) {
        const feet = {
          x: plan.start[0] + plan.step[0] * stop + across,
          y: plan.start[1] + plan.step[1] * stop + down,
        }
        if (depth <= feet.y) continue
        const left = Math.max(x, Math.round(feet.x - fighters.wide / 2))
        const right = Math.min(x + width, Math.round(feet.x + fighters.wide / 2))
        const top = Math.max(y, Math.round(feet.y - fighters.tall))
        const bottom = Math.min(y + height, Math.round(feet.y))
        if (right <= left || bottom <= top) continue
        const alpha = await alphaOf(object)
        if (!alpha) continue
        let opaque = 0
        for (let row = top - y; row < bottom - y; row++) {
          for (let col = left - x; col < right - x; col++) {
            if ((alpha[row * width + col] ?? 0) > 96) opaque += 1
          }
        }
        if (opaque > hidden) return true
      }
    }
    return false
  }
  // A wide object goes whole or not at all: its slices share where its art begins.
  const wholeOf = (object: Placed) =>
    object.length === 8 ? `${object[0]}@${object[1] - object[6]},${object[2]},${object[4]}` : null
  const shown: Placed[][] = []
  const cleared: number[] = []
  for (const plan of input.stretches) {
    const inSight = standing.filter(([, x, y, width, height]) =>
      seen(plan, { left: x, top: y, right: x + width, bottom: y + height }),
    )
    const covering = new Set<Placed | string>()
    for (const object of inSight) {
      if (await covers(plan, object)) covering.add(wholeOf(object) ?? object)
    }
    const clear = inSight.filter((object) => !covering.has(wholeOf(object) ?? object))
    shown.push(clear)
    cleared.push(covering.size)
  }
  const spans = new Map<string, { left: number; right: number }>()
  for (const object of shown.flat()) {
    if (object.length !== 8) continue
    const key = `${object[0]}@${object[4]}`
    const span = spans.get(key) ?? { left: object[6], right: object[6] + object[3] }
    spans.set(key, {
      left: Math.min(span.left, object[6]),
      right: Math.max(span.right, object[6] + object[3]),
    })
  }

  await mkdir(input.artDir, { recursive: true })
  const art: CutWalk['art'] = []
  // A drawing and where it begins inside the object's own box.
  type Made = { id: number; left: number; top: number }
  const made = new Map<string, Made | null>()
  const drawing = async (
    key: string,
    draw: () => Promise<{
      image: Sharp
      left: number
      top: number
      width: number
      height: number
    } | null>,
  ) => {
    const known = made.get(key)
    if (known !== undefined) return known
    const drawn = await draw()
    if (!drawn) {
      made.set(key, null)
      return null
    }
    // Numbered, since some names are not safe in a URL.
    const file = `${art.length}.webp`
    await drawn.image
      .modulate({ brightness })
      .webp({ quality: 85, effort: 5 })
      .toFile(join(input.artDir, file))
    const entry = { id: art.length, left: drawn.left, top: drawn.top }
    made.set(key, entry)
    art.push({ file, width: drawn.width, height: drawn.height })
    return entry
  }
  // The box of what an object actually draws: the stage holds every pixel of a drawing, and the
  // empty margin around a tree is half of it.
  const inked = async (object: Placed) => {
    const alpha = await alphaOf(object)
    if (!alpha) return null
    const [, , , width, height] = object
    let left = width
    let top = height
    let right = -1
    let bottom = -1
    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        if ((alpha[row * width + col] ?? 0) <= 8) continue
        left = Math.min(left, col)
        right = Math.max(right, col)
        top = Math.min(top, row)
        bottom = Math.max(bottom, row)
      }
    }
    return right < 0 ? null : { left, top, width: right - left + 1, height: bottom - top + 1 }
  }
  for (const [index, objects] of shown.entries()) {
    const stretch = stretches[index]
    if (!stretch) continue
    for (const object of [...objects].sort((a, b) => a[5] - b[5])) {
      const [name, x, y, width, height, depth] = object
      const source = join(input.mapsDir, 'objetos', `${name}.webp`)
      if (!existsSync(source)) continue
      if (object.length === 6) {
        const whole = await drawing(`${name}@${width}x${height}`, async () => {
          const box = await inked(object)
          if (!box) return null
          const image = sharp(source).resize(width, height, { fit: 'fill' }).extract(box)
          return { image, ...box }
        })
        if (whole) stretch.objects.push([whole.id, x + whole.left, y + whole.top, depth])
        continue
      }
      const span = spans.get(`${name}@${height}`)
      const meta = await sharp(source).metadata()
      if (!span || span.right > (meta.width ?? 0)) continue
      const wide = span.right - span.left
      const sliced = await drawing(`${name}@${height}`, async () => ({
        image: sharp(
          await sharp(source)
            .extract({ left: span.left, top: 0, width: wide, height: meta.height ?? height })
            .toBuffer(),
        ).resize(wide, height, { fit: 'fill' }),
        left: 0,
        top: 0,
        width: wide,
        height,
      }))
      if (sliced) stretch.objects.push([sliced.id, x, y, depth, object[6] - span.left, width])
    }
  }
  return { art, stretches, cleared }
}
