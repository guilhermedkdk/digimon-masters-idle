import manifest from './hub.json'
import type { SpriteStrip } from './sprites'

/** What the Tamer can walk up to in the Hub; each one opens a screen the game already has. */
export type HubPointId = 'shop' | 'eggs' | 'hunts' | 'maps'

/** A place in the Hub, in the city's own pixels. */
export interface HubPoint {
  id: HubPointId
  /** The NPC's feet, or the centre of the ring on the ground when no one stands there. */
  x: number
  y: number
  /** Where the Tamer stops to talk, from `x` and `y`. */
  stand: { x: number; y: number }
  /** A key of `hubNpcArt`. */
  npc?: string
  /** Eggs lying beside the NPC: the line whose egg art shows and its place from `x` and `y`. */
  eggs?: { line: string; x: number; y: number }[]
}

/**
 * The Hub of Ilha File: the city of `assets/mapas/<map>` with its own walk grid, where the Tamer
 * arrives and what stands in it. Places are provisional, chosen with the user on the mock.
 */
export const hub: { map: string; spawn: { x: number; y: number }; points: HubPoint[] } = {
  map: 'mainCity',
  spawn: { x: 864, y: 592 },
  points: [
    { id: 'shop', x: 668, y: 338, stand: { x: 44, y: 52 }, npc: 'jijimon' },
    {
      id: 'eggs',
      x: 1480,
      y: 440,
      stand: { x: -62, y: 40 },
      npc: 'elecmon',
      eggs: [
        { line: 'agumon', x: 48, y: -6 },
        { line: 'gabumon', x: 72, y: 14 },
        { line: 'patamon', x: 34, y: 22 },
      ],
    },
    { id: 'hunts', x: 340, y: 668, stand: { x: 72, y: 40 }, npc: 'leomon' },
    { id: 'maps', x: 834, y: 912, stand: { x: 0, y: 0 } },
  ],
}

/** Each Hub NPC's sheet in `assets/img/<sheet>/<art>.png` and the column (direction) it faces. */
export const hubNpcArt: Readonly<
  Record<string, { sheet: 'npcs' | 'digimon'; art: string; column: number }>
> = {
  jijimon: { sheet: 'npcs', art: 'jijimon', column: 0 },
  elecmon: { sheet: 'digimon', art: 'elecmon', column: 6 },
  leomon: { sheet: 'digimon', art: 'leomon', column: 5 },
}

/** A run of frames inside a walker's strip. */
export interface FrameRun {
  first: number
  count: number
  fps: number
}

/**
 * A Tamer walking the Hub: one strip per facing, clockwise from east (east, south-east, south and
 * on), each holding the standing frames and then the running ones.
 */
export interface HubWalkerArt {
  facings: SpriteStrip[]
  idle: FrameRun
  run: FrameRun
}

/** An object of the city: `art` indexes `HubManifest.art`; a slice shows `width` px from `sliceLeft`. */
export interface HubObject {
  art: number
  x: number
  y: number
  width: number
  height: number
  /** The map row it stands on: whoever is lower on the map is drawn in front. */
  depth: number
  sliceLeft?: number
}

/** The Hub as `pnpm assets` wrote it (generated, never edited by hand). */
export interface HubManifest {
  ground: { file: string; width: number; height: number; bytes: number }
  art: { file: string; width: number; height: number; bytes: number }[]
  objects: HubObject[]
  /** One string per row of `cell`-sized cells: `#` is blocked, `.` can be walked. */
  grid: { cell: { width: number; height: number }; rows: string[] }
  tamers: Record<string, HubWalkerArt>
  npcs: Record<string, SpriteStrip>
}

export const hubArt: HubManifest = manifest as HubManifest
