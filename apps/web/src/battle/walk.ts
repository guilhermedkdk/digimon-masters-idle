import { type MapStretch, type MapWalk, walkFrame } from '@dmi/content'
import { type BattleLog, REST_MS } from '@dmi/game'

/** The walk to the next stop fills the end of the rest between battles. */
export const WALK_MS = 1000
/** The walk into another stretch is longer and slower: the ground dissolves under it. */
export const CROSS_MS = 1700

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const smooth = (t: number) => t * t * (3 - 2 * t)

/** Where a battle is fought on its map's walk. */
export interface Place {
  stretch: number
  stop: number
  /** How many stretches the walk entered before this one: two passes over a stretch differ here. */
  run: number
}

/** The place of battle `index`: the stretches are walked in order, and around again. */
export function placeOf(walk: MapWalk, index: number): Place {
  const total = walk.stretches.reduce((sum, { stops }) => sum + stops, 0)
  if (total <= 0) return { stretch: 0, stop: 0, run: 0 }
  const lap = Math.floor(index / total)
  let left = index - lap * total
  for (const [stretch, { stops }] of walk.stretches.entries()) {
    if (left < stops) return { stretch, stop: left, run: lap * walk.stretches.length + stretch }
    left -= stops
  }
  return { stretch: 0, stop: 0, run: (lap + 1) * walk.stretches.length }
}

/** How long the team walks to battle `index`: longer when it comes from another stretch. */
export function walkMsTo(walk: MapWalk | undefined, index: number): number {
  return walk && placeOf(walk, index).stop === 0 ? CROSS_MS : WALK_MS
}

/**
 * Where the team stands on its map's walk, in battles: battle `index` is fought on stop `index`,
 * and the end of the rest before it walks there from the stop before, over `ms.in`. A won battle
 * walks on over `ms.out` on the same clock, since the next one starts `REST_MS` after it ends.
 * `now` is server time.
 */
export function walkAt(
  scene: {
    index: number
    startsAt: number
    log: BattleLog
    /** When the walk in ends, if before the start: a boss's intro covers the wait. */
    arrivesAt?: number
    /** When the walk on ends, if not a rest after the battle: a boss's outcome holds the team. */
    leavesAt?: number
    /** The stop the walk in starts from, if not the one before. */
    from?: number
  },
  now: number,
  ms: { in: number; out: number } = { in: WALK_MS, out: WALK_MS },
): { stop: number; walking: boolean } {
  if (now < scene.startsAt) {
    const ahead = Math.max(0, (scene.arrivesAt ?? scene.startsAt) - now)
    const left = Math.min(1, ahead / ms.in)
    const stops = scene.index - (scene.from ?? scene.index - 1)
    return { stop: scene.index - left * stops, walking: left > 0 && left < 1 }
  }
  const leavesAt = scene.leavesAt ?? scene.startsAt + scene.log.endMs + REST_MS
  const walked = now - (leavesAt - ms.out)
  if (scene.log.outcome !== 'victory' || walked <= 0) {
    return { stop: scene.index, walking: false }
  }
  const done = Math.min(1, walked / ms.out)
  return { stop: scene.index + done, walking: done < 1 }
}

/** One stretch as the stage shows it: the map pixel under the fight's centre, and how solid. */
export interface Shot extends Place {
  x: number
  y: number
  /** How much of its ground shows over what lies under it, from 0 to 1. */
  alpha: number
}

const STILL = { x: 0, y: 0 }

const stretchOf = (walk: MapWalk, place: Place): MapStretch | undefined =>
  walk.stretches[place.stretch]

/** The map pixel of a stop: where the fight's centre stands there. */
export function spotOf(walk: MapWalk, place: Place): { x: number; y: number } {
  const stretch = stretchOf(walk, place)
  if (!stretch) return { x: 0, y: 0 }
  return {
    x: stretch.start.x + stretch.step.x * place.stop,
    y: stretch.start.y + stretch.step.y * place.stop,
  }
}

