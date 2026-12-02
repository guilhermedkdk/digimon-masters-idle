import { ENERGY_CAPACITY, MAX_BATTLE_MS } from './balance'
import { affinity, mitigation } from './damage'
import { maxHp, naturalStats } from './stats'
import type {
  AllyTarget,
  BattleEvent,
  BattleLog,
  BattleMode,
  Combatant,
  Curve,
  Effect,
  EnemyTarget,
  FighterRef,
  Magnitude,
  Modifiable,
  Passive,
  Sheet,
  Side,
  Stats,
  Team,
} from './types'

interface Modifier {
  property: Modifiable
  direction: 'buff' | 'debuff'
  intensity: number
  expiresAt: number
}

interface Dot {
  source: Fighter
  fraction: number
  tickMs: number
  nextTickAt: number
  expiresAt: number
}

interface Fighter {
  ref: FighterRef
  sheet: Sheet
  level: number
  natural: Stats
  maxHp: number
  hp: number
  // Milliseconds of the basic interval already charged, at the normal rate.
  basicProgress: number
  modifiers: Modifier[]
  shield: { amount: number; expiresAt: number } | null
  stunnedUntil: number
  dots: Dot[]
}

interface Execution {
  fighter: Fighter
  appliesAt: number
  endsAt: number
  applied: boolean
}

interface SideState {
  fighters: Fighter[]
  energy: number
  // Fighters still to act in the running skill sequence; null when none is running.
  queue: Fighter[] | null
  current: Execution | null
}

const SLOTS = [1, 2, 3] as const

// Absorbs float error in the basic clock, so a slowed basic is never a millisecond late.
const EPSILON = 1e-9

function isBasicDue(fighter: Fighter): boolean {
  return fighter.basicProgress >= fighter.sheet.basic.intervalMs - EPSILON
}

function createFighter(combatant: Combatant, side: Side, index: number): Fighter {
  const natural = naturalStats({ ...combatant.sheet, level: combatant.level, size: combatant.size })
  const full = maxHp(combatant)
  const hp = Math.min(full, Math.max(0, Math.round(combatant.hp ?? full)))
  const slot = SLOTS[index] ?? 3
  return {
    ref: { side, slot },
    sheet: combatant.sheet,
    level: combatant.level,
    natural,
    maxHp: full,
    hp,
    basicProgress: 0,
    modifiers: [],
    shield: null,
    stunnedUntil: 0,
    dots: [],
  }
}

function isAlive(fighter: Fighter): boolean {
  return fighter.hp > 0
}

// The compressed curve of formulas 3.1.1 at a given SKI.
function curveAt(curve: Curve, ski: number): number {
  const x = (Math.max(0, ski) / curve.k) ** curve.p
  return curve.min + (curve.max - curve.min) * (x / (1 + x))
}

// Intensity and duration of a buff or debuff, with SKI scaling exactly one of them.
function magnitudeAt(magnitude: Magnitude, ski: number) {
  return magnitude.scales === 'intensity'
    ? { intensity: curveAt(magnitude.intensity, ski), durationMs: magnitude.durationMs }
    : { intensity: magnitude.intensity, durationMs: curveAt(magnitude.durationMs, ski) }
}

/**
 * Runs one battle to the end, deterministically: same input, same log. Time is in whole
 * milliseconds and nobody acts at instant zero. At the same instant each side resolves its skill
 * sequence and then its damage over time, allies first; then every basic ready at that instant
 * lands (C14), allies first and, within a side, the faster one first.
 */
