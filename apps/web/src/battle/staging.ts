import {
  type BattleEvent,
  type BattleLog,
  type FighterRef,
  type Modifiable,
  REST_MS,
} from '@dmi/game'

/** What a fighter is doing in the frame. */
export type Pose = 'idle' | 'hit' | 'skill' | 'fall'

/**
 * An effect still running on a fighter; `hot` is a heal over time, `conversion` is Digital
 * Hazard's Berserk and `taunt` marks an enemy whose basics a taunt draws.
 */
export type Mark =
  | 'buff'
  | 'debuff'
  | 'shield'
  | 'hot'
  | 'immunity'
  | 'control'
  | 'dot'
  | 'bleed'
  | 'conversion'
  | 'taunt'

const MARKS: readonly Mark[] = [
  'buff',
  'debuff',
  'shield',
  'hot',
  'immunity',
  'control',
  'dot',
  'bleed',
  'conversion',
  'taunt',
]

export interface StagedFighter {
  ref: FighterRef
  hp: number
  maxHp: number
  pose: Pose
  /** Battle time the pose began, so its animation (idle too) plays from its first frame. */
  poseStartedAt: number
  /** Where an action's window ends, so its animation can play whole inside it; null otherwise. */
  poseEndsAt: number | null
  /** Effects running on it, in the order of `Mark`. */
  marks: Mark[]
  /** HP before the hits of the last moment, which the bar drains towards `hp`. */
  trailHp: number
  /** Milliseconds since a hit last hurt it, while the flinch lasts; null otherwise. */
  hurtAge: number | null
}

/** A number floating over a fighter after a hit, a heal or a shield. */
export interface Float {
  target: FighterRef
  amount: number
  kind: 'damage' | 'heal' | 'shield'
  /** Milliseconds since it appeared. */
  age: number
  /** Who dealt the damage and how; only on damage. */
  hit?: { source: FighterRef; cause: 'basic' | 'skill' | 'dot' }
}

/**
 * A hit around the moment it lands, for its effect: `age` counts from the landing and starts
 * negative, so a projectile can fly before it.
 */
export interface Strike {
  source: FighterRef
  target: FighterRef
  cause: 'basic' | 'skill' | 'dot'
  age: number
}

/** A support effect or a running effect just applied to a fighter, for its flourish. */
export interface Pulse {
  target: FighterRef
  kind: 'heal' | 'shield' | 'buff' | 'debuff' | 'control' | 'dot' | 'conversion'
  age: number
}

/** The battle at one instant, ready to draw. */
export interface Frame {
  fighters: StagedFighter[]
  energy: { ally: number; enemy: number }
  floats: Float[]
  strikes: Strike[]
  pulses: Pulse[]
  over: boolean
}

// A basic plays its whole animation, 0.8 to 1.6 s in the art, inside this window: cut shorter,
// the Digimon snapped back to idle mid-leap. The fastest basic repeats every 1.2 s. The hit lands
// about 40% in, where the art strikes.
const ATTACK_LEAD_MS = 380
const ATTACK_MS = 900
const FLOAT_MS = 900
// How far ahead of its landing a hit shows, so a projectile has time to fly.
const STRIKE_LEAD_MS = 360
const STRIKE_MS = 900
const PULSE_MS = 900
/** How long a fighter flinches after a hit hurts it. */
export const HURT_MS = 260
// The bar's drained part holds a moment, then catches up.
const TRAIL_MS = 600

const sameRef = (a: FighterRef, b: FighterRef) => a.side === b.side && a.slot === b.slot

interface Span {
  pose: 'hit' | 'skill'
  start: number
  endsAt: number
  end: number
}

// The actions of `ref` over the whole battle. A skill holds until its window ends or a stun
// interrupts it (its window stays reserved all the same, C15); a basic does not start inside a
// skill, and any action cuts the one before it short.
function spansOf(log: BattleLog, ref: FighterRef): Span[] {
  const skills = log.events.flatMap((event): Span[] => {
    if (event.kind !== 'skillStart' || !sameRef(event.fighter, ref)) return []
    const interrupt = log.events.find(
      (other) =>
        other.kind === 'interrupt' &&
        sameRef(other.fighter, ref) &&
        other.atMs >= event.atMs &&
        other.atMs < event.endsAtMs,
    )
    const end = interrupt ? interrupt.atMs : event.endsAtMs
    return [{ pose: 'skill', start: event.atMs, endsAt: event.endsAtMs, end }]
  })
  const basics = log.events.flatMap((event): Span[] => {
    if (event.kind !== 'hit' || event.cause !== 'basic' || !sameRef(event.source, ref)) return []
    const start = event.atMs - ATTACK_LEAD_MS
    if (skills.some((skill) => start >= skill.start && start < skill.end)) return []
    return [{ pose: 'hit', start, endsAt: start + ATTACK_MS, end: start + ATTACK_MS }]
  })
  const spans = [...skills, ...basics].sort((a, b) => a.start - b.start)
  return spans.map((span, index) => {
    const next = spans[index + 1]
    return next ? { ...span, end: Math.min(span.end, next.start) } : span
  })
}

