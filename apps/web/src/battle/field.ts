import type { SpriteStrip } from '@dmi/content'

// Art pixels the stage's height spans: a rookie of ~80 px stands a little under a quarter of it.
const STAGE_IN_ART_PX = 357
// The widest idle art drawn at full size (Seadramon); longer serpents shrink to it so three allies
// still fit the field.
const MAX_ART_WIDE = 220
// Width over height of the field the spots are laid on: the stage of a closed table.
const FIELD_ASPECT = 1.9
// Battle positions as fractions of the stage, slot 1 in front. Allies stand lower right, their
// backs to the camera; enemies upper left, facing it, low enough that the back row's name clears
// the stage head.
const SPOTS: Record<'ally' | 'enemy', [number, number][]> = {
  ally: [
    [0.6, 0.84],
    [0.77, 0.73],
    [0.83, 0.95],
  ],
  enemy: [
    [0.36, 0.6],
    [0.2, 0.53],
    [0.17, 0.74],
  ],
}

/** The battle field laid on a stage of a given size, in its pixels. */
export interface Field {
  width: number
  height: number
  /** Stage pixels per art pixel at size 100. */
  unit: number
  /** How much names and bars shrink so neighbours on a narrow field do not overlap. */
  labelScale: number
  left: number
  wide: number
}

export function fieldOf(width: number, height: number): Field {
  // A short stage (a panel open below) draws its fighters up to a fifth larger: the field's spare
  // rows above the back line absorb it.
  const boost = 1 + 0.2 * Math.min(1, Math.max(0, (320 - height) / 120))
  // The fighters stand on a field no wider than the stage's usual shape, centred: on the short
  // stage above an open panel they shrink with the height and must close ranks too.
  const wide = Math.min(width, height * FIELD_ASPECT)
  return {
    width,
    height,
    unit: (height / STAGE_IN_ART_PX) * boost,
    labelScale: Math.min(1, Math.max(0.78, wide / 560)),
    left: (width - wide) / 2,
    wide,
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

/** The spot of a fighter on the field, from its side, slot, size and idle art. */
export function standAt(
  field: Field,
  fighter: { side: 'ally' | 'enemy'; slot: number; size: number; idle: IdleStrip | undefined },
): Standing {
  const { idle } = fighter
  const spot = SPOTS[fighter.side][fighter.slot - 1] ?? [0.5, 0.5]
  const artWide = idle ? idle.frameWidth / idle.scale : 70
  const artScale = field.unit * (fighter.size / 100) * Math.min(1, MAX_ART_WIDE / artWide)
  const wide = artWide * artScale
  // A wide body near the edge slides in so none of it leaves the stage.
  const half = wide / 2
  const x = field.left + spot[0] * field.wide
  return {
    x: wide < field.width ? Math.min(Math.max(x, half), field.width - half) : field.width / 2,
    y: spot[1] * field.height,
    artScale,
    tall: (idle ? idle.anchor.y / idle.scale : 70) * artScale,
    wide,
  }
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
