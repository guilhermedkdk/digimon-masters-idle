import { ENERGY_CAPACITY, MAX_BATTLE_MS } from './balance'
import { affinity, mitigation } from './damage'
import { eln, maxHp, naturalStats } from './stats'
import type {
  AllyTarget,
  BattleEvent,
  BattleLog,
  BattleMode,
  Combatant,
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
  // Digital Hazard's share of natural DEF moved into ATK, while it lasts.
  conversion: { fraction: number; expiresAt: number } | null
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
  // In field order: slot 1 first.
  fighters: Fighter[]
  // The same fighters in the order their skills run (C16).
  skillOrder: Fighter[]
  energy: number
  // Fighters still to act in the running skill sequence; null when none is running.
  queue: Fighter[] | null
  current: Execution | null
}

const SLOTS = [1, 2, 3] as const

// The field priority of MetalGreymon and WereGarurumon, by fixed slot (GDD 12.44).
const PRIORITY = [2, 1, 3] as const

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
    conversion: null,
    stunnedUntil: 0,
    dots: [],
  }
}

function createSide(
  team: Team,
  side: Side,
  skillOrder: readonly (1 | 2 | 3)[] | undefined,
  energy: number,
): SideState {
  const fighters = team.map((combatant, index) => createFighter(combatant, side, index))
  const order = skillOrder ?? fighters.map((fighter) => fighter.ref.slot)
  const inOrder = order.flatMap((slot) => fighters.filter((fighter) => fighter.ref.slot === slot))
  if (order.length !== fighters.length || new Set(inOrder).size !== fighters.length) {
    throw new Error(`The skill order ${order.join(',')} is not a permutation of the team`)
  }
  return { fighters, skillOrder: inOrder, energy, queue: null, current: null }
}

function isAlive(fighter: Fighter): boolean {
  return fighter.hp > 0
}