// What the actions alone make a fighter do at `atMs`.
function poseAt(
  spans: Span[],
  atMs: number,
): { pose: Pose; startedAt: number; endsAt: number | null } {
  const span = spans.findLast((each) => atMs >= each.start && atMs < each.end)
  if (span) return { pose: span.pose, startedAt: span.start, endsAt: span.endsAt }
  const before = spans.findLast((each) => each.end <= atMs)
  return { pose: 'idle', startedAt: before?.end ?? 0, endsAt: null }
}

// A Bleed strikes without an attack of its own, so it plays like a DoT tick.
function strikeCause(cause: 'basic' | 'skill' | 'dot' | 'bleed'): 'basic' | 'skill' | 'dot' {
  return cause === 'bleed' ? 'dot' : cause
}

// The effects on `ref` still running at `atMs`. A shield also ends once hits have absorbed it all,
// a debuff once a cleanse lifts its property and a taunt once its taunter falls.
function marksOf(past: BattleEvent[], ref: FighterRef, atMs: number): Mark[] {
  const active = new Set<Mark>()
  let shield = { left: 0, untilMs: 0 }
  let debuffs: { property: Modifiable; untilMs: number }[] = []
  const fallen = (fighter: FighterRef) =>
    past.some((event) => event.kind === 'defeat' && sameRef(event.fighter, fighter))
  for (const event of past) {
    if (!('target' in event) || !sameRef(event.target, ref)) continue
    switch (event.kind) {
      case 'hit':
        // `absorbed` counts shield points, which a shield bonus spends faster than damage (H19).
        if (event.absorbed) shield = { ...shield, left: shield.left - event.absorbed }
        break
      case 'shield':
        shield = { left: event.amount, untilMs: event.untilMs }
        break
      case 'modifier':
        if (event.direction === 'debuff') debuffs.push(event)
        else if (atMs < event.untilMs) active.add('buff')
        break
      case 'cleanse':
        debuffs = debuffs.filter(({ property }) => property !== event.property)
        break
      case 'taunt':
        if (atMs < event.untilMs && !fallen(event.source)) active.add('taunt')
        break
      case 'control':
      case 'dot':
      case 'hot':
      case 'bleed':
      case 'conversion':
      case 'immunity':
        if (atMs < event.untilMs) active.add(event.kind)
        break
    }
  }
  if (debuffs.some(({ untilMs }) => atMs < untilMs)) active.add('debuff')
  if (shield.left > 0 && atMs < shield.untilMs) active.add('shield')
  return MARKS.filter((mark) => active.has(mark))
}

/**
 * The battle as it stands at `atMs` of battle time: each fighter's HP and pose, each side's
 * energy and the numbers still floating. Pure, so the same log and instant always draw the same.
 */
