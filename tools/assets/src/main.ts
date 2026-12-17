import { readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  type Animation,
  type AttackLook,
  type Direction,
  fightSpots,
  mapArt,
  type SpriteManifest,
  type SpriteStrip,
  speciesArt,
  tamerArt,
  tamerSpot,
  walkFrame,
  walkStep,
  world,
} from '@dmi/content'
import sharp from 'sharp'
import { z } from 'zod'
import { prepareBrand } from './brand'
import { prepareCardFrames } from './card-frames'
import { pickFrames, thinnedFps } from './frames'
import { prepareHub, writeHubManifest } from './hub'
import { prepareIcons } from './icons'
import { prepareBackground, prepareWalk } from './maps'
import {
  measureGround,
  prepareEffect,
  prepareShadow,
  prepareStrip,
  type Shadow,
  type Strip,
} from './sheet'

// Prepares the sprites, effects, backgrounds, icons, card frames and logo the site loads from the original art
// in assets/ (docs/ARCHITECTURE.md, Assets). Run it with `pnpm assets` whenever the art, the
// icons, the logo or the MVP species change.

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)))
const ASSETS = join(ROOT, 'assets')
const PUBLIC = join(ROOT, 'apps', 'web', 'public')
const MANIFEST = join(ROOT, 'packages', 'content', 'src', 'sprites.json')
const HUB_MANIFEST = join(ROOT, 'packages', 'content', 'src', 'hub.json')

// The art's own resolution: the battle draws a rookie larger than its ~80 px, so any reduction
// here is magnified back on screen as blur and jagged outlines.
const SCALE = 1
// What one Digimon may hold in a farm battle (docs/SPEC.md, Arte e leveza). The few large
// species above it are prepared again at the scale that fits.
const FARM_BUDGET = 2.4 * 1024 * 1024
// What the walk between battles adds to an ally.
const WALK_BUDGET = 0.8 * 1024 * 1024
const IDLE_FPS = 8
const WALK_FPS = 10
// Action sheets carry 12 to 48 frames; 8 keep the motion readable at the battle's low fps.
const MAX_FRAMES = 8
// A shadow is a soft dark shape: a third of the art's resolution holds it, at an eighth of the memory.
const SHADOW_SCALE = 0.35
// A battle background covers the stage: 1280 × 800 map pixels, the stage's 16:10 at its widest.
const BACKGROUND = { width: 1280, height: 800 }
// The walk's ground comes in small squares, so the stage holds only the ones in sight.
const WALK_TILE = 256
// A pebble, a tuft: a whole object this low is painted into the ground, under every fighter.
const WALK_FLAT_BELOW = 44
// The room a fighter takes above its feet, in art pixels: no standing object may cover it at a stop.
const WALK_BODY = { wide: 100, tall: 120 }

// Walk sheets hold 8 directions; skill and fall sheets only the two the battle uses.
const COLUMNS: Record<Direction, { walk: number; action: number }> = {
  nw: { walk: 7, action: 0 },
  se: { walk: 5, action: 1 },
}
const TAMER_COLUMNS = 8
const TAMER_ROWS = 16
// The sheet's columns in turning order, one full turn that ends on the idle's own direction.
const TAMER_TURN = [1, 4, 0, 7, 3, 6, 2, 5]
const TURN_FPS = 12

// The deletion burst: a 4 × 10 grid of 128 px cells whose columns are copies; one column plays.
const DEFEAT = {
  file: 'assets/fx/digimon-death-outfit-32-v231.png',
  cell: 128,
  columns: 4,
  rows: 10,
}

const animation = z.object({
  fps: z.number(),
  pe: z.number(),
  quadros: z.number(),
  src: z.string(),
})
const vfx = z.object({
  id: z.string(),
  escala: z.number(),
  dur: z.number(),
  modo: z.enum(['impact', 'projectile']),
})
const speciesData = z.object({
  id: z.string(),
  colunas: z.number(),
  frames: z.number(),
  // The walk sheet opens with the standing loop; its other rows are the walk.
  quadrosParado: z.number().default(8),
  // The artist's shadows of the walk sheet, cell for cell, and where one lies over a body cell.
  sombra: z.object({
    src: z.string(),
    ret: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  }),
  investida: z.object({ vfx }),
  golpes: z.array(z.string()),
  animQueda: animation,
  animSkill: z.object({
    acoes: z.object({ hit: z.number(), singleSkill: z.number(), aoeSkill: z.number() }),
    skills: z.record(z.string(), animation),
  }),
})
type SpeciesData = z.infer<typeof speciesData>
const moves = z.record(z.string(), z.object({ acao: z.string(), vfx }))
// Effect id → [cell width, cell height, …].
const effectCells = z.record(z.string(), z.array(z.number()).min(2))

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(join(ASSETS, 'shared', file), 'utf8'))
}

