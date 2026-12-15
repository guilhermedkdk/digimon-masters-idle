import { mkdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { cardFrameArt } from '@dmi/content'
import sharp from 'sharp'

// The frames share one layout: the painted rectangle sits at this box of the 1024 × 1536 source,
// and the web lays the window, the element socket and the name out in percentages of it.
const CROP = { left: 26, top: 43, width: 975, height: 1448 }
// Twice the widest rectangle on screen (232 CSS px, on the sheet), for 2x displays.
const WIDTH = 464

/** Writes each affinity frame of `cardFrameArt` to `<publicDir>/frames/<affinity>.webp`. */
export async function prepareCardFrames(assetsDir: string, publicDir: string): Promise<void> {
  const output = join(publicDir, 'frames')
  await rm(output, { recursive: true, force: true })
  await mkdir(output, { recursive: true })
  for (const [affinity, art] of Object.entries(cardFrameArt)) {
    await sharp(join(assetsDir, 'kit-ficha', 'assets', 'frames', `${art}.png`))
      .extract(CROP)
      .resize(WIDTH)
      .webp({ quality: 88, alphaQuality: 100 })
      .toFile(join(output, `${affinity}.webp`))
  }
  console.log(`${Object.keys(cardFrameArt).length} card frames at ${output}`)
}
