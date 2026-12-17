import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import {
  emblemArt,
  iconArt,
  lineArt,
  moveArt,
  moveKinds,
  statusArt,
  statusSheet,
} from '@dmi/content'
import sharp from 'sharp'

// The largest box an icon fills on screen is 64 CSS px; 96 keeps it sharp on 1.5x displays.
const ICON_SIZE = 96
// The egg in the incubator is the largest painted art outside the battle, about 110 CSS px.
const EGG_SIZE = 160
// The move icons are painted at 64 px and drawn at 44: kept as they are.
const MOVE_SIZE = 64

// The emblems come with wide empty margins of different sizes; trimmed, each fills its box.
async function writeEmblem(source: string, output: string): Promise<void> {
  await sharp(source)
    .trim()
    .resize(ICON_SIZE, ICON_SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(output)
}

async function writeIcon(source: string, size: number, output: string): Promise<void> {
  await sharp(source)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(output)
}

// The glyphs carry uneven margins; trimmed, each fills its cell the same.
async function writeStatusSheet(art: (path: string) => string, output: string): Promise<void> {
  const { cell } = statusSheet
  const glyphs = await Promise.all(
    Object.values(statusArt).map((path) =>
      sharp(art(path))
        .trim()
        .resize(cell, cell, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer(),
    ),
  )
  await sharp({
    create: {
      width: cell * glyphs.length,
      height: cell,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(glyphs.map((input, index) => ({ input, left: index * cell, top: 0 })))
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(output)
}

async function cleanDir(dir: string): Promise<string> {
  await rm(dir, { recursive: true, force: true })
  await mkdir(dir, { recursive: true })
  return dir
}

/**
 * Writes each painted icon of `iconArt` to `<publicDir>/icons/<id>.webp`, the status glyphs of
 * `statusArt` to one row beside them, and each line's egg and DNA vial of `lineArt` to
 * `<publicDir>/eggs/<line>.webp` and `<publicDir>/dna/<line>.webp`, each emblem of `emblemArt` to
 * `<publicDir>/emblems/<kind>-<id>.webp` and each move icon of `moveArt` to
 * `<publicDir>/moves/<element>-<kind>.webp`.
 */
export async function prepareIcons(assetsDir: string, publicDir: string): Promise<void> {
  const art = (path: string) => join(assetsDir, 'icones', `${path}.png`)
  const icons = await cleanDir(join(publicDir, 'icons'))
  for (const [id, path] of Object.entries(iconArt)) {
    await writeIcon(art(path), ICON_SIZE, join(icons, `${id}.webp`))
  }
  await writeStatusSheet(art, join(publicDir, statusSheet.file))
  const eggs = await cleanDir(join(publicDir, 'eggs'))
  const dna = await cleanDir(join(publicDir, 'dna'))
  for (const [line, { egg, dna: vial }] of Object.entries(lineArt)) {
    await writeIcon(art(egg), EGG_SIZE, join(eggs, `${line}.webp`))
    await writeIcon(art(vial), ICON_SIZE, join(dna, `${line}.webp`))
  }
  const emblems = await cleanDir(join(publicDir, 'emblems'))
  for (const [kind, ids] of Object.entries(emblemArt)) {
    for (const [id, path] of Object.entries(ids)) {
      const source = join(assetsDir, 'kit-ficha', 'assets', `${path}.png`)
      await writeEmblem(source, join(emblems, `${kind}-${id}.webp`))
    }
  }
  const moves = await cleanDir(join(publicDir, 'moves'))
  for (const [element, name] of Object.entries(moveArt)) {
    for (const kind of moveKinds) {
      await writeIcon(
        art(`golpes/${name}-${kind}`),
        MOVE_SIZE,
        join(moves, `${element}-${kind}.webp`),
      )
    }
  }
  console.log(`${Object.keys(iconArt).length} icons and ${Object.keys(lineArt).length} lines`)
}
