import { fightSpots, type SpriteStrip, sprites, walkFrame, world } from '@dmi/content'
import type { Stage } from '@dmi/game'

// The stage as wide as this draws the art at its own size; a narrower one shrinks it, down to
// three quarters on a phone (decided on the farm battle mock, 2026-12-15).
const FULL_SIZE_WIDE = 770
const SMALLEST_ZOOM = 0.75
// What a formation needs of the stage's height at zoom 1, and what the names take whatever the
// zoom: a stage too short for them zooms out further.
const FORMATION_TALL = 300
const LABELS_TALL = 50
const SHORTEST_ZOOM = 0.5
// The widest idle art drawn at full size (Seadramon); longer serpents shrink to it so three allies
// still fit the field.
const MAX_ART_WIDE = 220
// A narrow stage stacks its head in rows over the enemies, so the fight stands lower there; a
// stage wide enough for a one-line head keeps the walk's own centre.
const NARROW = { wide: 400, centreY: 0.7 }
const ROOMY_WIDE = 560
// From the first ally's line to the last, in art pixels: a narrow stage closes ranks to fit it.
const FORMATION_WIDE = 348

// PROVISIONAL (docs/SPEC.md, Lacunas): the game design sets no size per stage. How much of the
// screen a species' drawing fills aims at its stage's share, so an evolution reads larger than its
// Rookie; the art alone leaves an Agumon as big as a Greymon. The species is pulled part of the way
// there, to keep its own build, and never past a fifth either way.
const STAGE_MASS: Record<Stage, number> = { rookie: 54, champion: 80, ultimate: 99 }
const STAGE_PULL = 0.6
const STAGE_SCALE_LIMIT = { min: 0.8, max: 1.2 }

/**
 * How much a species is drawn off its own art so the stages read as steps. `mass` is what its
 * drawing weighs on screen (the manifest's); without it the art is drawn as it is.
 */
export function stageScale(stage: Stage, mass: number | undefined): number {
  if (!mass || mass <= 0) return 1
  const scale = (STAGE_MASS[stage] / mass) ** STAGE_PULL
  return Math.min(STAGE_SCALE_LIMIT.max, Math.max(STAGE_SCALE_LIMIT.min, scale))
}

/** How much a species is drawn off its art, from its stage and the weight of its drawing. */
export function speciesLook(id: string): number {
  const species = world.species[id]
  return species ? stageScale(species.stage, sprites.mass[id]) : 1
}

/** The battle field laid on a stage of a given size, in its pixels. */
export interface Field {
  width: number
  height: number
  /** Stage pixels per art pixel: the map and a Digimon of size 100 share it. */
  zoom: number
  /** Where the fight's centre stands on the stage; the map's camera looks at it. */
  centre: { x: number; y: number }
  /** How far down the stage that is, from 0 to 1. */
  centreY: number
  /** How much the formation closes up on a narrow stage. */
  spread: number
  /** How much names and bars shrink so neighbours on a narrow field do not overlap. */
  labelScale: number
}

export function fieldOf(width: number, height: number): Field {
  const byWidth = Math.min(1, Math.max(SMALLEST_ZOOM, width / FULL_SIZE_WIDE))
  const byHeight = Math.max(SHORTEST_ZOOM, (height - LABELS_TALL) / FORMATION_TALL)
  // A stage larger than the walk's art was cut for zooms in, so it never shows past the cut.
  const zoom = Math.max(
    Math.min(byWidth, byHeight),
    width / walkFrame.width,
    height / walkFrame.height,
  )
  const narrow = Math.min(1, Math.max(0, (ROOMY_WIDE - width) / (ROOMY_WIDE - NARROW.wide)))
  const wanted = walkFrame.centreY + (NARROW.centreY - walkFrame.centreY) * narrow
  // The walk's art was cut around its own centre: the fight moves only as far as that still
  // covers what the stage shows above and below it.
  const lowest = (walkFrame.height * walkFrame.centreY * zoom) / height
  const highest = 1 - (walkFrame.height * (1 - walkFrame.centreY) * zoom) / height
  const centreY = Math.min(lowest, Math.max(highest, wanted))
  return {
    width,
    height,
    zoom,
    centre: { x: width / 2, y: height * centreY },
    centreY,
    spread: Math.min(1, (width * 0.86) / (FORMATION_WIDE * zoom)),
    labelScale: Math.min(1, Math.max(0.78, width / 560)),
  }
}

/** Where a fighter stands: its feet, the scale of its art and its idle size on the stage. */
export interface Standing {
  x: number
  y: number
  artScale: number
  tall: number
  wide: number
}

type IdleStrip = Pick<SpriteStrip, 'frameWidth' | 'scale' | 'anchor'>

/**
 * The spot of a fighter on the field, from its side, slot, size and idle art. `look` is how much
 * its species is drawn off its art (`stageScale`).
 */
