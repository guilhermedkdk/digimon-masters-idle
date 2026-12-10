import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { iconArt, lineArt } from '@dmi/content'
import sharp from 'sharp'

// The largest box an icon fills on screen is 64 CSS px; 96 keeps it sharp on 1.5x displays.
const ICON_SIZE = 96
// The egg in the incubator is the largest painted art outside the battle, about 110 CSS px.
const EGG_SIZE = 160

async function writeIcon(source: string, size: number, output: string): Promise<void> {
  await sharp(source)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(output)
}

async function cleanDir(dir: string): Promise<string> {
  await rm(dir, { recursive: true, force: true })
  await mkdir(dir, { recursive: true })
  return dir
}

/**
 * Writes each painted icon of `iconArt` to `<publicDir>/icons/<id>.webp`, and each line's egg and
 * DNA vial of `lineArt` to `<publicDir>/eggs/<line>.webp` and `<publicDir>/dna/<line>.webp`.
 */
export async function prepareIcons(assetsDir: string, publicDir: string): Promise<void> {
  const art = (path: string) => join(assetsDir, 'icones', `${path}.png`)
  const icons = await cleanDir(join(publicDir, 'icons'))
  for (const [id, path] of Object.entries(iconArt)) {
    await writeIcon(art(path), ICON_SIZE, join(icons, `${id}.webp`))
  }
  const eggs = await cleanDir(join(publicDir, 'eggs'))
  const dna = await cleanDir(join(publicDir, 'dna'))
  for (const [line, { egg, dna: vial }] of Object.entries(lineArt)) {
    await writeIcon(art(egg), EGG_SIZE, join(eggs, `${line}.webp`))
    await writeIcon(art(vial), ICON_SIZE, join(dna, `${line}.webp`))
  }
  console.log(`${Object.keys(iconArt).length} icons and ${Object.keys(lineArt).length} lines`)
}