async function loadSpeciesData(): Promise<Map<string, SpeciesData>> {
  const raw = await readJson('especies.json')
  const list = z
    .array(z.unknown())
    .parse(Array.isArray(raw) ? raw : Object.values(z.record(z.string(), z.unknown()).parse(raw)))
  const byId = new Map<string, SpeciesData>()
  for (const entry of list) {
    const parsed = speciesData.safeParse(entry)
    if (parsed.success) byId.set(parsed.data.id, parsed.data)
  }
  return byId
}

function asset(path: string): string {
  return join(ASSETS, ...path.replace(/^\//, '').split('/'))
}

// What a Digimon holds in memory in a farm battle: no skill there (docs/SPEC.md, Combate).
function farmBytes(strips: Record<Animation, SpriteStrip>): number {
  return held(strips.idle) + strips.hit.bytes + strips.fall.bytes
}

// A strip and the shadows it brings along.
function held(strip: SpriteStrip): number {
  return strip.bytes + (strip.shadow?.bytes ?? 0)
}

function toManifest(file: string, strip: Strip, shadow?: { file: string } & Shadow): SpriteStrip {
  return { file, ...strip, ...(shadow ? { shadow } : {}) }
}

function look(source: z.infer<typeof vfx>, basicScale: number): AttackLook {
  return {
    effect: source.id,
    scale: Math.round((source.escala / basicScale) * 100) / 100,
    durationMs: source.dur,
    mode: source.modo,
  }
}

// Thins long animations to MAX_FRAMES and slows their fps to keep the same duration. Each frame
// keeps only its own drawing: a lunge or a fall reaches far, but never with every frame at once.
// An action sheet's `pe` is the lowest pixel of its first frame, the standing pose: the ground
// lies as far above it as above the lowest pixel of the idle (`reach`).
async function actionStrip(
  sheet: z.infer<typeof animation>,
  column: number,
  scale: number,
  file: string,
  reach: number,
): Promise<SpriteStrip> {
  const frames = pickFrames(sheet.quadros, MAX_FRAMES)
  const strip = await prepareStrip({
    source: asset(sheet.src),
    columns: 2,
    rows: sheet.quadros,
    column,
    frames,
    fps: thinnedFps(sheet.fps, frames.length, sheet.quadros),
    footY: sheet.pe + 1 - reach,
    scale,
    outline: true,
    trim: true,
    output: join(PUBLIC, file),
  })
  return toManifest(`/${file}`, strip)
}

async function prepareSpecies(manifest: SpriteManifest, data: Map<string, SpeciesData>) {
  const allMoves = moves.parse(await readJson('golpes.json'))
  // The usual basic sets the unit the other effects are sized against.
  const basicScale = 0.64
  for (const [id, species] of Object.entries(world.species)) {
    const art = speciesArt[id] ?? id
    const source = data.get(art)
    if (!source) throw new Error(`No art for ${id} (looked for ${art} in especies.json)`)
    const { acoes, skills } = source.animSkill
    const area = species.skill.effects.some(
      (effect) => 'target' in effect && effect.target === 'allEnemies',
    )
    const skillSheet = skills[String(area ? acoes.aoeSkill : acoes.singleSkill)]
    const hitSheet = skills[String(acoes.hit)]
    if (!skillSheet || !hitSheet) throw new Error(`Missing skill sheets for ${id}`)
    const idleRows = pickFrames(source.quadrosParado, source.quadrosParado)
    const walkRows = pickFrames(source.frames - source.quadrosParado, MAX_FRAMES).map(
      (row) => row + source.quadrosParado,
    )

    const shadowSheet = { source: asset(source.sombra.src), rect: source.sombra.ret }
    const bodyCut = (direction: Direction, frames: number[]) => ({
      source: asset(`/img/digimon/${art}.png`),
      columns: source.colunas,
      rows: source.frames,
      column: COLUMNS[direction].walk,
      frames,
    })
    // One ground line a direction, read off the standing shadows; the walk shares its sheet's.
    const stand = async (direction: Direction) => {
      const body = bodyCut(direction, idleRows)
      const grounding = await measureGround(body, shadowSheet)
      const file = `sprites/digimon/${id}-${direction}-idle-shadow.webp`
      const shadow = await prepareShadow({
        body,
        shadow: shadowSheet,
        ground: grounding.ground,
        scale: SHADOW_SCALE,
        output: join(PUBLIC, file),
      })
      return { ...grounding, shadow: { file: `/${file}`, ...shadow } }
    }
    const stands = { nw: await stand('nw'), se: await stand('se') }

    const strips = async (
      direction: Direction,
      scale: number,
    ): Promise<Record<Animation, SpriteStrip>> => {
      const base = `sprites/digimon/${id}-${direction}`
      const idleFile = `${base}-idle.webp`
      const { ground, reach, shadow } = stands[direction]
      const idle = await prepareStrip({
        ...bodyCut(direction, idleRows),
        fps: IDLE_FPS,
        footY: ground,
        scale,
        outline: true,
        output: join(PUBLIC, idleFile),
      })
      const action = COLUMNS[direction].action
      const hit = await actionStrip(hitSheet, action, scale, `${base}-hit.webp`, reach)
      return {
        idle: toManifest(`/${idleFile}`, idle, shadow),
        hit,
        // Single-target skills reuse the hit sheet; the site then loads it only once.
        skill:
          skillSheet.src === hitSheet.src
            ? hit
            : await actionStrip(skillSheet, action, scale, `${base}-skill.webp`, reach),
        fall: await actionStrip(source.animQueda, action, scale, `${base}-fall.webp`, reach),
      }
    }
    const prepare = async (scale: number) => ({
      nw: await strips('nw', scale),
      se: await strips('se', scale),
    })
    let scale = SCALE
    let directions = await prepare(scale)
    let heaviest = Math.max(farmBytes(directions.nw), farmBytes(directions.se))
    while (heaviest > FARM_BUDGET) {
      // Memory grows about with the square of the scale; trim and outline make it inexact.
      scale = Math.min(
        scale - 0.01,
        Math.floor(scale * Math.sqrt(FARM_BUDGET / heaviest) * 100) / 100,
      )
      if (scale <= 0) throw new Error(`${id} does not fit the farm budget at any scale`)
      directions = await prepare(scale)
      heaviest = Math.max(farmBytes(directions.nw), farmBytes(directions.se))
    }
    // Only the allies walk, between battles. The walk keeps a budget of its own, so a heavy
    // species gives up sharpness only while it walks, never in the fight.
    const walkShadowFile = `sprites/digimon/${id}-nw-walk-shadow.webp`
    const walkShadow = await prepareShadow({
      body: bodyCut('nw', walkRows),
      shadow: shadowSheet,
      ground: stands.nw.ground,
      scale: SHADOW_SCALE,
      output: join(PUBLIC, walkShadowFile),
    })
    const walkStrip = async (walkScale: number) => {
      const file = `sprites/digimon/${id}-nw-walk.webp`
      const strip = await prepareStrip({
        ...bodyCut('nw', walkRows),
        fps: WALK_FPS,
        footY: stands.nw.ground,
        scale: walkScale,
        outline: true,
        output: join(PUBLIC, file),
      })
      return toManifest(`/${file}`, strip, { file: `/${walkShadowFile}`, ...walkShadow })
    }
    let walkScale = scale
    let walk = await walkStrip(walkScale)
    while (held(walk) > WALK_BUDGET) {
      walkScale = Math.min(
        walkScale - 0.01,
        Math.floor(walkScale * Math.sqrt(WALK_BUDGET / held(walk)) * 100) / 100,
      )
      if (walkScale <= 0) throw new Error(`${id} does not fit the walk budget at any scale`)
      walk = await walkStrip(walkScale)
    }
    manifest.species[id] = { nw: { ...directions.nw, walk }, se: directions.se }

    const skillMove = source.golpes
      .map((move) => allMoves[move])
      .find((move) => move?.acao === (area ? 'aoeSkill' : 'singleSkill'))
    manifest.attacks[id] = {
      basic: look(source.investida.vfx, basicScale),
      skill: look(skillMove?.vfx ?? source.investida.vfx, basicScale),
    }
    const megabytes = (farmBytes(directions.se) / 1024 / 1024).toFixed(2)
    const walking = (held(walk) / 1024 / 1024).toFixed(2)
    console.log(
      `${id.padEnd(14)} ${megabytes} MB in a farm battle at ${directions.se.idle.scale}, walk ${walking} MB at ${walkScale}`,
    )
  }
}

async function prepareEffects(manifest: SpriteManifest) {
  const cells = effectCells.parse(await readJson('fx.json'))
  const used = new Set(
    Object.values(manifest.attacks).flatMap(({ basic, skill }) => [basic.effect, skill.effect]),
  )
  for (const id of used) {
    const [cellWidth = 0, cellHeight = 0] = cells[id] ?? []
    const source = asset(`/game/assets/fx/combat-actions-v896/${id}.png`)
    const { width = 0, height = 0 } = await sharp(source).metadata()
    const columns = Math.floor(width / cellWidth)
    const count = columns * Math.floor(height / cellHeight)
    if (!count) throw new Error(`No frames in effect ${id}`)
    const file = `fx/${id}.webp`
    const strip = await prepareEffect({
      source,
      cellWidth,
      cellHeight,
      columns,
      frames: pickFrames(count, count),
      output: join(PUBLIC, file),
    })
    manifest.effects[id] = { file: `/${file}`, ...strip }
  }
  const defeat = await prepareEffect({
    source: asset(DEFEAT.file),
    cellWidth: DEFEAT.cell,
    cellHeight: DEFEAT.cell,
    columns: DEFEAT.columns,
    frames: Array.from({ length: DEFEAT.rows }, (_, row) => row * DEFEAT.columns),
    output: join(PUBLIC, 'fx', 'defeat.webp'),
  })
  manifest.effects.defeat = { file: '/fx/defeat.webp', ...defeat }
  console.log(`${Object.keys(manifest.effects).length} effects`)
}

async function prepareBackgrounds(manifest: SpriteManifest) {
  for (const [id, art] of Object.entries(mapArt)) {
    const file = `maps/${id}.webp`
    await prepareBackground({
      mapsDir: join(ASSETS, 'mapas'),
      window: {
        biome: art.biome,
        x: art.x - BACKGROUND.width / 2,
        y: art.y - BACKGROUND.height / 2,
        ...BACKGROUND,
      },
      ...(art.brightness ? { brightness: art.brightness } : {}),
      outputWidth: BACKGROUND.width,
      output: join(PUBLIC, file),
    })
    manifest.backgrounds[id] = `/${file}`

    const stretches = art.stretches.map(({ start, stops, step }) => ({
      start,
      stops,
      step: step ?? walkStep,
    }))
    const cut = await prepareWalk({
      mapsDir: join(ASSETS, 'mapas'),
      biome: art.biome,
      stretches,
      cut: {
        ...walkFrame,
        tile: WALK_TILE,
        flatBelow: WALK_FLAT_BELOW,
        fighters: { spots: [...fightSpots.ally, ...fightSpots.enemy, tamerSpot], ...WALK_BODY },
      },
      ...(art.brightness ? { brightness: art.brightness } : {}),
      groundDir: join(PUBLIC, 'maps', id, 'g'),
      artDir: join(PUBLIC, 'maps', id, 'o'),
    })
    manifest.walks[id] = {
      ground: `/maps/${id}/g/`,
      tile: WALK_TILE,
      art: cut.art.map(({ file, width, height }) => ({
        file: `/maps/${id}/o/${file}`,
        width,
        height,
        bytes: width * height * 4,
      })),
      stretches: stretches.map(({ start, stops, step }, index) => ({
        start: { x: start[0], y: start[1] },
        stops,
        step: { x: step[0], y: step[1] },
        tiles: (cut.stretches[index]?.tiles ?? []).map(([column, row]) => ({ column, row })),
        objects: (cut.stretches[index]?.objects ?? []).map(([art, x, y, depth, left, width]) => ({
          art,
          x,
          y,
          depth,
          ...(left !== undefined && width !== undefined ? { slice: { left, width } } : {}),
        })),
      })),
    }
    for (const [index, stretch] of manifest.walks[id].stretches.entries()) {
      const drawings = new Set(stretch.objects.map(({ art }) => art))
      const held = [...drawings].reduce(
        (sum, each) => sum + (manifest.walks[id]?.art[each]?.bytes ?? 0),
        0,
      )
      console.log(
        `${id} stretch ${index + 1}: ${stretch.tiles.length} tiles, ${stretch.objects.length} objects, ${(held / 1024 / 1024).toFixed(1)} MB of them, ${cut.cleared[index] ?? 0} left out for covering a fighter`,
      )
    }
  }
  console.log(`${Object.keys(manifest.backgrounds).length} backgrounds`)
}

// What each species' drawing weighs on screen (the opaque pixels of its first idle frame, as the
// side of a square of the same area, at the art's own resolution) and where it sits in that frame.
async function measureDrawings(manifest: SpriteManifest) {
  for (const [id, directions] of Object.entries(manifest.species)) {
    const strip = directions.se.idle
    const { data, info } = await sharp(join(PUBLIC, strip.file))
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const wide = Math.min(info.width, strip.trim?.[0]?.width ?? strip.frameWidth)
    let opaque = 0
    const body = { left: wide, right: 0, top: info.height, bottom: 0 }
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < wide; x++) {
        if ((data[(y * info.width + x) * 4 + 3] ?? 0) <= 40) continue
        opaque += 1
        body.left = Math.min(body.left, x)
        body.right = Math.max(body.right, x + 1)
        body.top = Math.min(body.top, y)
        body.bottom = Math.max(body.bottom, y + 1)
      }
    }
    manifest.mass[id] = Math.round(Math.sqrt(opaque) / strip.scale)
    if (opaque > 0) manifest.bodies[id] = body
  }
}

