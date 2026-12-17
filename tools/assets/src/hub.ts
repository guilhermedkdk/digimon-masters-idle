import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { type HubManifest, type HubObject, hub, hubNpcArt, type SpriteStrip } from '@dmi/content'
import sharp, { type OverlayOptions } from 'sharp'
import { z } from 'zod'
import { alphaBounds, pickFrames, thinnedFps, unionOf } from './frames'
import { prepareStrip, type Strip } from './sheet'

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
const cityData = z.object({
  largura: z.number(),
  altura: z.number(),
  tile: z.number(),
  cols: z.number(),
  rows: z.number(),
  celula: z.tuple([z.number(), z.number()]),
  linhas: z.array(z.string()),
  objetos: z.array(placed),
})

const TAMER_COLUMNS = 8
const TAMER_ROWS = 16
const TAMER_IDLE_ROWS = 8
// Breathing reads the same on half the frames; the run keeps all of them.
const IDLE_KEPT = 4
const IDLE_FPS = 8
const RUN_FPS = 12
// The sheet's column for each facing, clockwise from east.
const FACING_COLUMNS = [1, 5, 2, 6, 3, 7, 0, 4]
const NPC_FPS = 7
const GROUND_WEBP = { quality: 84, effort: 5 } as const

/**
 * Prepares the Hub into `<publicDir>/hub/` from `assets/`: the city's ground in one image, each
 * object's art once, the walk grid, a strip per facing for every Tamer and an idle strip per NPC,
 * and returns the manifest that lists them.
 */
