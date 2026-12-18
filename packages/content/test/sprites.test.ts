import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { lineArt, type SpriteStrip, sprites, world } from '../src'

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

test('every Tamer has its idle and its turn on disk', () => {
  for (const id of Object.keys(world.tamers)) {
    for (const strip of [sprites.tamers[id]?.idle, sprites.tamers[id]?.turn]) {
      expect(strip, id).toBeDefined()
      expect(existsSync(`${PUBLIC}${strip?.file}`), `${strip?.file}`).toBe(true)
    }
  }
})

test('every species has the effects of its basic and its skill on disk', () => {
  for (const id of Object.keys(world.species)) {
    const looks = sprites.attacks[id]
    expect(looks, id).toBeDefined()
    for (const look of [looks?.basic, looks?.skill]) {
      const effect = sprites.effects[look?.effect ?? '']
      expect(effect, `${id} ${look?.effect}`).toBeDefined()
      expect(existsSync(`${PUBLIC}${effect?.file}`), `${effect?.file}`).toBe(true)
    }
  }
  expect(existsSync(`${PUBLIC}${sprites.effects.defeat?.file}`)).toBe(true)
})

test('every map has its battle ground on disk', () => {
  for (const { id } of world.maps) {
    const file = sprites.backgrounds[id]
    expect(file, id).toBeDefined()
    expect(existsSync(`${PUBLIC}${file}`), `${file}`).toBe(true)
  }
})

test('every line has its egg and its DNA vial on disk', () => {
  const lines = new Set(Object.values(world.species).map(({ line }) => line))
  for (const line of lines) {
    expect(lineArt[line], line).toBeDefined()
    expect(existsSync(`${PUBLIC}/eggs/${line}.webp`), `egg ${line}`).toBe(true)
    expect(existsSync(`${PUBLIC}/dna/${line}.webp`), `dna ${line}`).toBe(true)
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

test('every species walks on the allies side only, within its own small budget', () => {
  for (const [id, { nw, se }] of Object.entries(sprites.species)) {
    expect(nw.walk, id).toBeDefined()
    expect(se.walk, id).toBeUndefined()
    expect(nw.walk?.bytes ?? 0, id).toBeLessThanOrEqual(0.8 * MB)
    expect(existsSync(`${PUBLIC}${nw.walk?.file}`), id).toBe(true)
  }
})
