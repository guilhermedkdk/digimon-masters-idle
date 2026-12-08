import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { cardFrameArt } from '@dmi/content'
import sharp from 'sharp'

// The four frames share one layout: the painted rectangle sits at this box of the 992 × 1586
// source, and the web lays the portrait and the panel out in percentages of it.
const CROP = { left: 34, top: 114, width: 926, height: 1370 }
// Twice the widest rectangle on screen (190 CSS px), for 2x displays.
const WIDTH = 380

/** Writes each affinity frame of `cardFrameArt` to `<publicDir>/frames/<affinity>.webp`. */
export async function prepareCardFrames(assetsDir: string, publicDir: string): Promise<void> {
  const output = join(publicDir, 'frames')
  await rm(output, { recursive: true, force: true })
  await mkdir(output, { recursive: true })
  for (const [affinity, art] of Object.entries(cardFrameArt)) {
    await sharp(join(assetsDir, 'molduras', `${art}.png`))
      .extract(CROP)
      .resize(WIDTH)
      .webp({ quality: 88, alphaQuality: 100 })
      .toFile(join(output, `${affinity}.webp`))
  }
  console.log(`${Object.keys(cardFrameArt).length} card frames at ${output}`)
}
