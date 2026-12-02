import type { BattleLog, FighterRef } from '@dmi/game'

/** What a fighter is doing in the frame. */
export type Pose = 'idle' | 'hit' | 'skill' | 'fall'

export interface StagedFighter {
  ref: FighterRef
  hp: number
  maxHp: number
  pose: Pose
  /** Battle time the pose began, so its animation can play from the start. */
  poseStartedAt: number
}

/** A number floating over a fighter after a hit or a heal. */
export interface Float {
  target: FighterRef
  amount: number
  kind: 'damage' | 'heal'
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

/**
 * The battle as it stands at `atMs` of battle time: each fighter's HP and pose, each side's
 * energy and the numbers still floating. Pure, so the same log and instant always draw the same.
 * `skillMs` is how long a fighter's skill execution lasts.
 */
export function frameAt(input: {
  log: BattleLog
  atMs: number
  skillMs: (ref: FighterRef) => number
}): Frame {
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
    const { maxHp, hp: startHp } = startOf(ref)
    let hp = startHp
    for (const event of past) {
      if ((event.kind === 'hit' || event.kind === 'heal') && sameRef(event.target, ref)) {
        hp = event.hp
      }
    }
    const base = { ref, hp, maxHp }

    const defeat = past.find((event) => event.kind === 'defeat' && sameRef(event.fighter, ref))
    if (defeat) return { ...base, pose: 'fall', poseStartedAt: defeat.atMs }

    const skill = past.findLast(
      (event) => event.kind === 'skillStart' && sameRef(event.fighter, ref),
    )
    if (skill && atMs < skill.atMs + input.skillMs(ref)) {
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
    if (event.kind === 'heal') {
      return [{ target: event.target, amount: event.amount, kind: 'heal', age: atMs - event.atMs }]
    }
    return []
  })

  return { fighters, energy, floats, over: atMs >= log.endMs }
}

function slotOf(index: number): 1 | 2 | 3 {
  return index === 0 ? 1 : index === 1 ? 2 : 3
}