// Intensity and duration of a buff or debuff, with SKI scaling exactly one of them.
function magnitudeAt(magnitude: Magnitude, executor: { ski: number; level: number }) {
  return magnitude.scales === 'intensity'
    ? { intensity: eln(magnitude.intensity, executor), durationMs: magnitude.durationMs }
    : { intensity: magnitude.intensity, durationMs: eln(magnitude.durationMs, executor) }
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
  /**
   * The ally slots in the order their skills run, a permutation of the team independent of the
   * field formation (C16). Field order when omitted, as for the enemies.
   */
  skillOrder?: readonly (1 | 2 | 3)[]
  /** The enemy slots in the order their skills run; field order when omitted. */
  enemySkillOrder?: readonly (1 | 2 | 3)[]
  /** The energy both bars hold at the start, in tenths, when the encounter precharges them. */
  startEnergy?: number
}): BattleLog {
  const startEnergy = input.startEnergy ?? 0
  const allies = createSide(input.allies, 'ally', input.skillOrder, startEnergy)
  const enemies = createSide(input.enemies, 'enemy', input.enemySkillOrder, startEnergy)
  const sides = [allies, enemies]
  const start = {
    allies: allies.fighters.map(({ maxHp, hp }) => ({ maxHp, hp })),
    enemies: enemies.fighters.map(({ maxHp, hp }) => ({ maxHp, hp })),
  }
  const events: BattleEvent[] = []
  let now = 0
  if (startEnergy > 0) {
    events.push({ kind: 'energy', atMs: 0, side: 'ally', energy: startEnergy })
    events.push({ kind: 'energy', atMs: 0, side: 'enemy', energy: startEnergy })
  }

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

  // A conversion moves natural DEF into ATK before the Tamer's ATK bonus, which comes before
  // every other modifier (GDD T15, 12.28).
  function effective(fighter: Fighter, stat: 'atk' | 'ski' | 'def') {
    const { natural, conversion } = fighter
    const moved = conversion && conversion.expiresAt > now ? conversion.fraction * natural.def : 0
    if (stat === 'atk') {
      return modified(fighter, stat, (natural.atk + moved) * (1 + bonus(fighter, 'atk')))
    }
    return modified(fighter, stat, stat === 'def' ? natural.def - moved : natural[stat])
  }

  // How fast the basic interval charges: 0 while stunned, below 1 while slowed.
  const basicRate = (fighter: Fighter) =>
    isStunned(fighter) ? 0 : modified(fighter, 'basicRate', 1 + bonus(fighter, 'basicRate'))

  const isDebuffed = (fighter: Fighter) =>
    fighter.modifiers.some((each) => each.direction === 'debuff' && each.expiresAt > now)

  // What one raw point of damage from `source` becomes on `target`.
  const damageFactor = (source: Fighter, target: Fighter) =>
    (1 -
      mitigation({
        defense: effective(target, 'def'),
        attackerLevel: source.level,
        defenderLevel: target.level,
      })) *
    affinity({ attacker: source.sheet.affinity, target: target.sheet.affinity }) *
    (1 + bonus(source, 'damage')) *
    // Matt's bonus counts once however many debuffs the target carries (GDD 12.35).
    (isDebuffed(target) ? 1 + bonus(source, 'damageVsDebuffed') : 1)

  const shieldOf = (fighter: Fighter) =>
    fighter.shield && fighter.shield.expiresAt > now ? fighter.shield.amount : 0

  // The raw damage `source` needs to fell `target` (GDD 12.44).
  const effectiveHp = (source: Fighter, target: Fighter) =>
    (target.hp + shieldOf(target)) / damageFactor(source, target)

  // The fighter with the lowest score; a tie goes to the lower slot (provisional).
  function lowest(fighters: Fighter[], score: (fighter: Fighter) => number): Fighter[] {
    let best: Fighter | undefined
    for (const fighter of fighters) if (!best || score(fighter) < score(best)) best = fighter
    return best ? [best] : []
  }

  // While a skill lands, the first enemy its first effect on the first enemy chose stays the target
  // of the later ones, which miss once it falls (D57, D61).
  let pinning = false
  let pinnedFirst: Fighter | undefined

  // A chain picks again after each kill, past the pin (GDD 12.44).
  function enemyTargets(source: Fighter, target: EnemyTarget, repick = false): Fighter[] {
    const living = opponentsOf(source).fighters.filter(isAlive)
    switch (target) {
      case 'firstEnemy':
        if (!pinning || repick) return living.slice(0, 1)
        pinnedFirst ??= living[0]
        return pinnedFirst && isAlive(pinnedFirst) ? [pinnedFirst] : []
      case 'allEnemies':
        return living
      case 'priorityEnemy':
        return PRIORITY.flatMap((slot) => living.filter((each) => each.ref.slot === slot)).slice(
          0,
          1,
        )
      case 'lowestEhp':
        return lowest(living, (each) => effectiveHp(source, each))
      case 'castingEnemy': {
        const casting = opponentsOf(source).current
        return casting && !casting.applied && isAlive(casting.fighter)
          ? [casting.fighter]
          : living.slice(0, 1)
      }
      default: {
        const unknown: never = target
        throw new Error(`Unknown target ${String(unknown)}`)
      }
    }
  }

  function allyTargets(source: Fighter, target: AllyTarget): Fighter[] {
    if (target === 'self') return isAlive(source) ? [source] : []
    const living = sideOf(source).fighters.filter(isAlive)
    if (target === 'allAllies') return living
    if (target === 'lowestHpAlly') return lowest(living, (each) => each.hp / each.maxHp)
    return living.slice(0, 1)
  }

  function hit(source: Fighter, target: Fighter, raw: number, cause: 'basic' | 'skill' | 'dot') {
    // Henry softens enemy basics only, after DEF and affinity and before the shield (GDD 12.28).
    const guard = cause === 'basic' ? 1 - bonus(target, 'basicDamageReduction') : 1
    const damage = raw > 0 ? Math.max(1, Math.round(raw * damageFactor(source, target) * guard)) : 0
    const absorbed = Math.min(damage, shieldOf(target))
    if (target.shield && absorbed > 0) target.shield.amount -= absorbed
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
    // Suppression cuts what this fighter adds, never what the bar already holds (H16).
    side.energy += modified(fighter, 'energyGain', fighter.sheet.basic.energy)
    events.push({ kind: 'energy', atMs: now, side: fighter.ref.side, energy: side.energy })
    if (side.energy < ENERGY_CAPACITY) return
    // The whole bar is spent at once; any excess is lost (provisional).
    side.energy = 0
    events.push({ kind: 'energy', atMs: now, side: fighter.ref.side, energy: 0 })
    side.queue = side.skillOrder.filter(isAlive)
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
    // Ken shortens both the execution and the instant the effects land (GDD 12.35).
    const pace = 1 - bonus(fighter, 'skillSpeed')
    const { applicationMs, executionMs } = fighter.sheet.skill
    const endsAt = now + Math.round(executionMs * pace)
    side.current = {
      fighter,
      appliesAt: now + Math.round(applicationMs * pace),
      endsAt,
      applied: false,
    }
    events.push({ kind: 'skillStart', atMs: now, fighter: fighter.ref, endsAtMs: endsAt })
  }

  function applyEffect(source: Fighter, effect: Effect) {
    const ski = effective(source, 'ski')
    const executor = { ski, level: source.level }
    switch (effect.kind) {
      case 'damage': {
        if (effect.chain === undefined) {
          for (const target of enemyTargets(source, effect.target)) {
            hit(source, target, ski * effect.coefficient, 'skill')
          }
          return
        }
        // The chain picks again after every kill and stops at the first hit that leaves its
        // target standing (GDD 12.44).
        let raw = ski * effect.coefficient
        let target = enemyTargets(source, effect.target)[0]
        while (target) {
          hit(source, target, raw, 'skill')
          if (isAlive(target)) return
          raw *= effect.chain
          target = enemyTargets(source, effect.target, true)[0]
        }
        return
      }
      case 'heal':
        for (const target of allyTargets(source, effect.target)) {
          // Anticure cuts the heal after the executor's own bonuses (H17).
          const amount = Math.min(
            target.maxHp - target.hp,
            Math.round(
              modified(
                target,
                'healReceived',
                ski * effect.coefficient * (1 + bonus(source, 'heal')),
              ),
            ),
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
          // Shields never add up: a new one replaces the current only when it is larger (H11).
          if (amount <= shieldOf(target)) continue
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
        const magnitude = magnitudeAt(effect.magnitude, executor)
        const { intensity } = magnitude
        const durationMs = Math.round(magnitude.durationMs)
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
        const durationMs = Math.round(eln(effect.durationMs, executor))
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
        const durationMs = Math.round(eln(effect.durationMs, executor))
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
      case 'conversion': {
        if (!isAlive(source)) return
        const untilMs = now + Math.round(eln(effect.durationMs, executor))
        // A new one renews the current, always from natural DEF, so it never converts twice.
        source.conversion = { fraction: effect.fraction, expiresAt: untilMs }
        events.push({
          kind: 'conversion',
          atMs: now,
          source: source.ref,
          target: source.ref,
          untilMs,
        })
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
      // Effects land in order: the sheets list damage before support, which still lands after
      // the last enemy falls (GDD 12.43, convention to ratify).
      const source = execution.fighter
      pinning = true
      pinnedFirst = undefined
      for (const effect of source.sheet.skill.effects) applyEffect(source, effect)
      pinning = false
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
      hit(fighter, target, effective(fighter, 'atk') * fighter.sheet.basic.coefficient, 'basic')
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
