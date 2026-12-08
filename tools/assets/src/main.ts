import { readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  type Animation,
  type Direction,
  type SpriteManifest,
  type SpriteStrip,
  speciesArt,
  tamerArt,
  world,
} from '@dmi/content'
import { z } from 'zod'
import { prepareBrand } from './brand'
import { pickFrames, thinnedFps } from './frames'
import { prepareIcons } from './icons'
import { prepareStrip, type Strip } from './sheet'

// Prepares the sprites, icons and logo the site loads from the original art in assets/
// (docs/ARCHITECTURE.md, Assets). Run it with `pnpm assets` whenever the art, the icons, the logo
// or the MVP species change.

const ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)))
const ASSETS = join(ROOT, 'assets')
const PUBLIC = join(ROOT, 'apps', 'web', 'public')
const MANIFEST = join(ROOT, 'packages', 'content', 'src', 'sprites.json')

// Share of the original resolution kept: rookies end near 55 px tall, ultimates near 180 px.
const SCALE = 0.7
const IDLE_FRAMES = 8
const IDLE_FPS = 8
// Action sheets carry 12 to 48 frames; 8 keep the motion readable at the battle's low fps.
const MAX_FRAMES = 8
// Ceiling of a farm battle per Digimon (SPEC, Arte e leveza); larger art drops frames, not pixels.
const FARM_BUDGET = 2.9 * 1024 * 1024
const MIN_FRAMES = 4

// Walk sheets hold 8 directions; skill and fall sheets only the two the battle uses.
const COLUMNS: Record<Direction, { walk: number; action: number }> = {
  nw: { walk: 7, action: 0 },
  se: { walk: 5, action: 1 },
}
const TAMER_COLUMNS = 8
const TAMER_ROWS = 16

const animation = z.object({
  fps: z.number(),
  pe: z.number(),
  quadros: z.number(),
  src: z.string(),
})
const speciesData = z.object({
  id: z.string(),
  colunas: z.number(),
  frames: z.number(),
  animQueda: animation,
  animSkill: z.object({
    acoes: z.object({ hit: z.number(), singleSkill: z.number(), aoeSkill: z.number() }),
    skills: z.record(z.string(), animation),
  }),
})
type SpeciesData = z.infer<typeof speciesData>

async function loadSpeciesData(): Promise<Map<string, SpeciesData>> {
  const raw: unknown = JSON.parse(await readFile(join(ASSETS, 'shared', 'especies.json'), 'utf8'))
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
  return strips.idle.bytes + strips.hit.bytes + strips.fall.bytes
}

function toManifest(file: string, strip: Strip): SpriteStrip {
  return { file, ...strip }
}

// Thins long animations to MAX_FRAMES and slows their fps to keep the same duration.
async function actionStrip(
  sheet: z.infer<typeof animation>,
  column: number,
  file: string,
  maxFrames = MAX_FRAMES,
): Promise<SpriteStrip> {
  const frames = pickFrames(sheet.quadros, maxFrames)
  const strip = await prepareStrip({
    source: asset(sheet.src),
    columns: 2,
    rows: sheet.quadros,
    column,
    frames,
    fps: thinnedFps(sheet.fps, frames.length, sheet.quadros),
    footY: sheet.pe,
    scale: SCALE,
    output: join(PUBLIC, file),
  })
  return toManifest(`/${file}`, strip)
}

async function main() {
  const data = await loadSpeciesData()
  await rm(join(PUBLIC, 'sprites'), { recursive: true, force: true })
  const manifest: SpriteManifest = { scale: SCALE, species: {}, tamers: {} }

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

    const strips = async (
      direction: Direction,
      maxFrames: number,
    ): Promise<Record<Animation, SpriteStrip>> => {
      const base = `sprites/digimon/${id}-${direction}`
      const idleFile = `${base}-idle.webp`
      const idleFrames = pickFrames(source.frames, Math.min(IDLE_FRAMES, maxFrames))
      const idle = await prepareStrip({
        source: asset(`/img/digimon/${art}.png`),
        columns: source.colunas,
        rows: source.frames,
        column: COLUMNS[direction].walk,
        frames: idleFrames,
        fps: thinnedFps(IDLE_FPS, idleFrames.length, IDLE_FRAMES),
        footY: null,
        scale: SCALE,
        output: join(PUBLIC, idleFile),
      })
      const hit = await actionStrip(
        hitSheet,
        COLUMNS[direction].action,
        `${base}-hit.webp`,
        maxFrames,
      )
      return {
        idle: toManifest(`/${idleFile}`, idle),
        hit,
        // Single-target skills reuse the hit sheet; the site then loads it only once.
        skill:
          skillSheet.src === hitSheet.src
            ? hit
            : await actionStrip(skillSheet, COLUMNS[direction].action, `${base}-skill.webp`),
        fall: await actionStrip(
          source.animQueda,
          COLUMNS[direction].action,
          `${base}-fall.webp`,
          maxFrames,
        ),
      }
    }
    let maxFrames = MAX_FRAMES
    let directions = { nw: await strips('nw', maxFrames), se: await strips('se', maxFrames) }
    let heaviest = Math.max(farmBytes(directions.nw), farmBytes(directions.se))
    // Bytes grow with the frame count, so one proportional cut lands under the budget.
    while (heaviest > FARM_BUDGET && maxFrames > MIN_FRAMES) {
      maxFrames = Math.max(
        MIN_FRAMES,
        Math.min(maxFrames - 1, Math.floor((maxFrames * FARM_BUDGET) / heaviest)),
      )
      directions = { nw: await strips('nw', maxFrames), se: await strips('se', maxFrames) }
      heaviest = Math.max(farmBytes(directions.nw), farmBytes(directions.se))
    }
    if (heaviest > FARM_BUDGET) {
      throw new Error(`${id} still takes ${heaviest} bytes in a farm battle at ${maxFrames} frames`)
    }
    manifest.species[id] = directions
    console.log(
      `${id.padEnd(18)} ${(heaviest / 1024 / 1024).toFixed(2)} MB in a farm battle, ${maxFrames} frames`,
    )
  }

  for (const [id, art] of Object.entries(tamerArt)) {
    const file = `sprites/tamers/${id}.webp`
    const strip = await prepareStrip({
      source: asset(`/img/tamer/${art}.png`),
      columns: TAMER_COLUMNS,
      rows: TAMER_ROWS,
      column: COLUMNS.se.walk,
      frames: pickFrames(TAMER_ROWS, IDLE_FRAMES),
      fps: IDLE_FPS,
      footY: null,
      scale: SCALE,
      output: join(PUBLIC, file),
    })
    manifest.tamers[id] = toManifest(`/${file}`, strip)
  }

  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`)
  const total = Object.values(manifest.species).flatMap((directions) => Object.values(directions))
  console.log(`\n${total.length} species directions, manifest at ${MANIFEST}`)

  await prepareIcons(ASSETS, PUBLIC)
  await prepareBrand(ASSETS, PUBLIC)
}

await main()
