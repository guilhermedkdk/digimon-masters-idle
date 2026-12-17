import {
  type BattleEvent,
  type BattleLog,
  ENERGY_CAPACITY,
  type FighterRef,
  type Modifiable,
  type Side,
} from '@dmi/game'

/** What a fighter is doing in the frame. */
export type Pose = 'idle' | 'hit' | 'skill' | 'fall'

type MarkKind =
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

// What a mark is, apart from its time: a buff, a debuff and an immunity name their property.
type Effect =
  | { kind: 'buff' | 'debuff' | 'immunity'; property: Modifiable }
  | { kind: 'shield' | 'hot' | 'control' | 'dot' | 'bleed' | 'conversion' | 'taunt' }

/**
 * An effect still running on a fighter; `hot` is a heal over time, `conversion` is Digital
 * Hazard's Berserk and `taunt` marks an enemy whose basics a taunt draws. `left` is the share of
 * its time still to run, from 1 down to 0.
 */
export type Mark = Effect & { left: number }

const MARKS: readonly MarkKind[] = [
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
  /** Effects running on it, one per kind and property, in the order the plate shows them. */
  marks: Mark[]
  /** Shield points it still holds; 0 without a shield. */
  shield: number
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
/** Every fall plays over this long, whatever its strip, so every defeat takes the same time. */
export const FALL_MS = 600
/** After the fall, a beat before the deletion burst takes the body away over `DELETE_MS`. */
export const DELETE_DELAY_MS = 150
export const DELETE_MS = 700
/** From the blow that fells a fighter until its deletion is over. */
export const DEFEAT_MS = FALL_MS + DELETE_DELAY_MS + DELETE_MS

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

// The effects on `ref` still running at `atMs`, and its shield points. A shield also ends once
// hits have absorbed it all, a debuff once a cleanse lifts its property and a taunt once its
// taunter falls.
function effectsOn(
  past: BattleEvent[],
  ref: FighterRef,
  atMs: number,
): { marks: Mark[]; shield: number } {
  let running: { effect: Effect; fromMs: number; untilMs: number }[] = []
  let shield = 0
  const fallen = (fighter: FighterRef) =>
    past.some((event) => event.kind === 'defeat' && sameRef(event.fighter, fighter))
  for (const event of past) {
    if (!('target' in event) || !sameRef(event.target, ref)) continue
    const span = { fromMs: event.atMs, untilMs: 'untilMs' in event ? event.untilMs : event.atMs }
    switch (event.kind) {
      case 'hit':
        // `absorbed` counts shield points, which a shield bonus spends faster than damage (H19).
        if (event.absorbed) shield -= event.absorbed
        break
      case 'shield':
        // A new shield takes the place of the one before it.
        shield = event.amount
        running = running.filter(({ effect }) => effect.kind !== 'shield')
        running.push({ effect: { kind: 'shield' }, ...span })
        break
      case 'modifier':
        running.push({ effect: { kind: event.direction, property: event.property }, ...span })
        break
      case 'cleanse':
        running = running.filter(
          ({ effect }) => effect.kind !== 'debuff' || effect.property !== event.property,
        )
        break
      case 'taunt':
        if (!fallen(event.source)) running.push({ effect: { kind: 'taunt' }, ...span })
        break
      case 'immunity':
        running.push({ effect: { kind: 'immunity', property: event.property }, ...span })
        break
      case 'control':
      case 'dot':
      case 'hot':
      case 'bleed':
      case 'conversion':
        running.push({ effect: { kind: event.kind }, ...span })
        break
    }
  }
  // Applied again, an effect shows once, on the time of the one that ends last.
  const last = new Map<string, (typeof running)[number]>()
  for (const each of running) {
    if (atMs >= each.untilMs || (each.effect.kind === 'shield' && shield <= 0)) continue
    const key = `${each.effect.kind} ${'property' in each.effect ? each.effect.property : ''}`
    const other = last.get(key)
    if (!other || each.untilMs > other.untilMs) last.set(key, each)
  }
  const marks = [...last.values()]
    .sort((a, b) => MARKS.indexOf(a.effect.kind) - MARKS.indexOf(b.effect.kind))
    .map(({ effect, fromMs, untilMs }) => ({
      ...effect,
      left: untilMs > fromMs ? (untilMs - atMs) / (untilMs - fromMs) : 0,
    }))
  return { marks, shield: last.has('shield ') ? shield : 0 }
}

const EFFECT_KINDS: ReadonlySet<BattleEvent['kind']> = new Set([
  'shield',
  'modifier',
  'control',
  'dot',
  'hot',
  'bleed',
  'conversion',
  'taunt',
  'immunity',
])

/** The fighters that carry an effect at some point of the battle, each once. */
export function markedIn(log: BattleLog): FighterRef[] {
  const found: FighterRef[] = []
  for (const event of log.events) {
    if (!EFFECT_KINDS.has(event.kind) || !('target' in event)) continue
    if (!found.some((ref) => sameRef(ref, event.target))) found.push(event.target)
  }
  return found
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
      ? { pose: 'fall' as const, startedAt: defeat.atMs, endsAt: defeat.atMs + FALL_MS }
      : poseAt(spans, atMs)
    return {
      ref,
      hp,
      maxHp,
      pose: current.pose,
      poseStartedAt: current.startedAt,
      poseEndsAt: current.endsAt,
      // A fallen fighter carries no effect any more.
      ...(defeat ? { marks: [], shield: 0 } : effectsOn(past, ref, atMs)),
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

/** The fighters whose defeat still plays at `atMs`: falling, or being deleted. */
export function deletingAt(input: { log: BattleLog; atMs: number }): FighterRef[] {
  const { log, atMs } = input
  return log.events.flatMap((event) =>
    event.kind === 'defeat' && event.atMs <= atMs && atMs < event.atMs + DEFEAT_MS
      ? [event.fighter]
      : [],
  )
}

/** The Tamer calling one of its Digimon by name. */
export interface Order {
  fighter: FighterRef
  /** Milliseconds since the call began. */
  age: number
}

// The call comes this long before the skill starts.
const ORDER_LEAD_MS = 260
/** How long a call stays up. */
export const ORDER_MS = 1100

/**
 * The call the Tamer is making at `atMs`, the latest one when two overlap: it calls each Digimon
 * of its team whose skill comes, so a battle without skills goes without a call. Null between calls.
 */
export function orderAt(input: { log: BattleLog; atMs: number }): Order | null {
  const { log, atMs } = input
  const last = log.events
    .flatMap((event) =>
      event.kind === 'skillStart' && event.fighter.side === 'ally'
        ? // A skill that opens the battle is called as the battle starts.
          [{ fighter: event.fighter, atMs: Math.max(0, event.atMs - ORDER_LEAD_MS) }]
        : [],
    )
    .findLast((call) => call.atMs <= atMs)
  return last && atMs - last.atMs < ORDER_MS
    ? { fighter: last.fighter, age: atMs - last.atMs }
    : null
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
