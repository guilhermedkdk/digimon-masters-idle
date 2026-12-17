import { REST_MS } from '@dmi/game'
import type { BattleScene } from './scene'
import { WALK_MS } from './walk'

/** The VS cut, from its first frame to the battle's first: what a boss fight is staged late by. */
export const INTRO_MS = 2250
// The cut's bands leave, then the energy plates drop in.
const VS_OUT_MS = 1900
const VS_GONE_MS = INTRO_MS + 200
const HUD_IN_MS = 2000
// The last blow and its deletion play out before the outcome covers the field.
const OUTRO_DELAY_MS = 1000
const OUTRO_HOLD_MS = 3000
const OUTRO_OUT_MS = 420
const OUTRO_MS = OUTRO_DELAY_MS + OUTRO_HOLD_MS + OUTRO_OUT_MS
// The field's mood turns a little before the outcome's band comes in.
const MOOD_LEAD_MS = 300
// A stage running late stands this long after a battle before the team walks on, in place of the
// whole rest: the last deletion still plays out, and each battle wins back some of the lag.
const BEAT_MS = 300

// A farm or a Hunt: what the scenes of one sequence share, the key up to its battle's count.
const runOf = (scene: BattleScene) => scene.key.slice(0, scene.key.lastIndexOf('-'))

const endOf = (scene: BattleScene) => scene.startsAt + scene.log.endMs

const lagOf = (scene: BattleScene) => scene.lagMs ?? 0

/** Server time a scene leaves the stage: its end there, and its outcome when it plays one. */
export function heldUntil(scene: BattleScene): number {
  return endOf(scene) + (scene.staging?.outro ? OUTRO_MS : 0)
}

/**
 * The scene to put on the stage, given the one on it and the one the state now tells.
 *
 * A boss fight seen before it starts opens with the VS cut and so runs up to `INTRO_MS` late; a
 * Hunt keeps that lag through all its battles. A scene stays on the stage until it is over there,
 * though the state has moved on: a farm boss through its outcome too. The farm battle that follows
 * is then staged whole, from the walk to it, as late as that takes; the battles after it win the
 * lag back on their rests. A state that changes before the battle really ended is the player's
 * doing, and takes the stage at once; so does a move to another map, even from a boss outcome.
 */
export function stageScene(input: {
  shown: BattleScene | null
  live: BattleScene | null
  now: number
  /** How long the team walks to a battle of a map (`walkMsTo`). */
  walkMs?: (map: string, index: number) => number
}): BattleScene | null {
  const { shown, live, now, walkMs = () => WALK_MS } = input
  if (shown && live?.key === shown.key) return shown
  const over = shown !== null && now >= endOf(shown) - lagOf(shown)
  const moved = shown?.kind === 'farm' && live?.kind === 'farm' && live.map !== shown.map
  if (shown && over && !moved && now < heldUntil(shown)) return shown
  if (!live) return null
  if (live.mode === 'boss') {
    const carried =
      shown?.staging && live.kind === 'hunt' && runOf(shown) === runOf(live) ? lagOf(shown) : null
    const opens =
      carried === null && now < live.startsAt && (live.kind === 'farm' || live.index === 0)
    const lagMs = carried ?? (opens ? Math.max(0, now + INTRO_MS - live.startsAt) : 0)
    const startsAt = live.startsAt + lagMs
    return {
      ...live,
      startsAt,
      lagMs,
      staging: { introAt: opens ? startsAt - INTRO_MS : null, outro: live.kind === 'farm' },
    }
  }
  if (!shown || !over || runOf(shown) !== runOf(live) || live.index <= shown.index) return live
  const startsAt = Math.max(
    live.startsAt,
    heldUntil(shown) + BEAT_MS + walkMs(live.map, live.index),
  )
  // On time, the battle is the state's own: one the farm fought past is joined under way.
  if (startsAt === live.startsAt) return live
  return {
    ...live,
    startsAt,
    lagMs: startsAt - live.startsAt,
    // The battles the stage never showed are walked past in one go.
    ...(live.index > shown.index + 1 ? { from: shown.index } : {}),
  }
}

/** What surrounds a boss fight at one instant. */
export interface ShowPhase {
  /** The VS cut: `in` while its bands hold the stage, `out` while they leave. */
  vs: 'in' | 'out' | null
  /** Whether the fighters are still behind the cut. */
  veiled: boolean
  /** Whether the energy plates are up. */
  hud: boolean
  /** The outcome over the field: `in` while it holds, `out` while it leaves. */
  outro: 'in' | 'out' | null
  /** How the field itself is lit. */
  mood: 'vs' | 'victory' | 'defeat' | 'none'
}

/** The phase of a staged boss fight at `now`, on the server clock. */
export function showAt(scene: BattleScene, now: number): ShowPhase {
  const staging = scene.staging
  const intro = staging?.introAt == null ? Number.POSITIVE_INFINITY : now - staging.introAt
  const outroTime = staging?.outro ? now - endOf(scene) - OUTRO_DELAY_MS : Number.NEGATIVE_INFINITY
  const left = outroTime - OUTRO_HOLD_MS
  const veiled = intro >= 0 && intro < VS_OUT_MS
  const { outcome } = scene.log
  return {
    vs: intro >= 0 && intro < VS_GONE_MS ? (veiled ? 'in' : 'out') : null,
    veiled,
    hud: intro >= HUD_IN_MS && outroTime < 0,
    outro: outroTime >= 0 && left < OUTRO_OUT_MS ? (left < 0 ? 'in' : 'out') : null,
    // A defeat keeps the field drained until the Hub takes it; a victory lets it go with the band.
    mood: veiled
      ? 'vs'
      : outcome !== 'impasse' &&
          outroTime >= -MOOD_LEAD_MS &&
          left < (outcome === 'defeat' ? OUTRO_OUT_MS : 0)
        ? outcome
        : 'none',
  }
}

/** Server time the outcome of a staged boss fight comes in. */
export function outroAt(scene: BattleScene): number {
  return endOf(scene) + OUTRO_DELAY_MS
}

/**
 * When a scene's walks end. The team of a boss fight arrives behind the VS cut; after a farm boss
 * it holds its ground through the outcome, and the battle that follows walks it on. A stage running
 * late cuts the rest after a battle down to the walk.
 */
export function walkWindow(
  scene: BattleScene,
  /** How long the walk on to the next battle takes. */
  walkOutMs: number,
): { arrivesAt: number; leavesAt: number } {
  const staging = scene.staging
  const rest = staging ? REST_MS : Math.max(REST_MS - lagOf(scene), BEAT_MS + walkOutMs)
  return {
    arrivesAt: staging?.introAt == null ? scene.startsAt : staging.introAt + VS_OUT_MS - 150,
    leavesAt: staging?.outro ? Number.POSITIVE_INFINITY : endOf(scene) + rest,
  }
}
