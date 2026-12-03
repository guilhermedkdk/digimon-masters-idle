import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { iconArt } from '@dmi/content'
import sharp from 'sharp'

// The largest box an icon fills on screen is 64 CSS px; 96 keeps it sharp on 1.5x displays.
const ICON_SIZE = 96

/** Writes each painted icon of `iconArt` to `<publicDir>/icons/<id>.webp`. */
export async function prepareIcons(assetsDir: string, publicDir: string): Promise<void> {
  const output = join(publicDir, 'icons')
  await rm(output, { recursive: true, force: true })
  await mkdir(output, { recursive: true })
  for (const [id, art] of Object.entries(iconArt)) {
    await sharp(join(assetsDir, 'icones', `${art}.png`))
      .resize(ICON_SIZE, ICON_SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 88, alphaQuality: 100 })
      .toFile(join(output, `${id}.webp`))
  }
  console.log(`${Object.keys(iconArt).length} icons at ${output}`)
}
