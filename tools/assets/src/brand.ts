import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

// The widest the logo shows is 280 CSS px on the creation screen; 640 keeps it sharp at 2x.
const LOGO_WIDTH = 640

/** Writes the project logo from `<assetsDir>/marca/logo.png` to `<publicDir>/brand/logo.webp`. */
export async function prepareBrand(assetsDir: string, publicDir: string): Promise<void> {
  const source = join(assetsDir, 'marca', 'logo.png')
  // assets/ is outside git: without the source, the committed logo stays as it is.
  if (!existsSync(source)) {
    console.warn(`no ${source}; kept the committed logo`)
    return
  }
  const output = join(publicDir, 'brand')
  await mkdir(output, { recursive: true })
  const file = join(output, 'logo.webp')
  await sharp(source)
    .trim()
    .resize({ width: LOGO_WIDTH, withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(file)
  // Provenance, as for the other brand rasters.
  await writeFile(
    `${file}.json`,
    `${JSON.stringify(
      {
        prompt: `Origin: logo supplied by the project owner (assets/marca/logo.png), trimmed and resized to ${LOGO_WIDTH} px wide by pnpm assets.`,
      },
      null,
      2,
    )}\n`,
  )
  console.log(`logo at ${file}`)
}