async function prepareHubArt() {
  const manifest = await prepareHub({ assetsDir: ASSETS, publicDir: PUBLIC, tamerArt })
  await writeHubManifest(HUB_MANIFEST, manifest)
  console.log(
    `hub: ${manifest.objects.length} objects, ${Object.keys(manifest.tamers).length} tamers`,
  )
}

async function main() {
  // `--icons` redoes only the painted icons, the status glyphs, the eggs, the DNA vials, the
  // emblems, the move icons and the card frames.
  if (process.argv.includes('--icons')) {
    await prepareIcons(ASSETS, PUBLIC)
    await prepareCardFrames(ASSETS, PUBLIC)
    return
  }
  // `--hub` redoes only the Hub: its city, its Tamers and its NPCs.
  if (process.argv.includes('--hub')) {
    await prepareHubArt()
    return
  }
  // `--measure` redoes only what is measured off the sprites, keeping the manifest's art as it is.
  if (process.argv.includes('--measure')) {
    const manifest = JSON.parse(await readFile(MANIFEST, 'utf8')) as SpriteManifest
    manifest.mass = {}
    manifest.bodies = {}
    await measureDrawings(manifest)
    await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)
    return
  }
  // `--maps` redoes only the battle grounds, keeping every sprite of the manifest as it is.
  if (process.argv.includes('--maps')) {
    const { species, tamers, effects, attacks } = JSON.parse(
      await readFile(MANIFEST, 'utf8'),
    ) as SpriteManifest
    await rm(join(PUBLIC, 'maps'), { recursive: true, force: true })
    const manifest: SpriteManifest = {
      species,
      tamers,
      effects,
      attacks,
      backgrounds: {},
      walks: {},
      mass: {},
      bodies: {},
    }
    await measureDrawings(manifest)
    await prepareBackgrounds(manifest)
    await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)
    return
  }
  const data = await loadSpeciesData()
  for (const folder of ['sprites', 'fx', 'maps']) {
    await rm(join(PUBLIC, folder), { recursive: true, force: true })
  }
  const manifest: SpriteManifest = {
    species: {},
    tamers: {},
    effects: {},
    attacks: {},
    backgrounds: {},
    walks: {},
    mass: {},
    bodies: {},
  }

  await prepareSpecies(manifest, data)
  await measureDrawings(manifest)

  for (const [id, art] of Object.entries(tamerArt)) {
    const sheet = {
      source: asset(`/img/tamer/${art}.png`),
      columns: TAMER_COLUMNS,
      rows: TAMER_ROWS,
      column: COLUMNS.se.walk,
      footY: null,
      scale: SCALE,
      outline: true,
    }
    const idleFile = `sprites/tamers/${id}.webp`
    const idle = await prepareStrip({
      ...sheet,
      frames: pickFrames(TAMER_ROWS / 2, TAMER_ROWS / 2),
      fps: IDLE_FPS,
      output: join(PUBLIC, idleFile),
    })
    const turnFile = `sprites/tamers/${id}-turn.webp`
    const turn = await prepareStrip({
      ...sheet,
      frames: TAMER_TURN.map((column) => ({ column, row: 0 })),
      fps: TURN_FPS,
      output: join(PUBLIC, turnFile),
    })
    manifest.tamers[id] = {
      idle: toManifest(`/${idleFile}`, idle),
      turn: toManifest(`/${turnFile}`, turn),
    }
  }

  await prepareEffects(manifest)
  await prepareBackgrounds(manifest)

  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)
  const total = Object.values(manifest.species).flatMap((directions) => Object.values(directions))
  console.log(`\n${total.length} species directions, manifest at ${MANIFEST}`)

  await prepareHubArt()
  await prepareIcons(ASSETS, PUBLIC)
  await prepareCardFrames(ASSETS, PUBLIC)
  await prepareBrand(ASSETS, PUBLIC)
}

await main()