export function frameAt(input: { log: BattleLog; atMs: number }): Frame {
  const { log, atMs } = input
  const past = log.events.filter((event) => event.atMs <= atMs)
  const refs: FighterRef[] = [
    ...log.start.allies.map((_, index) => ({ side: 'ally' as const, slot: slotOf(index) })),
    ...log.start.enemies.map((_, index) => ({ side: 'enemy' as const, slot: slotOf(index) })),
  ]
  const startOf = (ref: FighterRef) =>
    (ref.side === 'ally' ? log.start.allies : log.start.enemies)[ref.slot - 1] ?? {
      maxHp: 1,
      hp: 1,
    }

  const fighters = refs.map((ref): StagedFighter => {
    let { maxHp, hp } = startOf(ref)
    // The HP before the hits still inside the trail window, read from the HP each hit left: the
    // shield points of a hit are not HP (H19).
    let trailHp = 0
    let hurtAge: number | null = null
    for (const event of past) {
      if (!('target' in event) || !sameRef(event.target, ref)) continue
      if (event.kind === 'hit') {
        if (atMs - event.atMs < TRAIL_MS) trailHp = Math.max(trailHp, hp)
        if (event.hp < hp && atMs - event.atMs < HURT_MS) hurtAge = atMs - event.atMs
        hp = event.hp
      } else if (event.kind === 'heal') hp = event.hp
      // A Fragmentation cuts the max HP for the rest of the battle (H23).
      else if (event.kind === 'fragment') ({ maxHp, hp } = event)
    }
    trailHp = Math.min(maxHp, Math.max(trailHp, hp))
    const defeat = past.find((event) => event.kind === 'defeat' && sameRef(event.fighter, ref))
    const spans = spansOf(log, ref)
    const current = defeat
      ? { pose: 'fall' as const, startedAt: defeat.atMs, endsAt: null }
      : poseAt(spans, atMs)
    return {
      ref,
      hp,
      maxHp,
      pose: current.pose,
      poseStartedAt: current.startedAt,
      poseEndsAt: current.endsAt,
      // A fallen fighter carries no effect any more.
      marks: defeat ? [] : marksOf(past, ref, atMs),
      trailHp,
      hurtAge,
    }
  })

  const energy = { ally: 0, enemy: 0 }
  for (const event of past) if (event.kind === 'energy') energy[event.side] = event.energy

  const floats = past.flatMap((event): Float[] => {
    if (atMs - event.atMs >= FLOAT_MS) return []
    if (event.kind === 'hit') {
      return [
        {
          target: event.target,
          amount: event.damage,
          kind: 'damage',
          age: atMs - event.atMs,
          hit: { source: event.source, cause: strikeCause(event.cause) },
        },
      ]
    }
    if (event.kind === 'heal' || event.kind === 'shield') {
      return [
        { target: event.target, amount: event.amount, kind: event.kind, age: atMs - event.atMs },
      ]
    }
    return []
  })

  const strikes = log.events.flatMap((event): Strike[] => {
    if (event.kind !== 'hit') return []
    const age = atMs - event.atMs
    if (age < -STRIKE_LEAD_MS || age >= STRIKE_MS) return []
    return [{ source: event.source, target: event.target, cause: strikeCause(event.cause), age }]
  })

  const pulses = past.flatMap((event): Pulse[] => {
    const age = atMs - event.atMs
    if (age >= PULSE_MS) return []
    if (event.kind === 'heal' || event.kind === 'shield') {
      return [{ target: event.target, kind: event.kind, age }]
    }
    // A heal over time starts with the flourish of a heal; its ticks bring their own.
    if (event.kind === 'hot') return [{ target: event.target, kind: 'heal', age }]
    if (event.kind === 'modifier') return [{ target: event.target, kind: event.direction, age }]
    if (event.kind === 'control' || event.kind === 'dot' || event.kind === 'conversion') {
      return [{ target: event.target, kind: event.kind, age }]
    }
    return []
  })

  return { fighters, energy, floats, strikes, pulses, over: atMs >= log.endMs }
}

function slotOf(index: number): 1 | 2 | 3 {
  return index === 0 ? 1 : index === 1 ? 2 : 3
}

// The walk to the next stop fills the end of the rest between battles.
const WALK_MS = 1000

/**
 * Where the team stands on its map's path, in stops: battle `index` is fought on stop `index`, and
 * the last `WALK_MS` of the rest before it walks there from the stop before. A won battle walks on
 * on the same clock, since the next one starts `REST_MS` after it ends. `now` is server time.
 */
export function walkAt(
  scene: { index: number; startsAt: number; log: BattleLog },
  now: number,
): { stop: number; walking: boolean } {
  const ahead = scene.startsAt - now
  if (ahead > 0) {
    const left = Math.min(1, ahead / WALK_MS)
    return { stop: scene.index - left, walking: left > 0 && left < 1 }
  }
  const sinceEnd = now - scene.startsAt - scene.log.endMs
  if (scene.log.outcome !== 'victory' || sinceEnd <= REST_MS - WALK_MS) {
    return { stop: scene.index, walking: false }
  }
  const done = Math.min(1, (sinceEnd - (REST_MS - WALK_MS)) / WALK_MS)
  return { stop: scene.index + done, walking: done < 1 }
}

// The walk is laid out a block at a time, so any stretch of it is quick to work out.
const WALK_BLOCK = 1760

