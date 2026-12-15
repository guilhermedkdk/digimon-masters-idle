import {
  type BattleEvent,
  type BattleLog,
  ENERGY_CAPACITY,
  type FighterRef,
  type Modifiable,
  REST_MS,
  type Side,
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

/** How long what a basic added to a bar stays lit before it settles. */
export const GAIN_MS = 380
/** How long a full bar flares as it is spent. */
export const BURST_MS = 420
/** How long a spark flies from the Digimon that struck to the bar it feeds. */
export const SPARK_MS = 320

/** A side's energy bar at one instant of a boss fight. */
export interface EnergyBar {
  /** What the bar holds, in tenths of a point. */
  value: number
  /** The gain still settling: what the bar held before it and the time since. */
  gain: { from: number; age: number } | null
  /** Milliseconds since the full bar was spent, while it flares; null otherwise. */
  burstAge: number | null
}

/** The bar of `side` at `atMs`, read from the log's energy events. */
export function energyAt(input: { log: BattleLog; side: Side; atMs: number }): EnergyBar {
  const { log, side, atMs } = input
  let value = 0
  let gain: { from: number; atMs: number } | null = null
  let burstAt: number | null = null
  for (const event of log.events) {
    if (event.atMs > atMs) break
    if (event.kind !== 'energy' || event.side !== side) continue
    // The charge a fight starts with is no gain.
    if (event.energy > value && event.atMs > 0) gain = { from: value, atMs: event.atMs }
    if (event.energy === 0 && value >= ENERGY_CAPACITY) burstAt = event.atMs
    value = event.energy
  }
  return {
    value,
    gain: gain && atMs - gain.atMs < GAIN_MS ? { from: gain.from, age: atMs - gain.atMs } : null,
    burstAge: burstAt !== null && atMs - burstAt < BURST_MS ? atMs - burstAt : null,
  }
}

/** A skill of a sequence: who casts it and its window. */
export type SkillCast = Extract<BattleEvent, { kind: 'skillStart' }>

/**
 * The sequence of skills the last full bar of `side` set off, while it runs: every cast in order,
 * the ones still to come included. Null between sequences.
 */
export function sequenceAt(input: {
  log: BattleLog
  side: Side
  atMs: number
}): SkillCast[] | null {
  const { log, side, atMs } = input
  let burstAt: number | null = null
  let value = 0
  for (const event of log.events) {
    if (event.atMs > atMs) break
    if (event.kind !== 'energy' || event.side !== side) continue
    if (event.energy === 0 && value >= ENERGY_CAPACITY) burstAt = event.atMs
    value = event.energy
  }
  if (burstAt === null) return null
  // Each skill starts as the one before it ends (D13).
  const run: SkillCast[] = []
  let next = burstAt
  for (const event of log.events) {
    if (event.kind !== 'skillStart' || event.fighter.side !== side || event.atMs !== next) continue
    run.push(event)
    next = event.endsAtMs
  }
  const last = run.at(-1)
  return last && atMs < last.endsAtMs ? run : null
}

/**
 * The slots of `side` in the order their skills run, as the battle's sequences show it; whoever
 * never casts comes last, in slot order.
 */
export function castOrder(log: BattleLog, side: Side, count: number): number[] {
  const order: number[] = []
  for (const event of log.events) {
    if (event.kind !== 'skillStart' || event.fighter.side !== side) continue
    if (!order.includes(event.fighter.slot)) order.push(event.fighter.slot)
  }
  for (let slot = 1; slot <= count; slot++) if (!order.includes(slot)) order.push(slot)
  return order
}

/** A basic's share of energy on its way to the bar. */
export interface EnergySpark {
  side: Side
  source: FighterRef
  /** Battle time the bar gains it. */
  landsAt: number
  /** What the bar holds once it lands, in tenths. */
  to: number
}

/** Every basic of the battle that fed a bar, in order. */
export function energySparks(log: BattleLog): EnergySpark[] {
  const sparks: EnergySpark[] = []
  const held = { ally: 0, enemy: 0 }
  log.events.forEach((event, index) => {
    if (event.kind !== 'energy') return
    const before = held[event.side]
    held[event.side] = event.energy
    if (event.atMs === 0 || event.energy <= before) return
    // The basic that paid it is logged right before, at the same instant.
    for (let back = index - 1; back >= 0; back--) {
      const hit = log.events[back]
      if (!hit || hit.atMs !== event.atMs) break
      if (hit.kind === 'hit' && hit.cause === 'basic' && hit.source.side === event.side) {
        sparks.push({ side: event.side, source: hit.source, landsAt: event.atMs, to: event.energy })
        break
      }
    }
  })
  return sparks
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
  scene: {
    index: number
    startsAt: number
    log: BattleLog
    /** When the walk in ends, if before the start: a boss's intro covers the wait. */
    arrivesAt?: number
    /** When the walk on ends, if not a rest after the battle: a boss's outcome holds the team. */
    leavesAt?: number
  },
  now: number,
): { stop: number; walking: boolean } {
  if (now < scene.startsAt) {
    const ahead = Math.max(0, (scene.arrivesAt ?? scene.startsAt) - now)
    const left = Math.min(1, ahead / WALK_MS)
    return { stop: scene.index - left, walking: left > 0 && left < 1 }
  }
  const leavesAt = scene.leavesAt ?? scene.startsAt + scene.log.endMs + REST_MS
  const walked = now - (leavesAt - WALK_MS)
  if (scene.log.outcome !== 'victory' || walked <= 0) {
    return { stop: scene.index, walking: false }
  }
  const done = Math.min(1, walked / WALK_MS)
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

/** One object of the walk: which kind, where its foot stands in ground pixels, how it is drawn. */
export interface WalkItem {
  kind: number
  x: number
  y: number
  flip: boolean
  scale: number
}

type Size = { width: number; height: number }

// The ground an object covers on screen, trimmed at the sides and top where foliage and rock thin
// out: from its foot up most of its height, a little below it for its shadow.
function cover(item: WalkItem, size: Size) {
  const half = (size.width * item.scale * 0.8) / 2
  return {
    left: item.x - half,
    right: item.x + half,
    top: item.y - size.height * item.scale * 0.9,
    bottom: item.y + size.height * item.scale * 0.08,
  }
}

function overlaps(a: ReturnType<typeof cover>, b: ReturnType<typeof cover>) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
}

// Every object one block's rows draw, before any gives way.
function blockItems(block: number, sizes: readonly Size[], lanes: WalkLanes): WalkItem[] {
  const root = Math.sqrt(5)
  const rows = [
    ...lanes.up.map((lane) => ({ side: 1, lane })),
    ...lanes.down.map((lane) => ({ side: -1, lane })),
  ]
  const items: WalkItem[] = []
  rows.forEach(({ side, lane: [from, to] }, row) => {
    let cursor = (block + scatter(block, row, 999) * 0.11) * WALK_BLOCK
    for (let slot = 0; ; slot++) {
      const draw = (n: number) => scatter(block, row * 3 + side, n + slot * 8)
      const kind = Math.floor(draw(3) * sizes.length)
      const size = sizes[kind] ?? { width: 0, height: 0 }
      const scale = 0.85 + draw(5) * 0.3
      // Going a way up the walk moves 2a / root 5 across the screen: half the object's width is
      // this far along.
      const half = (size.width * scale * 0.8 * root) / 4
      const at = cursor + half
      cursor = at + half + 30 + draw(1) * 110
      if (cursor > (block + 1) * WALK_BLOCK) break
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
  return items
}

/**
 * The objects lining the walk within `reach` of the point `along` ground pixels up the way, in the
 * rows `lanes` gives (`sizes` gives each kind's width and height). No object covers another: one
 * that would, in its own row or another, gives way to the one laid first. Down-left of the line a
 * taller object stands further out, so its top never rises into the fight. Every pass over a
 * stretch gets the same ones.
 */
export function walkDecor(
  along: number,
  reach: number,
  sizes: readonly Size[],
  lanes: WalkLanes,
): WalkItem[] {
  if (sizes.length <= 0) return []
  const root = Math.sqrt(5)
  const size = (item: WalkItem) => sizes[item.kind] ?? { width: 0, height: 0 }
  const items: WalkItem[] = []
  const first = Math.floor((along - reach) / WALK_BLOCK)
  const last = Math.floor((along + reach) / WALK_BLOCK)
  for (let block = first; block <= last; block++) {
    // The block before is laid out whole, so where two blocks meet the result never depends on
    // how far the caller looks: an object yields to any of it that it would touch.
    const kept = blockItems(block - 1, sizes, lanes).map((item) => cover(item, size(item)))
    for (const item of blockItems(block, sizes, lanes)) {
      const box = cover(item, size(item))
      if (kept.some((other) => overlaps(box, other))) continue
      kept.push(box)
      if (Math.abs(-(2 * item.x + item.y) / root - along) <= reach) items.push(item)
    }
  }
  return items
}

// The ground's small details fall one or none to each square of this side.
const DETAIL_CELL = 150

/**
 * The small things lying flat on the walk's ground within `reach` of the point `along` ground
 * pixels up the way and `across` either side of it: which of `kinds`, where in ground pixels, and
 * how it is drawn. They lie under the fighters, so they may fall on the way, but never under one
 * of the walk's `objects`.
 */
export function walkDetails(
  along: number,
  reach: number,
  across: number,
  kinds: number,
  objects: readonly { item: WalkItem; size: Size }[],
): WalkItem[] {
  if (kinds <= 0) return []
  const root = Math.sqrt(5)
  const covered = objects.map(({ item, size }) => cover(item, size))
  const items: WalkItem[] = []
  const reachCells = Math.ceil(across / DETAIL_CELL)
  const first = Math.floor((along - reach) / DETAIL_CELL)
  const last = Math.floor((along + reach) / DETAIL_CELL)
  for (let cell = first; cell <= last; cell++) {
    for (let side = -reachCells; side < reachCells; side++) {
      // The cell's own numbers, apart from those of the objects lining the walk.
      const draw = (n: number) => scatter(cell, side + 1000, n)
      if (draw(0) < 0.7) continue
      const at = (cell + draw(1)) * DETAIL_CELL
      const off = (side + draw(2)) * DETAIL_CELL
      const x = (-2 * at + off) / root
      const y = (-at - 2 * off) / root
      // None lies under an object, where it would seem to hold the object up.
      if (
        covered.some((box) => x > box.left && x < box.right && y > box.top && y < box.bottom + 30)
      ) {
        continue
      }
      items.push({
        kind: Math.floor(draw(3) * kinds),
        x,
        y,
        flip: draw(4) < 0.5,
        scale: 0.8 + draw(5) * 0.4,
      })
    }
  }
  return items
}
