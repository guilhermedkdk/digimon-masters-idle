import type { BattleEvent, BattleLog, FighterRef, Modifiable } from '@dmi/game'

/** What a fighter is doing in the frame. */
export type Pose = 'idle' | 'hit' | 'skill' | 'fall'

/**
 * An effect still running on a fighter; `conversion` is Digital Hazard's Berserk and `taunt` marks
 * an enemy whose basics a taunt draws.
 */
export type Mark =
  | 'buff'
  | 'debuff'
  | 'shield'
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
  /** Battle time the pose began, so its animation can play from the start. */
  poseStartedAt: number
  /** Effects running on it, in the order of `Mark`. */
  marks: Mark[]
}

/** A number floating over a fighter after a hit, a heal or a shield. */
export interface Float {
  target: FighterRef
  amount: number
  kind: 'damage' | 'heal' | 'shield'
  /** Milliseconds since it appeared. */
  age: number
}

/** The battle at one instant, ready to draw. */
export interface Frame {
  fighters: StagedFighter[]
  energy: { ally: number; enemy: number }
  floats: Float[]
  over: boolean
}

// A basic attack winds up before its hit lands and recovers after it.
const ATTACK_LEAD_MS = 250
const ATTACK_MS = 600
const FLOAT_MS = 900

const sameRef = (a: FighterRef, b: FighterRef) => a.side === b.side && a.slot === b.slot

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
    for (const event of past) {
      if (!('target' in event) || !sameRef(event.target, ref)) continue
      if (event.kind === 'hit' || event.kind === 'heal') hp = event.hp
      // A Fragmentation cuts the max HP for the rest of the battle (H23).
      else if (event.kind === 'fragment') ({ maxHp, hp } = event)
    }
    const defeat = past.find((event) => event.kind === 'defeat' && sameRef(event.fighter, ref))
    if (defeat) return { ref, hp, maxHp, pose: 'fall', poseStartedAt: defeat.atMs, marks: [] }
    const base = { ref, hp, maxHp, marks: marksOf(past, ref, atMs) }

    // An interruption ends the pose early; the skill's window stays reserved all the same (C15).
    const skill = past.findLast(
      (event) =>
        (event.kind === 'skillStart' || event.kind === 'interrupt') && sameRef(event.fighter, ref),
    )
    if (skill?.kind === 'skillStart' && atMs < skill.endsAtMs) {
      return { ...base, pose: 'skill', poseStartedAt: skill.atMs }
    }

    // A basic counts from its wind-up, which starts before the hit is in the past.
    const attack = log.events.find(
      (event) =>
        event.kind === 'hit' &&
        event.cause === 'basic' &&
        sameRef(event.source, ref) &&
        atMs >= event.atMs - ATTACK_LEAD_MS &&
        atMs < event.atMs - ATTACK_LEAD_MS + ATTACK_MS,
    )
    if (attack) return { ...base, pose: 'hit', poseStartedAt: attack.atMs - ATTACK_LEAD_MS }

    return { ...base, pose: 'idle', poseStartedAt: 0 }
  })

  const energy = { ally: 0, enemy: 0 }
  for (const event of past) if (event.kind === 'energy') energy[event.side] = event.energy

  const floats = past.flatMap((event): Float[] => {
    if (atMs - event.atMs >= FLOAT_MS) return []
    if (event.kind === 'hit') {
      return [
        { target: event.target, amount: event.damage, kind: 'damage', age: atMs - event.atMs },
      ]
    }
    if (event.kind === 'heal' || event.kind === 'shield') {
      return [
        { target: event.target, amount: event.amount, kind: event.kind, age: atMs - event.atMs },
      ]
    }
    return []
  })

  return { fighters, energy, floats, over: atMs >= log.endMs }
}

function slotOf(index: number): 1 | 2 | 3 {
  return index === 0 ? 1 : index === 1 ? 2 : 3
}
