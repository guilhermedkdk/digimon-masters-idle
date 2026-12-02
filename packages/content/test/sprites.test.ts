import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { type SpriteStrip, sprites, world } from '../src'

const PUBLIC = fileURLToPath(new URL('../../../apps/web/public', import.meta.url))
const MB = 1024 * 1024

test('every species has the four animations in both battle directions, on disk', () => {
  for (const id of Object.keys(world.species)) {
    for (const direction of ['nw', 'se'] as const) {
      const strips = sprites.species[id]?.[direction]
      expect(strips, `${id} ${direction}`).toBeDefined()
      for (const animation of ['idle', 'hit', 'skill', 'fall'] as const) {
        const strip = strips?.[animation]
        expect(strip?.frames, `${id} ${direction} ${animation}`).toBeGreaterThan(0)
        expect(existsSync(`${PUBLIC}${strip?.file}`), `${strip?.file}`).toBe(true)
      }
    }
  }
})

test('every Tamer has its sprite on disk', () => {
  for (const id of Object.keys(world.tamers)) {
    const strip = sprites.tamers[id]
    expect(strip, id).toBeDefined()
    expect(existsSync(`${PUBLIC}${strip?.file}`), `${strip?.file}`).toBe(true)
  }
})

test('a Digimon in a farm battle stays near 2 MB of decoded sprites', () => {
  // SPEC, Arte e leveza. A farm battle loads idle, hit and fall; skills only come with bosses.
  const farmBytes = Object.values(sprites.species).flatMap((directions) =>
    Object.values(directions).map(
      ({ idle, hit, fall }: Record<string, SpriteStrip>) =>
        (idle?.bytes ?? 0) + (hit?.bytes ?? 0) + (fall?.bytes ?? 0),
    ),
  )
  const average = farmBytes.reduce((sum, bytes) => sum + bytes, 0) / farmBytes.length

  expect(average).toBeLessThan(2 * MB)
  expect(Math.max(...farmBytes)).toBeLessThan(3 * MB)
})