// A number in [0, 1) that is always the same for the same block, row and draw.
function scatter(stretch: number, side: number, draw: number): number {
  let hash = Math.imul(stretch ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(side + 7, 0xc2b2ae35) ^ draw
  hash = Math.imul(hash ^ (hash >>> 16), 0x7feb352d)
  hash = Math.imul(hash ^ (hash >>> 15), 0x846ca68b)
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296
}

/** One row of the walk's objects: how far from its line they stand, from and to. */
export type WalkLane = readonly [number, number]

/** Where the walk's objects stand on either side, in ground pixels: rows from near it outward. */
export interface WalkLanes {
  /** Up-right of the line. */
  up: readonly WalkLane[]
  /** Down-left of the line, where the fighters stand further out. */
  down: readonly WalkLane[]
}

/**
 * The objects lining the walk within `reach` of the point `along` ground pixels up the way: which
 * of the kinds (`sizes` gives each one's width and height), where its foot stands in ground pixels
 * (the way runs up-left at 2:1 from the origin), and how it is drawn. Each row stands its objects
 * one after the other, each clear of the last, so none covers another. Down-left of the line a
 * taller object stands further out, so its top never rises into the fight. Every pass over a
 * stretch gets the same ones.
 */
export function walkDecor(
  along: number,
  reach: number,
  sizes: readonly { width: number; height: number }[],
  lanes: WalkLanes,
): { kind: number; x: number; y: number; flip: boolean; scale: number }[] {
  if (sizes.length <= 0) return []
  const root = Math.sqrt(5)
  const rows = [
    ...lanes.up.map((lane) => ({ side: 1, lane })),
    ...lanes.down.map((lane) => ({ side: -1, lane })),
  ]
  const items: { kind: number; x: number; y: number; flip: boolean; scale: number }[] = []
  const first = Math.floor((along - reach) / WALK_BLOCK)
  const last = Math.floor((along + reach) / WALK_BLOCK)
  for (let block = first; block <= last; block++) {
    rows.forEach(({ side, lane: [from, to] }, row) => {
      let cursor = (block + scatter(block, row, 999) * 0.11) * WALK_BLOCK
      for (let slot = 0; ; slot++) {
        const draw = (n: number) => scatter(block, row * 3 + side, n + slot * 8)
        const kind = Math.floor(draw(3) * sizes.length)
        const size = sizes[kind] ?? { width: 0, height: 0 }
        const scale = 0.85 + draw(5) * 0.3
        // Going a way up the walk moves 2a / root 5 across the screen: half the object's width,
        // trimmed where foliage and rock thin out, is this far along.
        const half = (size.width * scale * 0.7 * root) / 4
        const at = cursor + half
        cursor = at + half + 5 + draw(1) * 45
        if (cursor > (block + 1) * WALK_BLOCK) break
        if (Math.abs(at - along) > reach) continue
        // Rising by h moves a point 2h / root 5 across the line, toward the up-right side.
        const rise = side < 0 ? (size.height * scale * 2) / root : 0
        const off = side * (from + rise + draw(2) * Math.max(0, to - from))
        items.push({
          kind,
          // Up the way is (-2, -1) and across it (1, -2), both over the root of 5.
          x: (-2 * at + off) / root,
          y: (-at - 2 * off) / root,
          flip: draw(4) < 0.5,
          scale,
        })
      }
    })
  }
  return items
}

// The ground's small details fall one or none to each square of this side.
const DETAIL_CELL = 150

/**
 * The small things lying flat on the walk's ground within `reach` of the point `along` ground
 * pixels up the way and `across` either side of it: which of `kinds`, where in ground pixels, and
 * how it is drawn. They lie under the fighters, so they may fall anywhere, even on the way.
 */
export function walkDetails(
  along: number,
  reach: number,
  across: number,
  kinds: number,
): { kind: number; x: number; y: number; flip: boolean; scale: number }[] {
  if (kinds <= 0) return []
  const root = Math.sqrt(5)
  const items: { kind: number; x: number; y: number; flip: boolean; scale: number }[] = []
  const reachCells = Math.ceil(across / DETAIL_CELL)
  const first = Math.floor((along - reach) / DETAIL_CELL)
  const last = Math.floor((along + reach) / DETAIL_CELL)
  for (let cell = first; cell <= last; cell++) {
    for (let side = -reachCells; side < reachCells; side++) {
      // The cell's own numbers, apart from those of the objects lining the walk.
      const draw = (n: number) => scatter(cell, side + 1000, n)
      if (draw(0) < 0.45) continue
      const at = (cell + draw(1)) * DETAIL_CELL
      const off = (side + draw(2)) * DETAIL_CELL
      items.push({
        kind: Math.floor(draw(3) * kinds),
        x: (-2 * at + off) / root,
        y: (-at - 2 * off) / root,
        flip: draw(4) < 0.5,
        scale: 0.8 + draw(5) * 0.4,
      })
    }
  }
  return items
}