/**
 * What the stage shows with the team `stop` battles along the walk. On a stretch it is that
 * stretch, the camera easing from one stop to the next. Between two stretches the team keeps
 * walking: the one it leaves runs on past its last stop while the one it enters comes up to its
 * first and dissolves in over it. The stretch ahead is the last one.
 */
export function shotsAt(walk: MapWalk, stop: number): Shot[] {
  const at = Math.floor(stop)
  const here = placeOf(walk, at)
  const from = spotOf(walk, here)
  const part = stop - at
  if (part <= 0) return [{ ...here, ...from, alpha: 1 }]
  const next = placeOf(walk, at + 1)
  const to = spotOf(walk, next)
  const eased = smooth(part)
  if (next.run === here.run) {
    return [
      {
        ...here,
        x: from.x + (to.x - from.x) * eased,
        y: from.y + (to.y - from.y) * eased,
        alpha: 1,
      },
    ]
  }
  const out = stretchOf(walk, here)?.step ?? STILL
  const into = stretchOf(walk, next)?.step ?? STILL
  const far = walkFrame.overrun
  return [
    {
      ...here,
      x: from.x + out.x * far * eased,
      y: from.y + out.y * far * eased,
      alpha: 1,
    },
    {
      ...next,
      x: to.x - into.x * far * (1 - eased),
      y: to.y - into.y * far * (1 - eased),
      // The first and the last tenth of the walk show one ground alone.
      alpha: smooth(clamp((part - 0.1) / 0.8, 0, 1)),
    },
  ]
}

/** The Tamer sets off this long after its team, and arrives as late. */
export const TRAIL_MS = 190
// However many stops the team walks at once, the Tamer is never left further behind, in stops.
const MOST_TRAIL = 0.5

/**
 * How far behind its spot the Tamer trails on the walk, in map pixels: it is where the team stood
 * a beat ago. `stop` is where the team is now and `then` where it was `TRAIL_MS` before.
 */
export function trailAt(
  walk: MapWalk | undefined,
  stop: number,
  then: number,
): { x: number; y: number } {
  if (!walk || then >= stop) return STILL
  // The camera's own easing between two stops (`shotsAt`).
  const eased = (at: number) => Math.floor(at) + smooth(at - Math.floor(at))
  const behind = Math.min(MOST_TRAIL, eased(stop) - eased(then))
  const step = stretchOf(walk, placeOf(walk, Math.floor(then)))?.step ?? STILL
  return { x: -step.x * behind, y: -step.y * behind }
}

/**
 * The stretch to keep ready while the team stands at battle `index`: the next one, at the point it
 * comes in from, when the walk on leaves this stretch. Null when the walk on stays on it.
 */
export function shotAhead(walk: MapWalk, index: number): Shot | null {
  const here = placeOf(walk, index)
  const next = placeOf(walk, index + 1)
  if (next.run === here.run) return null
  const to = spotOf(walk, next)
  const into = stretchOf(walk, next)?.step ?? STILL
  return {
    ...next,
    x: to.x - into.x * walkFrame.overrun,
    y: to.y - into.y * walkFrame.overrun,
    alpha: 0,
  }
}

/** A box of the map, in its pixels. */
export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/**
 * The part of the map a stage shows around the pixel under the fight's centre, `margin` map pixels
 * more on every side. `zoom` is stage pixels per map pixel; `centre` is where the fight stands
 * across the stage, when not in its middle.
 */
export function sightOf(
  centre: { x: number; y: number },
  stage: { width: number; height: number; zoom: number; centreY: number; centre?: { x: number } },
  margin: number,
): Box {
  const across = stage.centre?.x ?? stage.width / 2
  const up = (stage.height * stage.centreY) / stage.zoom
  const down = (stage.height * (1 - stage.centreY)) / stage.zoom
  return {
    left: centre.x - across / stage.zoom - margin,
    right: centre.x + (stage.width - across) / stage.zoom + margin,
    top: centre.y - up - margin,
    bottom: centre.y + down + margin,
  }
}

/** Whether two boxes overlap. */
export const touches = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
