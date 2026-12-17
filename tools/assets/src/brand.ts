import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

// The widest the logo shows is 280 CSS px on the creation screen; 640 keeps it sharp at 2x.
const LOGO_WIDTH = 640

// The sign-in backgrounds, one painted for landscape screens and one for portrait; the logo is
// part of the painting. They ship at their own size: enlarging would add bytes, not detail.
const BACKDROPS = [
  { source: 'login-pc.png', output: 'login-pc.webp' },
  { source: 'login-mobile.png', output: 'login-mobile.webp' },
]

async function provenance(file: string, prompt: string) {
  await writeFile(`${file}.json`, `${JSON.stringify({ prompt }, null, 2)}\n`)
}

/** Writes the sign-in backgrounds from `<assetsDir>/marca/` to `<publicDir>/brand/`. */
async function prepareBackdrops(assetsDir: string, output: string) {
  for (const { source, output: name } of BACKDROPS) {
    const from = join(assetsDir, 'marca', source)
    if (!existsSync(from)) {
      console.warn(`no ${from}; kept the committed backdrop`)
      continue
    }
    const file = join(output, name)
    await sharp(from).webp({ quality: 82 }).toFile(file)
    await provenance(
      file,
      `Origin: sign-in background supplied by the project owner (assets/marca/${source}), converted to WebP by pnpm assets.`,
    )
    console.log(`backdrop at ${file}`)
  }
}

/**
 * Writes the project logo from `<assetsDir>/marca/logo.png` to `<publicDir>/brand/logo.webp`, and
 * the sign-in backgrounds beside it.
 */
export async function prepareBrand(assetsDir: string, publicDir: string): Promise<void> {
  const output = join(publicDir, 'brand')
  await mkdir(output, { recursive: true })
  await prepareBackdrops(assetsDir, output)
  const source = join(assetsDir, 'marca', 'logo.png')
  // assets/ is outside git: without the source, the committed logo stays as it is.
  if (!existsSync(source)) {
    console.warn(`no ${source}; kept the committed logo`)
    return
  }
  const file = join(output, 'logo.webp')
  await sharp(source)
    .trim()
    .resize({ width: LOGO_WIDTH, withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(file)
  await provenance(
    file,
    `Origin: logo supplied by the project owner (assets/marca/logo.png), trimmed and resized to ${LOGO_WIDTH} px wide by pnpm assets.`,
  )
  console.log(`logo at ${file}`)
}
