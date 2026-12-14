import type { BattleEvent, BattleLog, FighterRef, Modifiable } from '@dmi/game'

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

// The next enemies take this long to walk in; they reach their spots as the battle starts.
const ENTER_MS = 1000
// After a victory the team walks on once the last foe has fallen and begun to vanish.
const WALK_AFTER_VICTORY_MS = 800

/**
 * Between battles: whether the team walks on toward the next one, and how far the next enemies
 * have come in, from 0 (still off the field) to 1 (on their spots). `now` is server time.
 */
export function marchAt(
  scene: { startsAt: number; log: BattleLog },
  now: number,
): { walking: boolean; enemiesIn: number } {
  const ahead = scene.startsAt - now
  if (ahead > 0) return { walking: true, enemiesIn: Math.max(0, 1 - ahead / ENTER_MS) }
  const won = scene.log.outcome === 'victory'
  return {
    walking: won && now - scene.startsAt >= scene.log.endMs + WALK_AFTER_VICTORY_MS,
    enemiesIn: 1,
  }
}