export async function prepareHub(input: {
  assetsDir: string
  publicDir: string
  tamerArt: Readonly<Record<string, string>>
}): Promise<HubManifest> {
  const out = join(input.publicDir, 'hub')
  await rm(out, { recursive: true, force: true })
  await mkdir(join(out, 'objects'), { recursive: true })

  const folder = join(input.assetsDir, 'mapas', hub.map)
  const city = cityData.parse(JSON.parse(await readFile(join(folder, 'mapa.json'), 'utf8')))

  const tiles: OverlayOptions[] = []
  for (let row = 0; row < city.rows; row++) {
    for (let col = 0; col < city.cols; col++) {
      const left = col * city.tile
      const top = row * city.tile
      const width = Math.min(city.tile, city.largura - left)
      const height = Math.min(city.tile, city.altura - top)
      if (width <= 0 || height <= 0) continue
      const tile = join(folder, 't', `${col}_${row}.webp`)
      const input = await sharp(tile).extract({ left: 0, top: 0, width, height }).png().toBuffer()
      tiles.push({ input, left, top })
    }
  }
  await sharp({
    create: { width: city.largura, height: city.altura, channels: 3, background: '#000' },
  })
    .composite(tiles)
    .webp(GROUND_WEBP)
    .toFile(join(out, 'ground.webp'))

  const art: HubManifest['art'] = []
  const artIndex = new Map<string, number>()
  const objects: HubObject[] = []
  for (const object of city.objetos) {
    const [name, x, y, width, height, depth] = object
    let index = artIndex.get(name)
    if (index === undefined) {
      const source = join(input.assetsDir, 'mapas', 'objetos', `${name}.webp`)
      const meta = await sharp(source).metadata()
      const file = `objects/${art.length}.webp`
      await copyFile(source, join(out, file))
      index = art.length
      art.push({
        file: `/hub/${file}`,
        width: meta.width ?? 0,
        height: meta.height ?? 0,
        bytes: (meta.width ?? 0) * (meta.height ?? 0) * 4,
      })
      artIndex.set(name, index)
    }
    const sliceLeft = object.length === 8 ? object[6] : undefined
    // A slice past the art's edge is a leftover of the editor: nothing to show.
    if (sliceLeft !== undefined && sliceLeft + width > (art[index]?.width ?? 0)) continue
    objects.push({
      art: index,
      x,
      y,
      width,
      height,
      depth,
      ...(sliceLeft === undefined ? {} : { sliceLeft }),
    })
  }
  objects.sort((a, b) => a.depth - b.depth)

  const tamers: HubManifest['tamers'] = {}
  for (const [id, sheetArt] of Object.entries(input.tamerArt)) {
    const source = join(input.assetsDir, 'img', 'tamer', `${sheetArt}.png`)
    const feet = await idleFeet(source, TAMER_COLUMNS, TAMER_ROWS, TAMER_IDLE_ROWS)
    const idle = pickFrames(TAMER_IDLE_ROWS, IDLE_KEPT)
    const run = Array.from(
      { length: TAMER_ROWS - TAMER_IDLE_ROWS },
      (_, index) => TAMER_IDLE_ROWS + index,
    )
    const facings: SpriteStrip[] = []
    for (const [facing, column] of FACING_COLUMNS.entries()) {
      const file = `tamers/${id}-${facing}.webp`
      const strip = await prepareStrip({
        source,
        columns: TAMER_COLUMNS,
        rows: TAMER_ROWS,
        column,
        frames: [...idle, ...run],
        fps: IDLE_FPS,
        footY: feet[column] ?? null,
        scale: 1,
        outline: true,
        output: join(out, file),
      })
      facings.push(toManifest(`/hub/${file}`, strip))
    }
    tamers[id] = {
      facings,
      idle: {
        first: 0,
        count: idle.length,
        fps: thinnedFps(IDLE_FPS, idle.length, TAMER_IDLE_ROWS),
      },
      run: { first: idle.length, count: run.length, fps: RUN_FPS },
    }
  }

  const npcs: HubManifest['npcs'] = {}
  for (const [id, npc] of Object.entries(hubNpcArt)) {
    const source = join(input.assetsDir, 'img', npc.sheet, `${npc.art}.png`)
    const { width = 1, height = 1 } = await sharp(source).metadata()
    // NPC sheets are one column of idle frames; species sheets keep 8 directions of 16 rows,
    // the first 8 standing.
    const columns = npc.sheet === 'npcs' ? 1 : 8
    const rows = npc.sheet === 'npcs' ? Math.round(height / width) : 16
    const idleRows = npc.sheet === 'npcs' ? rows : 8
    const file = `npcs/${id}.webp`
    const strip = await prepareStrip({
      source,
      columns,
      rows,
      column: npc.column,
      frames: Array.from({ length: idleRows }, (_, index) => index),
      fps: NPC_FPS,
      footY: null,
      scale: 1,
      outline: true,
      output: join(out, file),
    })
    npcs[id] = toManifest(`/hub/${file}`, strip)
  }

  const manifest: HubManifest = {
    ground: {
      file: '/hub/ground.webp',
      width: city.largura,
      height: city.altura,
      bytes: city.largura * city.altura * 4,
    },
    art,
    objects,
    grid: { cell: { width: city.celula[0], height: city.celula[1] }, rows: city.linhas },
    tamers,
    npcs,
  }
  return manifest
}

/** Writes the Hub manifest where `content` reads it. */
export async function writeHubManifest(file: string, manifest: HubManifest): Promise<void> {
  await writeFile(file, `${JSON.stringify(manifest, null, 2)}\n`)
}

function toManifest(file: string, strip: Strip): SpriteStrip {
  return { file, ...strip }
}

// The feet of each column, in cell pixels: the bottom of its standing frames, so the run's
// stride does not move where the Tamer stands.
async function idleFeet(source: string, columns: number, rows: number, idleRows: number) {
  const { data, info } = await sharp(source)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const cellWidth = Math.floor(info.width / columns)
  const cellHeight = Math.floor(info.height / rows)
  return Array.from({ length: columns }, (_, column) => {
    const boxes = Array.from({ length: idleRows }, (_, row) =>
      alphaBounds(data, info.width, {
        left: column * cellWidth,
        top: row * cellHeight,
        width: cellWidth,
        height: cellHeight,
      }),
    ).flatMap((box, row) => (box ? [{ ...box, top: box.top - row * cellHeight }] : []))
    const union = unionOf(boxes)
    return union ? union.top + union.height : null
  })
}