export function simulateBattle(input: {
  mode: BattleMode
  allies: Team
  enemies: Team
  /** The active Tamer's passive, which helps the allies only. */
  tamer?: Passive
}): BattleLog {
  const allies: SideState = {
    fighters: input.allies.map((combatant, index) => createFighter(combatant, 'ally', index)),
    energy: 0,
    queue: null,
    current: null,
  }
  const enemies: SideState = {
    fighters: input.enemies.map((combatant, index) => createFighter(combatant, 'enemy', index)),
    energy: 0,
    queue: null,
    current: null,
  }
  const sides = [allies, enemies]
  const start = {
    allies: allies.fighters.map(({ maxHp, hp }) => ({ maxHp, hp })),
    enemies: enemies.fighters.map(({ maxHp, hp }) => ({ maxHp, hp })),
  }
  const events: BattleEvent[] = []
  let now = 0

  const sideOf = (fighter: Fighter) => (fighter.ref.side === 'ally' ? allies : enemies)
  const opponentsOf = (fighter: Fighter) => (fighter.ref.side === 'ally' ? enemies : allies)
  const isDown = (side: SideState) => !side.fighters.some(isAlive)
  const isOver = () => isDown(allies) || isDown(enemies)
  const isStunned = (fighter: Fighter) => fighter.stunnedUntil > now

  // The Tamer's bonus of one kind for this fighter: only allies get it.
  const bonus = (fighter: Fighter, kind: Passive['kind']) =>
    fighter.ref.side === 'ally' && input.tamer?.kind === kind ? input.tamer.bonus : 0

  // The strongest active modifier in one direction; weaker ones wait with their own timers.
  function strongest(fighter: Fighter, property: Modifiable, direction: 'buff' | 'debuff') {
    let best = 0
    for (const modifier of fighter.modifiers) {
      if (modifier.property !== property || modifier.direction !== direction) continue
      if (modifier.expiresAt > now) best = Math.max(best, modifier.intensity)
    }
    return best
  }

  function modified(fighter: Fighter, property: Modifiable, base: number) {
    return (
      base *
      (1 + strongest(fighter, property, 'buff')) *
      (1 - strongest(fighter, property, 'debuff'))
    )
  }

  // The Tamer's ATK bonus comes before every other modifier (GDD T15).
  const effective = (fighter: Fighter, stat: 'atk' | 'ski' | 'def') =>
    modified(
      fighter,
      stat,
      fighter.natural[stat] * (stat === 'atk' ? 1 + bonus(fighter, 'atk') : 1),
    )

  // How fast the basic interval charges: 0 while stunned, below 1 while slowed.
  const basicRate = (fighter: Fighter) =>
    isStunned(fighter) ? 0 : modified(fighter, 'basicRate', 1 + bonus(fighter, 'basicRate'))

  const hasDot = (fighter: Fighter) => fighter.dots.some((dot) => dot.expiresAt > now)

  function enemyTargets(source: Fighter, target: EnemyTarget): Fighter[] {
    const living = opponentsOf(source).fighters.filter(isAlive)
    return target === 'allEnemies' ? living : living.slice(0, 1)
  }

  function allyTargets(source: Fighter, target: AllyTarget): Fighter[] {
    if (target === 'self') return isAlive(source) ? [source] : []
    const living = sideOf(source).fighters.filter(isAlive)
    return target === 'allAllies' ? living : living.slice(0, 1)
  }

  function hit(source: Fighter, target: Fighter, raw: number, cause: 'basic' | 'skill' | 'dot') {
    let damage = 0
    if (raw > 0) {
      const reduced =
        raw *
        (1 -
          mitigation({
            defense: effective(target, 'def'),
            attackerLevel: source.level,
            defenderLevel: target.level,
          })) *
        affinity({ attacker: source.sheet.affinity, target: target.sheet.affinity }) *
        (1 + bonus(source, 'damage'))
      damage = Math.max(1, Math.round(reduced))
    }
    let absorbed = 0
    if (target.shield && target.shield.expiresAt > now) {
      absorbed = Math.min(damage, target.shield.amount)
      target.shield.amount -= absorbed
    }
    target.hp = Math.max(0, target.hp - (damage - absorbed))
    events.push({
      kind: 'hit',
      atMs: now,
      source: source.ref,
      target: target.ref,
      cause,
      damage,
      ...(absorbed > 0 ? { absorbed } : {}),
      hp: target.hp,
    })
    if (target.hp === 0) defeat(target)
  }

  function defeat(fighter: Fighter) {
    events.push({ kind: 'defeat', atMs: now, fighter: fighter.ref })
    // A fallen executor loses what it had not applied (H5) and keeps its window, as an
    // interruption does (C15; provisional for a fall, DEV-06).
    const execution = sideOf(fighter).current
    if (execution?.fighter === fighter) execution.applied = true
  }

  function gainEnergy(fighter: Fighter) {
    const side = sideOf(fighter)
    side.energy += Math.round(fighter.sheet.basic.energy * (1 + bonus(fighter, 'energy')))
    events.push({ kind: 'energy', atMs: now, side: fighter.ref.side, energy: side.energy })
    if (side.energy < ENERGY_CAPACITY) return
    // The whole bar is spent at once; any excess is lost (provisional).
    side.energy = 0
    events.push({ kind: 'energy', atMs: now, side: fighter.ref.side, energy: 0 })
    side.queue = side.fighters.filter(isAlive)
    startNextSkill(side)
  }

  function startNextSkill(side: SideState) {
    side.current = null
    const fighter = side.queue?.shift()
    if (!fighter) {
      side.queue = null
      return
    }
    // A fallen or stunned Digimon cannot start its skill, so the sequence moves on (the skip of
    // a stunned one is provisional, DEV-06).
    if (!isAlive(fighter) || isStunned(fighter)) {
      startNextSkill(side)
      return
    }
    const { applicationMs, executionMs } = fighter.sheet.skill
    side.current = {
      fighter,
      appliesAt: now + applicationMs,
      endsAt: now + executionMs,
      applied: false,
    }
    events.push({ kind: 'skillStart', atMs: now, fighter: fighter.ref })
  }

  function applySkill(source: Fighter, effect: Effect) {
    const ski = effective(source, 'ski')
    switch (effect.kind) {
      case 'damage':
        for (const target of enemyTargets(source, effect.target)) {
          hit(source, target, ski * effect.coefficient, 'skill')
        }
        return
      case 'heal':
        for (const target of allyTargets(source, effect.target)) {
          const amount = Math.min(
            target.maxHp - target.hp,
            Math.round(ski * effect.coefficient * (1 + bonus(source, 'heal'))),
          )
          target.hp += amount
          events.push({
            kind: 'heal',
            atMs: now,
            source: source.ref,
            target: target.ref,
            amount,
            hp: target.hp,
          })
        }
        return
      case 'shield':
        for (const target of allyTargets(source, effect.target)) {
          const amount = Math.round(ski * effect.coefficient * (1 + bonus(source, 'shield')))
          const remaining =
            target.shield && target.shield.expiresAt > now ? target.shield.amount : 0
          // Shields never add up: a new one replaces the current only when it is larger (H11).
          if (amount <= remaining) continue
          target.shield = { amount, expiresAt: now + effect.durationMs }
          events.push({
            kind: 'shield',
            atMs: now,
            source: source.ref,
            target: target.ref,
            amount,
            untilMs: now + effect.durationMs,
          })
        }
        return
      case 'buff':
      case 'debuff': {
        const direction = effect.kind
        const targets =
          effect.kind === 'buff'
            ? allyTargets(source, effect.target)
            : enemyTargets(source, effect.target)
        const magnitude = magnitudeAt(effect.magnitude, ski)
        const { intensity } = magnitude
        // Matt stretches debuffs after the SKI curve (GDD 12.24).
        const stretch = effect.kind === 'debuff' ? 1 + bonus(source, 'debuffDuration') : 1
        const durationMs = Math.round(magnitude.durationMs * stretch)
        for (const target of targets) {
          target.modifiers.push({
            property: effect.property,
            direction,
            intensity,
            expiresAt: now + durationMs,
          })
          events.push({
            kind: 'modifier',
            atMs: now,
            source: source.ref,
            target: target.ref,
            property: effect.property,
            direction,
            intensity,
            untilMs: now + durationMs,
          })
        }
        return
      }
      case 'control': {
        const durationMs = Math.round(
          curveAt(effect.durationMs, ski) * (1 + bonus(source, 'controlDuration')),
        )
        for (const target of enemyTargets(source, effect.target)) {
          // Controls never add up: the longer remaining one wins (H12).
          if (now + durationMs <= target.stunnedUntil) continue
          target.stunnedUntil = now + durationMs
          events.push({
            kind: 'control',
            atMs: now,
            source: source.ref,
            target: target.ref,
            untilMs: target.stunnedUntil,
          })
          // Only the executor in its animation is interrupted, never the rest of its queue (C15).
          const execution = sideOf(target).current
          if (execution?.fighter === target) {
            execution.applied = true
            events.push({ kind: 'interrupt', atMs: now, fighter: target.ref })
          }
        }
        return
      }
      case 'dot': {
        const durationMs = Math.round(
          curveAt(effect.durationMs, ski) * (1 + bonus(source, 'dotDuration')),
        )
        for (const target of enemyTargets(source, effect.target)) {
          // Each application ticks on its own clock (formulas 3.1.3).
          target.dots.push({
            source,
            fraction: effect.fractionOfMaxHp,
            tickMs: effect.tickMs,
            nextTickAt: now + effect.tickMs,
            expiresAt: now + durationMs,
          })
          events.push({
            kind: 'dot',
            atMs: now,
            source: source.ref,
            target: target.ref,
            untilMs: now + durationMs,
          })
        }
        return
      }
      default: {
        const unknown: never = effect
        throw new Error(`Unknown effect ${JSON.stringify(unknown)}`)
      }
    }
  }

  function resolveSequence(side: SideState) {
    const execution = side.current
    if (!execution) return
    if (!execution.applied && execution.appliesAt === now) {
      execution.applied = true
      applySkill(execution.fighter, execution.fighter.sheet.skill.effect)
    }
    if (side.current === execution && execution.endsAt === now) startNextSkill(side)
  }

  // Ticks due now from damage over time applied by this side.
  function tickDots(side: SideState) {
    const targets = (side === allies ? enemies : allies).fighters
    for (const target of targets) {
      for (const dot of target.dots) {
        if (isOver() || !isAlive(target)) break
        if (dot.source.ref.side !== (side === allies ? 'ally' : 'enemy')) continue
        if (dot.nextTickAt !== now) continue
        dot.nextTickAt += dot.tickMs
        hit(dot.source, target, dot.fraction * target.maxHp, 'dot')
      }
      target.dots = target.dots.filter((dot) => dot.nextTickAt <= dot.expiresAt)
    }
  }

  // Effective basics per millisecond, modifiers included.
  const frequency = (fighter: Fighter) => basicRate(fighter) / fighter.sheet.basic.intervalMs

  // Every basic ready now lands, even when its executor falls to a simultaneous hit from the
  // other side (C14). Within a side the faster basic goes first, then the lower slot (C14
  // candidate, provisional).
  function fireBasics() {
    const ready = sides.flatMap((side) =>
      side.queue
        ? []
        : side.fighters
            .filter((fighter) => isAlive(fighter) && !isStunned(fighter) && isBasicDue(fighter))
            .sort((a, b) => frequency(b) - frequency(a) || a.ref.slot - b.ref.slot),
    )
    for (const fighter of ready) {
      // A bar that filled earlier this instant suspends the rest of its side's basics.
      if (sideOf(fighter).queue) continue
      const target = enemyTargets(fighter, 'firstEnemy')[0]
      fighter.basicProgress = 0
      if (!target) continue
      // Mako only helps against targets already under a DoT.
      const raw =
        effective(fighter, 'atk') *
        fighter.sheet.basic.coefficient *
        (hasDot(target) ? 1 + bonus(fighter, 'atkVsDot') : 1)
      hit(fighter, target, raw, 'basic')
      if (input.mode === 'boss' && isAlive(fighter)) gainEnergy(fighter)
    }
  }

  function nextEventAt(): number {
    const times: number[] = []
    for (const side of sides) {
      if (side.current) {
        if (!side.current.applied) times.push(side.current.appliesAt)
        times.push(side.current.endsAt)
      }
      for (const fighter of side.fighters.filter(isAlive)) {
        const rate = basicRate(fighter)
        if (!side.queue && rate > 0) {
          const remaining = fighter.sheet.basic.intervalMs - fighter.basicProgress
          times.push(now + Math.max(0, Math.ceil(remaining / rate - EPSILON)))
        }
        // Status changes alter rates and stats, so each expiry is an event of its own.
        for (const modifier of fighter.modifiers) {
          if (modifier.expiresAt > now) times.push(modifier.expiresAt)
        }
        if (fighter.stunnedUntil > now) times.push(fighter.stunnedUntil)
        for (const dot of fighter.dots) times.push(dot.nextTickAt)
      }
    }
    return Math.min(...times)
  }

  while (!isOver()) {
    const next = nextEventAt()
    if (next > MAX_BATTLE_MS) {
      now = MAX_BATTLE_MS
      break
    }
    for (const side of sides) {
      // Basics pause during their side's sequence and resume where they stopped (C13).
      if (side.queue) continue
      for (const fighter of side.fighters.filter(isAlive)) {
        fighter.basicProgress += (next - now) * basicRate(fighter)
      }
    }
    now = next
    for (const fighter of [...allies.fighters, ...enemies.fighters]) {
      fighter.modifiers = fighter.modifiers.filter((modifier) => modifier.expiresAt > now)
    }

    for (const side of sides) {
      if (isOver()) break
      resolveSequence(side)
      tickDots(side)
    }
    if (!isOver()) fireBasics()
  }

  return {
    outcome: isDown(allies) ? 'defeat' : isDown(enemies) ? 'victory' : 'impasse',
    endMs: now,
    start,
    events,
    end: {
      allies: allies.fighters.map(({ hp }) => hp),
      enemies: enemies.fighters.map(({ hp }) => hp),
    },
  }
}