export function standAt(
  field: Field,
  fighter: {
    side: 'ally' | 'enemy'
    slot: number
    size: number
    look: number
    idle: IdleStrip | undefined
  },
): Standing {
  const { idle } = fighter
  const spot = fightSpots[fighter.side][fighter.slot - 1] ?? [0, 0]
  const artWide = idle ? idle.frameWidth / idle.scale : 70
  const artScale =
    field.zoom * (fighter.size / 100) * fighter.look * Math.min(1, MAX_ART_WIDE / artWide)
  const wide = artWide * artScale
  // A wide body near the edge slides in so none of it leaves the stage.
  const half = wide / 2
  const x = field.centre.x + spot[0] * field.zoom * field.spread
  return {
    x: wide < field.width ? Math.min(Math.max(x, half), field.width - half) : field.width / 2,
    y: field.centre.y + spot[1] * field.zoom * field.spread,
    artScale,
    tall: (idle ? idle.anchor.y / idle.scale : 70) * artScale,
    wide,
  }
}

/** A plate's HP bar, in label pixels. */
export const PLATE_BAR = { wide: 72, tall: 9 }
// A plate's row of text over its bar, in label pixels.
const NAME_TALL = 16
// A bar floats this far over its fighter's head; a row of effects fits between the two.
const PLATE_OVER_PX = 12
const EFFECTS_ROOM_PX = 21

/**
 * How far above a fighter's feet its bar sits, in stage pixels. `effects` keeps room under the
 * bar for the effects it carries in the battle, so the name holds still as they come and go.
 */
export function plateLift(field: Field, fighter: { tall: number; effects: boolean }): number {
  return fighter.tall + PLATE_OVER_PX + (fighter.effects ? EFFECTS_ROOM_PX * field.labelScale : 0)
}

/** A plate on the stage: the top centre of its bar, and how wide its name is in label pixels. */
export interface PlateSpot {
  x: number
  y: number
  wide: number
}

const DROP_STEP = 4
const MOST_DROPS = 12
// Two plates may share this much of their width: the outline of a name is air.
const SHARED = 3

/**
 * How far down each plate steps, in stage pixels, so that no name or bar lies over a neighbour's.
 * A HUD pushes the plates of a row to one height, where names longer than the gap between two
 * fighters would run into each other. An earlier plate holds its place against a later one.
 */
export function plateDrops(spots: readonly PlateSpot[], labelScale: number): number[] {
  const boxes = (spot: PlateSpot, drop: number) => {
    const y = spot.y + drop
    const name = (spot.wide / 2) * labelScale
    const bar = (PLATE_BAR.wide / 2 + 1) * labelScale
    return [
      { left: spot.x - name, right: spot.x + name, top: y - NAME_TALL * labelScale, bottom: y },
      { left: spot.x - bar, right: spot.x + bar, top: y, bottom: y + PLATE_BAR.tall * labelScale },
    ]
  }
  const shared = SHARED * labelScale
  const placed: ReturnType<typeof boxes> = []
  return spots.map((spot) => {
    let drop = 0
    for (let step = 0; step < MOST_DROPS; step += 1) {
      const free = boxes(spot, drop).every((box) =>
        placed.every(
          (other) =>
            box.right - shared <= other.left ||
            box.left + shared >= other.right ||
            box.bottom <= other.top ||
            box.top >= other.bottom,
        ),
      )
      if (free) break
      drop += DROP_STEP * labelScale
    }
    placed.push(...boxes(spot, drop))
    return drop
  })
}

/** A close-up in its band: the frame's corner and scale, in the band's pixels. */
export interface Closeup {
  left: number
  top: number
  scale: number
}

type FaceStrip = Pick<SpriteStrip, 'frameWidth' | 'frameHeight' | 'anchor'>

/**
 * A team's Digimon in a row inside a slanted band, each as large as the band lets it stand. `box`
 * is the row's place across the band; `cut` tells how much of the band's height its slanted edges
 * take at a point across it, from 0 to 1.
 */
export function closeups(input: {
  band: { width: number; height: number }
  box: { left: number; width: number }
  strips: readonly (FaceStrip | undefined)[]
  /** The row runs right to left, for a team that faces left. */
  flip: boolean
  cut: (across: number) => { top: number; bottom: number }
}): (Closeup | null)[] {
  const { band, box, strips, flip, cut } = input
  const slot = box.width / Math.max(1, strips.length)
  return strips.map((strip, order) => {
    if (!strip) return null
    const index = flip ? strips.length - 1 - order : order
    const centre = slot * (index + 0.5)
    const edges = cut((box.left + centre) / band.width)
    const room = band.height - edges.top - edges.bottom
    // Whole, a little larger than the band: its edge takes the feet.
    const scale = Math.min((room * 1.06) / strip.anchor.y, (slot * 1.5) / strip.frameWidth)
    return {
      left: centre - (strip.frameWidth * scale) / 2,
      top: band.height - edges.bottom + room * 0.08 - strip.anchor.y * scale,
      scale,
    }
  })
}
