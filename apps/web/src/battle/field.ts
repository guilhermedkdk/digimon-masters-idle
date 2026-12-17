import {
  fightSpots,
  type SpriteBody,
  type SpriteStrip,
  sprites,
  tamerSpot,
  walkFrame,
  world,
} from '@dmi/content'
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
/** Under this width the stage is a phone's: a smaller head, and bars that stack tighter. */
export const NARROW_STAGE_PX = 520
// What the stage keeps clear around the fight, in stage pixels: its head's one line at the top
// and, at the bottom, the energy bars of a boss fight. A narrow stage's bars grow a row while a
// skill sequence runs, so its band lies between the two heights.
const HEAD_TALL = { wide: 48, narrow: 34 }
const BARS_TALL = { wide: 62, narrow: 60 }
// With its names the formation reaches further up from its centre than down, in art pixels.
const FORMATION_LEAN = 63
// Between the lowest feet and the bars, and between the head and the highest name.
const FEET_CLEAR_PX = 12
const HEAD_CLEAR_PX = 4
// A plate's row of text over its bar, in label pixels.
const NAME_TALL = 16
const LOWEST_SPOT = Math.max(...fightSpots.ally.map(([, down]) => down))
// From the first ally's line to the last, in art pixels: a narrow stage closes ranks to fit it.
const FORMATION_WIDE = 348
// PROVISIONAL (docs/SPEC.md, Lacunas): the game design sets no size for the Tamer on the field. It
// is drawn at its art's own size, as in the Hub, so a Rookie stands a little under it and an
// evolution over it (chosen on the mock, 2026-12-16).
const TAMER_SCALE = 1
// Half of what the Tamer's body takes across, in art pixels.
const TAMER_HALF = 34
// A stage too narrow for the Tamer behind its team slides the fight left to make room, this far at
// most, in stage pixels: further, the enemies would leave by the other edge.
const MOST_SLIDE_PX = 26
// The Tamer's feet may come this close to the energy bars.
const TAMER_CLEAR_PX = 4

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
  /**
   * Where the fight's centre stands on the stage; the map's camera looks at it. Left of the middle
   * on a stage too narrow for the Tamer behind its team.
   */
  centre: { x: number; y: number }
  /** How far down the stage that is, from 0 to 1. */
  centreY: number
  /** How much the formation closes up on a narrow stage. */
  spread: number
  /** How much names and bars shrink so neighbours on a narrow field do not overlap. */
  labelScale: number
  /** The highest a plate's bar tops, so no name runs into the stage's head. */
  plateMin: number
  /** Where the energy bars of a boss fight begin, at the bottom. */
  floor: number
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
  const spread = Math.min(1, (width * 0.86) / (FORMATION_WIDE * zoom))
  const size = width < NARROW_STAGE_PX ? 'narrow' : 'wide'
  // Halfway between the head and the bottom edge, as low as leaves the bars clear of the feet.
  const wanted = Math.min(
    (HEAD_TALL[size] + height) / 2 + FORMATION_LEAN * zoom,
    height - BARS_TALL[size] - FEET_CLEAR_PX - LOWEST_SPOT * zoom * spread,
  )
  // The walk's art was cut around its own centre: the fight moves only as far as that still
  // covers what the stage shows above and below it.
  const lowest = (walkFrame.height * walkFrame.centreY * zoom) / height
  const highest = 1 - (walkFrame.height * (1 - walkFrame.centreY) * zoom) / height
  const centreY = Math.min(lowest, Math.max(highest, wanted / height))
  const labelScale = Math.min(1, Math.max(0.78, width / 560))
  const reach = (tamerSpot[0] + TAMER_HALF) * zoom * spread
  const slide = Math.min(MOST_SLIDE_PX, Math.max(0, reach - width / 2))
  return {
    width,
    height,
    zoom,
    centre: { x: width / 2 - slide, y: height * centreY },
    centreY,
    spread,
    labelScale,
    plateMin: HEAD_TALL[size] + HEAD_CLEAR_PX + NAME_TALL * labelScale,
    floor: height - BARS_TALL[size],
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

// What the field draws of a fighter's art at zoom 1: its size, its species' look and the cap on
// the widest art.
function proportion(fighter: { size: number; look: number }, artWide: number): number {
  return (fighter.size / 100) * fighter.look * Math.min(1, MAX_ART_WIDE / artWide)
}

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
  const artScale = field.zoom * proportion(fighter, artWide)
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

/**
 * Where the Tamer stands behind its team, from its standing art: never past the stage's edge nor
 * under the energy bars, so on a narrow stage it closes in on the last ally.
 */
export function tamerStand(field: Field, idle: IdleStrip | undefined): Standing {
  const artScale = field.zoom * TAMER_SCALE
  const wide = (idle ? idle.frameWidth / idle.scale : 70) * artScale
  const reach = field.zoom * field.spread
  return {
    x: Math.min(field.centre.x + tamerSpot[0] * reach, field.width - wide / 2),
    y: Math.min(field.centre.y + tamerSpot[1] * reach, field.floor - TAMER_CLEAR_PX),
    artScale,
    tall: (idle ? idle.anchor.y / idle.scale : 100) * artScale,
    wide,
  }
}

/** A plate's HP bar, in label pixels. */
export const PLATE_BAR = { wide: 72, tall: 9 }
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

// Between a plate's name and the mark over it, in label pixels.
const ALERT_OVER_PX = 6

/**
 * Where the mark of an enemy noticing the team ends, for a plate whose bar tops at `plateY`: over
 * its name, so it follows the plate wherever effects, neighbours or the head put it.
 */
export function alertOver(plateY: number, labelScale: number): number {
  return plateY - (NAME_TALL + ALERT_OVER_PX) * labelScale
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

/** A close-up in its row: the frame's corner and scale, in pixels from the row's box. */
export interface Closeup {
  left: number
  top: number
  scale: number
}

type FaceStrip = Pick<SpriteStrip, 'frameWidth' | 'frameHeight' | 'anchor' | 'scale'>

/** One Digimon of a row of close-ups. */
export interface CloseupFigure {
  /** Its idle facing the camera. */
  strip: FaceStrip
  size: number
  /** How much its species is drawn off its art (`stageScale`). */
  look: number
  /** Where the drawing sits in the frame (the manifest's `bodies`); the whole frame without it. */
  body: SpriteBody | undefined
}

/** A team's close-ups in its band of the VS cut. */
export interface CloseupRow {
  band: { width: number; height: number }
  /** The row's place across the band. */
  box: { left: number; width: number }
  /** Lead first; one without art takes no room. */
  figures: readonly (CloseupFigure | undefined)[]
  /** The row runs from the box's right end, its drawings mirrored, for a team that faces left. */
  flip: boolean
  /** The band's upper and lower edges at a point across it, in pixels down from its top. */
  edges: (x: number) => { ceiling: number; floor: number }
}

// Shares of the band's width: the margin at the row's outer end, the gap between two drawings
// and what stays clear over a head.
const CLOSEUP_MARGIN = 0.034
const CLOSEUP_GAP = 0.012
const CLOSEUP_HEAD = 0.016
// How far one row's scale may run past the smallest, so the two teams still compare.
const CLOSEUP_SPREAD = 1.5
// Where each one stands depends on the scale, which depends on where it stands: a few rounds
// settle it.
const CLOSEUP_ROUNDS = 4

// A figure at the field's proportions, in band pixels per unit of the row's scale.
function measureCloseup(figure: CloseupFigure) {
  const { strip } = figure
  const unit = proportion(figure, strip.frameWidth / strip.scale) / strip.scale
  const body = figure.body ?? {
    left: 0,
    right: strip.frameWidth,
    top: 0,
    bottom: strip.frameHeight,
  }
  return {
    strip,
    unit,
    // A close-up stands on its lowest pixel: no toe or tail hangs out of the band.
    bottom: body.bottom,
    tall: (body.bottom - body.top) * unit,
    wide: (body.right - body.left) * unit,
    // The drawing's middle, right of the anchor.
    middle: ((body.left + body.right) / 2 - strip.anchor.x) * unit,
  }
}

type Measured = ReturnType<typeof measureCloseup>

function placeCloseups(row: CloseupRow, measured: readonly (Measured | null)[], scale: number) {
  const { band, box } = row
  const gap = band.width * CLOSEUP_GAP
  let edge = band.width * CLOSEUP_MARGIN
  return measured.map((each) => {
    if (!each) return null
    const wide = each.wide * scale
    const across = edge + wide / 2
    edge += wide + gap
    const centre = row.flip ? box.left + box.width - across : box.left + across
    return { each, centre, ...row.edges(centre) }
  })
}

// The largest scale a row stands at in its band.
function fitCloseups(row: CloseupRow, measured: readonly (Measured | null)[]): number {
  const present = measured.filter((each) => each !== null)
  if (present.length === 0) return Number.POSITIVE_INFINITY
  const { band, box } = row
  const room = box.width - band.width * (CLOSEUP_MARGIN + CLOSEUP_GAP * (present.length - 1))
  const widest = room / present.reduce((sum, each) => sum + each.wide, 0)
  const head = band.width * CLOSEUP_HEAD
  let scale = widest
  for (let round = 0; round < CLOSEUP_ROUNDS; round += 1) {
    const tallest = Math.min(
      ...placeCloseups(row, measured, scale).flatMap((at) =>
        at ? [(at.floor - at.ceiling - head) / at.each.tall] : [],
      ),
    )
    scale = Math.min(widest, tallest)
  }
  return scale
}

/**
 * The close-ups of the VS cut, a row a band. Each row keeps the proportions the field draws its
 * Digimon in, at one scale: the largest at which the tallest stands under its band's upper edge
 * and the row fits its box, and never more than half again the smallest row's. The drawings stand
 * on the band's lower edge, one margin from the box's outer end and one gap apart.
 */
export function closeups(rows: readonly CloseupRow[]): (Closeup | null)[][] {
  const measured = rows.map((row) =>
    row.figures.map((figure) => (figure ? measureCloseup(figure) : null)),
  )
  const fits = rows.map((row, index) => fitCloseups(row, measured[index] ?? []))
  const most = Math.min(...fits) * CLOSEUP_SPREAD
  return rows.map((row, index) => {
    const scale = Math.min(fits[index] ?? most, most)
    return placeCloseups(row, measured[index] ?? [], scale).map((at) => {
      if (!at) return null
      const { strip, unit, middle, bottom } = at.each
      const drawn = unit * scale
      const anchorX = at.centre + (row.flip ? middle : -middle) * scale
      const fromLeft = row.flip ? strip.frameWidth - strip.anchor.x : strip.anchor.x
      return {
        left: anchorX - fromLeft * drawn - row.box.left,
        top: at.floor - bottom * drawn,
        scale: drawn,
      }
    })
  })
}
