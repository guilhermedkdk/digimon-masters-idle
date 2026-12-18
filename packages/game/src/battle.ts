import { ENERGY_CAPACITY, MAX_BATTLE_MS } from './balance'
import { affinity, mitigation } from './damage'
import { createRandom } from './random'
import { eln, linearIntensity, maxHp, naturalStats } from './stats'
import type {
  AllyTarget,
  BattleEvent,
  BattleLog,
  BattleMode,
  Combatant,
  Effect,
  EnemyTarget,
  FighterRef,
  Fragmentation,
  Grade,
  Linear,
  Magnitude,
  Modifiable,
  Passive,
  Sheet,
  Side,
  Stats,
  Team,
  Trait,
} from './types'

interface Modifier {
  source: Fighter
  property: Modifiable
  direction: 'buff' | 'debuff'
  intensity: number
  appliedAt: number
  expiresAt: number
  // When a stronger one or a cleanse took it away; it still counts for damage of that instant.
  supersededAt?: number
  appropriation?: number
  energyPerBasic?: number
}

interface Dot {
  source: Fighter
  // A fixed share of max HP, or one read from the applicator's SKI at each tick (H15).
  fraction: number | Linear
  poison: boolean
  shieldBonus: number
  tickMs: number
  nextTickAt: number
  expiresAt: number
}

interface Hot {
  source: Fighter
  coefficient: number
  tickMs: number
  nextTickAt: number
  ticksLeft: number
}

interface Bleed {
  source: Fighter
  coefficient: number
  expiresAt: number
}

interface Fighter {
  ref: FighterRef
  species: string
  sheet: Sheet
  level: number
  size: number
  grade: Grade | undefined
  natural: Stats
  // The full max HP, which DoT reads even after a Fragmentation (H23).
  maxHp: number
  hp: number
  fragmentation: { conventional: number; cumulative: number }
  // Successful applications of its skill in this battle (H21).
  applications: number
  // Taunts on this fighter, the latest last (H20).
  taunts: { by: Fighter; until: number }[]
  // The enemy its basics go to while its DoT runs there (D66).
  mark: Fighter | null
  // Milliseconds of the basic interval already charged, at the normal rate.
  basicProgress: number
  modifiers: Modifier[]
  shield: { amount: number; expiresAt: number } | null
  stunnedUntil: number
  dots: Dot[]
  hots: Hot[]
  bleeds: Bleed[]
  immunities: { property: Modifiable; expiresAt: number }[]
  // Raw damage stored for its next retaliating skill (H35).
  retaliation: number
  // Basics it completed in this battle, for Gentle Breeze (TE-B) and Electric Rhythm (BET-B).
  basics: number
  // Its last basic's target and the basics in a row on it, in all and since its last skill
  // (SEA-B, MSEA-A).
  streak: { target: Fighter | null; count: number; sinceSkill: number }
  // The target its skill landing now on gets Thunder Focus (MSEA-A).
  focused: Fighter | null
  // Basics taken toward the next charge or strike back, and the state of either (GOB-B, ETE-A).
  taken: number
  charge: 'none' | 'arming' | 'armed'
  counterReadyAt: number
  countering: boolean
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

type Hit = Extract<BattleEvent, { kind: 'hit' }>

const SLOTS = [1, 2, 3] as const

// The field priority of MetalGreymon and WereGarurumon, by fixed slot (GDD 12.44).
const PRIORITY = [2, 1, 3] as const

// Absorbs float error in the basic clock, so a slowed basic is never a millisecond late.
const EPSILON = 1e-9

const GRADES: readonly Grade[] = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS']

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
    species: combatant.species,
    sheet: combatant.sheet,
    level: combatant.level,
    size: combatant.size,
    grade: combatant.grade,
    natural,
    maxHp: full,
    hp,
    fragmentation: { conventional: 0, cumulative: 0 },
    applications: 0,
    taunts: [],
    mark: null,
    basicProgress: 0,
    modifiers: [],
    shield: null,
    stunnedUntil: 0,
    dots: [],
    hots: [],
    bleeds: [],
    immunities: [],
    retaliation: 0,
    basics: 0,
    streak: { target: null, count: 0, sinceSkill: 0 },
    focused: null,
    taken: 0,
    charge: 'none',
    counterReadyAt: 0,
    countering: false,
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

// The max HP Fragmentation leaves: the strongest conventional one or the cumulative total,
// never both added (H28).
function availableMaxHp(fighter: Fighter): number {
  const { conventional, cumulative } = fighter.fragmentation
  return Math.max(1, Math.round(fighter.maxHp * (1 - Math.max(conventional, cumulative))))
}

// The HP share every passive condition reads (formulas 4.1).
function hpShare(fighter: Fighter): number {
  return fighter.hp / availableMaxHp(fighter)
}

// The passive of one kind, if the sheet has it.
function traitOf<K extends Trait['kind']>(fighter: Fighter, kind: K) {
  const { trait } = fighter.sheet
  return trait?.kind === kind ? (trait as Extract<Trait, { kind: K }>) : undefined
}

// Intensity and duration of a buff or debuff, with SKI scaling exactly one of them. A fixed
// intensity may grow with the executor's applications of its skill (H21).
function magnitudeAt(
  magnitude: Magnitude,
  executor: { ski: number; level: number },
  applications: number,
) {
  if (magnitude.scales === 'intensity') {
    return { intensity: eln(magnitude.intensity, executor), durationMs: magnitude.durationMs }
  }
  if (magnitude.scales === 'linear') {
    return {
      intensity: linearIntensity(magnitude.intensity, executor.ski),
      durationMs: magnitude.durationMs,
    }
  }
  const growth = magnitude.perApplication
  const intensity = growth
    ? Math.min(growth.cap, magnitude.intensity + growth.step * (applications - 1))
    : magnitude.intensity
  return { intensity, durationMs: eln(magnitude.durationMs, executor) }
}

/**
 * Runs one battle to the end, deterministically: same input, same log. Time is in whole
 * milliseconds and nobody acts at instant zero. At the same instant the skills that land resolve
 * their heals and shields, then their other effects; then damage over time and every basic ready,
 * allies first and, within a side, the faster one first (C14); then a full bar starts its
 * sequence (D13).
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
  /** The seed of the battle's own draws, as random targets; a fixed one when omitted. */
  seed?: string
}): BattleLog {
  const random = createRandom(input.seed ?? '')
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

  // While damage resolves, the modifiers read are those from before the instant: one applied or
  // taken away now does not touch it, one expiring now no longer counts (C14).
  let striking = false
  function strike<T>(resolve: () => T): T {
    striking = true
    try {
      return resolve()
    } finally {
      striking = false
    }
  }
  const isActive = (modifier: Modifier) =>
    modifier.expiresAt > now && modifier.supersededAt === undefined
  const counts = (modifier: Modifier) =>
    striking ? modifier.appliedAt < now && modifier.expiresAt > now : isActive(modifier)

  // The modifier of a property in one direction; H10 keeps at most one active.
  function strongestModifier(
    fighter: Fighter,
    property: Modifiable,
    direction: 'buff' | 'debuff',
  ): Modifier | undefined {
    return fighter.modifiers.find(
      (each) => each.property === property && each.direction === direction && counts(each),
    )
  }

  const strongest = (fighter: Fighter, property: Modifiable, direction: 'buff' | 'debuff') =>
    strongestModifier(fighter, property, direction)?.intensity ?? 0

  function modified(fighter: Fighter, property: Modifiable, base: number) {
    return (
      base *
      (1 + strongest(fighter, property, 'buff')) *
      (1 - strongest(fighter, property, 'debuff'))
    )
  }

  // The Tamer's ATK bonus comes before every other modifier (GDD T15).
  function effective(fighter: Fighter, stat: 'atk' | 'ski' | 'def') {
    const { natural } = fighter
    const base = stat === 'atk' ? natural.atk * (1 + bonus(fighter, 'atk')) : natural[stat]
    return modified(fighter, stat, base)
  }

  const isImmune = (fighter: Fighter, property: Modifiable) =>
    fighter.immunities.some((each) => each.property === property && each.expiresAt > now)

  // How fast the basic interval charges: 0 while stunned, below 1 while slowed.
  const basicRate = (fighter: Fighter) =>
    isStunned(fighter) ? 0 : modified(fighter, 'basicRate', 1 + bonus(fighter, 'basicRate'))

  // Only a property debuff counts for Matt: no Bleed, Fragmentation, stun or taunt (T24).
  const isDebuffed = (fighter: Fighter) =>
    fighter.modifiers.some((each) => each.direction === 'debuff' && counts(each))

  // What one raw point of damage from `source` becomes on `target`. Penetration ignores part of
  // the effective DEF for this damage only (H18).
  const damageFactor = (source: Fighter, target: Fighter, penetration = 0) =>
    (1 -
      mitigation({
        defense: effective(target, 'def') * (1 - penetration),
        attackerLevel: source.level,
        defenderLevel: target.level,
      })) *
    affinity({ attacker: source.sheet.affinity, target: target.sheet.affinity }) *
    (1 + bonus(source, 'damage')) *
    // Matt's bonus counts once however many debuffs the target carries (GDD 12.35).
    (isDebuffed(target) ? 1 + bonus(source, 'damageVsDebuffed') : 1)

  const shieldOf = (fighter: Fighter) =>
    fighter.shield && fighter.shield.expiresAt > now ? fighter.shield.amount : 0

  // The raw skill damage `source` needs to fell `target`, through every resistance of the target
  // (GDD 12.44, UT03; the list is provisional, DEV-55).
  const effectiveHp = (source: Fighter, target: Fighter) =>
    (target.hp + shieldOf(target)) /
    (damageFactor(source, target) *
      traitDamage(source, target, 'skill') *
      guardOf(source, target, 'skill'))

  // Positive when `a` wins a tie over `b`: higher level, size and original grade, the executor's
  // affinity edge on an enemy, higher HP share and HP, then field order (H4). Without a grade on
  // both, that step is skipped (DEV-42).
  function tiebreak(source: Fighter, a: Fighter, b: Fighter): number {
    const edge = (fighter: Fighter) =>
      fighter.ref.side === source.ref.side
        ? 1
        : affinity({ attacker: source.sheet.affinity, target: fighter.sheet.affinity })
    const grade = a.grade && b.grade ? GRADES.indexOf(a.grade) - GRADES.indexOf(b.grade) : 0
    return (
      a.level - b.level ||
      a.size - b.size ||
      grade ||
      edge(a) - edge(b) ||
      a.hp / availableMaxHp(a) - b.hp / availableMaxHp(b) ||
      a.hp - b.hp ||
      b.ref.slot - a.ref.slot
    )
  }

  // The fighter with the lowest score. A tie goes through H4, or to field order where the sheet
  // says so.
  function lowest(
    source: Fighter,
    fighters: Fighter[],
    score: (fighter: Fighter) => number,
    tie: 'h4' | 'field' = 'h4',
  ): Fighter[] {
    let best: Fighter | undefined
    for (const fighter of fighters) {
      if (!best) {
        best = fighter
        continue
      }
      const ahead = score(best)
      const gap = score(fighter) - ahead
      const tied = Math.abs(gap) <= EPSILON * Math.max(1, Math.abs(ahead))
      if (tied ? tie === 'h4' && tiebreak(source, fighter, best) > 0 : gap < 0) best = fighter
    }
    return best ? [best] : []
  }

  // While a skill lands, each single-target selector keeps the enemy it first chose, so later
  // effects miss once it falls (D57, D61; provisional for the others, DEV-36). The random
  // selector draws again for each effect.
  let pinning = false
  const pinned = new Map<EnemyTarget, Fighter | undefined>()

  // Basics per millisecond ignoring stun and the pause of a skill sequence (IC1).
  const unpausedFrequency = (fighter: Fighter) =>
    modified(fighter, 'basicRate', 1 + bonus(fighter, 'basicRate')) / fighter.sheet.basic.intervalMs

  function pickEnemy(source: Fighter, target: EnemyTarget, living: Fighter[]): Fighter[] {
    switch (target) {
      case 'firstEnemy':
        return living.slice(0, 1)
      case 'allEnemies':
        return living
      case 'priorityEnemy':
        return PRIORITY.flatMap((slot) => living.filter((each) => each.ref.slot === slot)).slice(
          0,
          1,
        )
      case 'lowestEhp':
        return lowest(source, living, (each) => effectiveHp(source, each))
      case 'castingEnemy': {
        const casting = opponentsOf(source).current
        return casting && !casting.applied && isAlive(casting.fighter)
          ? [casting.fighter]
          : living.slice(0, 1)
      }
      case 'lastEnemy':
        return living.slice(-1)
      case 'randomEnemy': {
        if (living.length === 0) return []
        const drawn = living[random.integer(0, living.length - 1)]
        return drawn ? [drawn] : []
      }
      case 'fastestEnemy':
        // IC1 breaks its own ties by field order.
        return lowest(source, living, (each) => -unpausedFrequency(each), 'field')
      default: {
        const unknown: never = target
        throw new Error(`Unknown target ${String(unknown)}`)
      }
    }
  }

  // A chain picks again after each kill, past the pin (GDD 12.44).
  function enemyTargets(source: Fighter, target: EnemyTarget, repick = false): Fighter[] {
    const living = opponentsOf(source).fighters.filter(isAlive)
    if (!pinning || repick || target === 'allEnemies' || target === 'randomEnemy') {
      return pickEnemy(source, target, living)
    }
    if (!pinned.has(target)) pinned.set(target, pickEnemy(source, target, living)[0])
    const chosen = pinned.get(target)
    return chosen && isAlive(chosen) ? [chosen] : []
  }

  function allyTargets(source: Fighter, target: AllyTarget): Fighter[] {
    if (target === 'self') return isAlive(source) ? [source] : []
    const living = sideOf(source).fighters.filter(isAlive)
    if (target === 'allAllies') return living
    if (target === 'otherAllies') return living.filter((each) => each !== source)
    if (target === 'lowestHpAlly') {
      return lowest(source, living, (each) => each.hp / availableMaxHp(each))
    }
    if (target === 'lowestAbsoluteHpAlly') return lowest(source, living, (each) => each.hp)
    return living.slice(0, 1)
  }

  const standsWith = (fighter: Fighter, species: string) =>
    sideOf(fighter).fighters.some(
      (each) => each !== fighter && isAlive(each) && each.species === species,
    )

  // A side's aura of one kind on an event: per line, only the strongest eligible living holder
  // counts (PAS21); distinct lines multiply (provisional, DEV-48).
  function auraFactor<K extends 'debuffedAttackerGuard' | 'shieldedGuard'>(
    target: Fighter,
    kind: K,
    eligible: (trait: Extract<Trait, { kind: K }>) => boolean,
  ) {
    const strongest = new Map<unknown, number>()
    for (const each of sideOf(target).fighters) {
      const trait = isAlive(each) ? traitOf(each, kind) : undefined
      if (!trait || !eligible(trait)) continue
      const line = each.sheet.line ?? each
      strongest.set(line, Math.min(strongest.get(line) ?? 1, trait.factor))
    }
    return [...strongest.values()].reduce((product, factor) => product * factor, 1)
  }

  // A status counts whatever its origin (PAS14).
  const carries = (fighter: Fighter, property: Modifiable) =>
    strongestModifier(fighter, property, 'debuff') !== undefined

  // Henry, a bond, Entangling Threads and Iron Courage soften enemy basics only, after DEF and
  // affinity and before the shield (GDD 12.28, H27, WO-B, MG-B); together they multiply
  // (provisional, DEV-35).
  function basicGuard(source: Fighter, target: Fighter) {
    const bond = target.sheet.bond
    const bonded = bond && standsWith(target, bond.partner) ? bond.basicDamageTaken : 1
    const entangled = auraFactor(target, 'debuffedAttackerGuard', ({ debuffs }) =>
      debuffs.some((property) => carries(source, property)),
    )
    const courage = traitOf(target, 'basicDamageWhileHealthy')
    const steady =
      courage?.basicTaken !== undefined && hpShare(target) >= courage.share ? courage.basicTaken : 1
    return (1 - bonus(target, 'basicDamageReduction')) * bonded * entangled * steady
  }

  // The holder's own cut on direct damage: at a low share (WGR-B) or from a suppressed attacker
  // (MKA-B).
  function selfGuard(source: Fighter, target: Fighter) {
    const stand = traitOf(target, 'basicDamageWhileWounded')?.directTaken
    const armor = traitOf(target, 'suppressedAttackerGuard')
    return (
      (stand && hpShare(target) <= stand.share ? stand.factor : 1) *
      (armor && carries(source, 'energyGain') ? armor.factor : 1)
    )
  }

  // Direct resistance, Sacred Barrier and the holder's own guard cut basics, skill damage and a
  // strike back only, before the shield (H32, SA-C); with Henry and a bond they multiply
  // (provisional, DEV-35).
  function guardOf(source: Fighter, target: Fighter, cause: Hit['cause']) {
    if (cause === 'dot' || cause === 'bleed') return 1
    const barrier = auraFactor(target, 'shieldedGuard', () => shieldOf(target) > 0)
    const resisted =
      (1 - strongest(target, 'directResistance', 'buff')) * barrier * selfGuard(source, target)
    return cause === 'basic' ? basicGuard(source, target) * resisted : resisted
  }

  // The attacker's own passive on its direct damage, read from the HP of this instant (AG-C,
  // GU-A, VE-E, GRO-B, IMP-B, BET-B, GOB-B, MSEA-A).
  function traitDamage(source: Fighter, target: Fighter, cause: Hit['cause']) {
    const { trait } = source.sheet
    if (!trait || (cause !== 'basic' && cause !== 'skill')) return 1
    switch (trait.kind) {
      case 'basicDamageWhileHealthy':
        return cause === 'basic' && hpShare(source) >= trait.share ? trait.factor : 1
      case 'basicDamageWhileWounded':
        return cause === 'basic' && hpShare(source) <= trait.share ? trait.factor : 1
      case 'basicDamageByMissingHp':
        return cause === 'basic' && hpShare(source) <= trait.share
          ? 1 + trait.perMissing * (1 - hpShare(source))
          : 1
      case 'damageVsHealthy':
        return hpShare(target) >= trait.share ? trait.factor : 1
      case 'basicDamageVsWounded':
        return cause === 'basic' && hpShare(target) <= trait.share ? trait.factor : 1
      case 'rhythm':
        return cause === 'basic' && (source.basics + 1) % trait.every === 0 ? trait.factor : 1
      case 'grudge':
        return cause === 'basic' && source.charge === 'armed' ? trait.factor : 1
      case 'focusedSkill':
        return cause === 'skill' && source.focused === target ? trait.factor : 1
      default:
        return 1
    }
  }

  function hit(
    source: Fighter,
    target: Fighter,
    raw: number,
    cause: Hit['cause'],
    { penetration = 0, shieldBonus = 1 } = {},
  ) {
    const damage =
      raw > 0
        ? strike(() =>
            Math.max(
              1,
              Math.round(
                raw *
                  damageFactor(source, target, penetration) *
                  traitDamage(source, target, cause) *
                  guardOf(source, target, cause),
              ),
            ),
          )
        : 0
    // A shield bonus spends `shieldBonus` points of shield for each point of damage it stops
    // (H19); `absorbed` counts shield points, rounded like all damage (provisional, DEV-35).
    const absorbed = Math.min(shieldOf(target), Math.round(damage * shieldBonus))
    if (target.shield && absorbed > 0) target.shield.amount -= absorbed
    const lost = Math.min(target.hp, Math.max(0, Math.round(damage - absorbed / shieldBonus)))
    target.hp -= lost
    if (cause === 'basic' || cause === 'skill') retaliate(target, lost)
    if (cause === 'basic') takeBasic(target)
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
    if (target.hp === 0) {
      defeat(target)
      if (cause === 'basic' || cause === 'skill') hasten(source)
    }
  }

  // A kill by its own direct damage hastens the killer; a new one renews it, never adding up
  // (PD-B, H25, H10).
  function hasten(fighter: Fighter) {
    const haste = traitOf(fighter, 'hasteOnKill')
    if (!haste || !isAlive(fighter) || isOver()) return
    applyModifier(
      fighter,
      fighter,
      { property: 'basicRate', direction: 'buff', intensity: haste.intensity },
      haste.durationMs,
    )
  }

  // A basic the holder survives counts toward its charge or its strike back; what completes one
  // takes effect after the basics of the instant (GOB-B, ETE-A).
  function takeBasic(fighter: Fighter) {
    if (!isAlive(fighter)) return
    const grudge = traitOf(fighter, 'grudge')
    if (grudge && fighter.charge === 'none') {
      fighter.taken += 1
      if (fighter.taken >= grudge.every) fighter.charge = 'arming'
    }
    const counter = traitOf(fighter, 'counter')
    if (counter) {
      // The count stops at `every` while the strike back waits out its interval.
      fighter.taken = Math.min(counter.every, fighter.taken + 1)
      if (fighter.taken >= counter.every && now >= fighter.counterReadyAt) {
        fighter.taken = 0
        fighter.counterReadyAt = now + counter.cooldownMs
        fighter.countering = true
      }
    }
  }

  // A retaliating sheet stores part of the direct damage its fighter loses, overkill aside, with
  // the cap read at that instant (H35; provisional, DEV-35).
  function retaliate(fighter: Fighter, lost: number) {
    for (const effect of fighter.sheet.skill.effects) {
      if (effect.kind !== 'damage' || !effect.retaliation) continue
      const { share, cap } = effect.retaliation
      fighter.retaliation = Math.min(
        cap * effective(fighter, 'ski'),
        fighter.retaliation + share * lost,
      )
    }
  }

  function defeat(fighter: Fighter) {
    events.push({ kind: 'defeat', atMs: now, fighter: fighter.ref })
    // A fallen executor loses what it had not applied (H5) and keeps its window, as an
    // interruption does (C15; provisional for a fall, DEV-06).
    const execution = sideOf(fighter).current
    if (execution?.fighter === fighter) execution.applied = true
  }

  // The fighter's own buff may set the energy of its basics while it lasts (D93.1); otherwise
  // Call of Hope raises it while another living ally is wounded (PA-B), and Glacial Focus from
  // the second basic in a row on one enemy (SEA-B).
  function basicEnergy(fighter: Fighter) {
    const override = fighter.modifiers.findLast(
      (each) => each.energyPerBasic !== undefined && isActive(each),
    )?.energyPerBasic
    if (override !== undefined) return override
    const hope = traitOf(fighter, 'energyWhileAllyWounded')
    const wounded =
      hope &&
      sideOf(fighter).fighters.some(
        (each) => each !== fighter && isAlive(each) && hpShare(each) <= hope.share,
      )
    if (hope && wounded) return hope.energy
    const focus = traitOf(fighter, 'focusEnergy')
    return focus && fighter.streak.count >= 2 ? focus.energy : fighter.sheet.basic.energy
  }

  function gainEnergy(fighter: Fighter) {
    const side = sideOf(fighter)
    // Suppression cuts what this fighter adds, never what the bar already holds (H16).
    side.energy += modified(fighter, 'energyGain', basicEnergy(fighter))
    events.push({ kind: 'energy', atMs: now, side: fighter.ref.side, energy: side.energy })
  }

  // A full bar starts the sequence once every action of the instant resolved, spending the
  // whole bar, excess included; both sides may start at the same instant (D13).
  function triggerSequences() {
    for (const side of sides) {
      if (side.queue || side.energy < ENERGY_CAPACITY) continue
      side.energy = 0
      events.push({
        kind: 'energy',
        atMs: now,
        side: side === allies ? 'ally' : 'enemy',
        energy: 0,
      })
      side.queue = side.skillOrder.filter(isAlive)
      startNextSkill(side)
    }
  }

  function startNextSkill(side: SideState) {
    side.current = null
    const fighter = side.queue?.shift()
    if (!fighter) {
      side.queue = null
      return
    }
    // A fallen Digimon is skipped (C16).
    if (!isAlive(fighter)) {
      startNextSkill(side)
      return
    }
    // Ken shortens both the execution and the instant the effects land (GDD 12.35).
    const pace = 1 - bonus(fighter, 'skillSpeed')
    const { applicationMs, executionMs } = fighter.sheet.skill
    const endsAt = now + Math.round(executionMs * pace)
    // Stunned as its slot starts, it loses the skill but its whole window still elapses (C15).
    const stunned = isStunned(fighter)
    side.current = {
      fighter,
      appliesAt: now + Math.round(applicationMs * pace),
      endsAt,
      applied: stunned,
    }
    events.push({ kind: 'skillStart', atMs: now, fighter: fighter.ref, endsAtMs: endsAt })
    if (stunned) events.push({ kind: 'interrupt', atMs: now, fighter: fighter.ref })
  }

  // The raw damage of a skill hit, read at the instant of application.
  function skillDamage(source: Fighter, effect: Extract<Effect, { kind: 'damage' }>, ski: number) {
    let coefficient = effect.coefficient
    if (effect.missingHpBonus) {
      // The executor's own missing HP, against the max HP Fragmentation left it (H26; provisional,
      // DEV-35).
      coefficient += effect.missingHpBonus * (1 - source.hp / availableMaxHp(source))
    }
    const ally = effect.withAlly
    return ski * coefficient * (ally && standsWith(source, ally.species) ? ally.factor : 1)
  }

  function fragment(
    source: Fighter,
    target: Fighter,
    fragmentation: Fragmentation,
    executor: { ski: number; level: number },
  ) {
    const intensity = eln(fragmentation.intensity, executor)
    const state = target.fragmentation
    if (fragmentation.cumulativeCap === undefined) {
      state.conventional = Math.max(state.conventional, intensity)
    } else {
      state.cumulative = Math.min(fragmentation.cumulativeCap, state.cumulative + intensity)
    }
    const maxHp = availableMaxHp(target)
    // The clamp is no damage: no hit, and the shield stays (H23).
    target.hp = Math.min(target.hp, maxHp)
    events.push({
      kind: 'fragment',
      atMs: now,
      source: source.ref,
      target: target.ref,
      maxHp,
      hp: target.hp,
    })
  }

  function shield(source: Fighter, target: Fighter, raw: number, durationMs: number) {
    const amount = Math.round(raw * (1 + bonus(source, 'shield')))
    // Shields never add up: a new one replaces the current only when it is larger (H11, H31).
    if (amount <= shieldOf(target)) return
    target.shield = { amount, expiresAt: now + durationMs }
    events.push({
      kind: 'shield',
      atMs: now,
      source: source.ref,
      target: target.ref,
      amount,
      untilMs: now + durationMs,
    })
  }

  function heal(source: Fighter, target: Fighter, amount: number) {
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

  // An anticure of a living executor hands a share of the healing it prevented to that
  // executor's most wounded ally, cut by that ally's own anticure (D64).
  function appropriate(target: Fighter, offered: number, healed: number, room: number) {
    const anticure = strongestModifier(target, 'healReceived', 'debuff')
    if (!anticure?.appropriation || !isAlive(anticure.source)) return
    const unhindered = Math.min(
      room,
      Math.round(offered * (1 + strongest(target, 'healReceived', 'buff'))),
    )
    const prevented = unhindered - healed
    if (prevented <= 0) return
    const [recipient] = allyTargets(anticure.source, 'lowestHpAlly')
    if (!recipient) return
    // A new heal of the anticure's side: its T.K. raises it, not the original healer's (TK1).
    const offeredAgain = anticure.appropriation * prevented * (1 + bonus(anticure.source, 'heal'))
    const amount = Math.min(
      availableMaxHp(recipient) - recipient.hp,
      Math.round(modified(recipient, 'healReceived', offeredAgain)),
    )
    if (amount > 0) heal(anticure.source, recipient, amount)
  }

  // A heal over time or a passive heal: up to the missing HP, cut by an anticure, which may
  // divert part of it (H17, PAS16, D64); nothing to heal leaves no event.
  function restore(source: Fighter, target: Fighter, offered: number) {
    const room = availableMaxHp(target) - target.hp
    const amount = Math.min(room, Math.round(modified(target, 'healReceived', offered)))
    if (amount > 0) heal(source, target, amount)
    appropriate(target, offered, amount, room)
  }

  // The stronger one takes the place of the other, with no latent weaker one; an equal one
  // renews only when it outlasts the current (H10). Passives share these rules (PAS19).
  function applyModifier(
    source: Fighter,
    target: Fighter,
    change: Pick<Modifier, 'property' | 'direction' | 'intensity' | 'appropriation'>,
    durationMs: number,
    energyPerBasic?: number,
  ) {
    const { property, direction, intensity, appropriation } = change
    if (direction === 'debuff' && isImmune(target, property)) return
    const current = strongestModifier(target, property, direction)
    const expiresAt = now + durationMs
    if (current) {
      if (intensity < current.intensity) return
      if (intensity === current.intensity && expiresAt <= current.expiresAt) return
      current.supersededAt = now
    }
    target.modifiers.push({
      source,
      property,
      direction,
      intensity,
      appliedAt: now,
      expiresAt,
      ...(appropriation === undefined ? {} : { appropriation }),
      // Only the executor's own basics change their energy (D93.1).
      ...(energyPerBasic === undefined || target !== source ? {} : { energyPerBasic }),
    })
    events.push({
      kind: 'modifier',
      atMs: now,
      source: source.ref,
      target: target.ref,
      property,
      direction,
      intensity,
      untilMs: expiresAt,
    })
  }

  function applyEffect(source: Fighter, effect: Effect) {
    const ski = effective(source, 'ski')
    const executor = { ski, level: source.level }
    switch (effect.kind) {
      case 'damage': {
        // The store is spent whole at the application, even with no target left (H35).
        const stored = effect.retaliation ? source.retaliation : 0
        if (effect.retaliation) source.retaliation = 0
        const raw = strike(() => skillDamage(source, effect, effective(source, 'ski'))) + stored
        const options = { penetration: effect.penetration ?? 0 }
        if (effect.chain !== undefined) {
          // The chain picks again after every kill and stops at the first hit that leaves its
          // target standing (GDD 12.44).
          let chained = raw
          let target = enemyTargets(source, effect.target)[0]
          while (target) {
            hit(source, target, chained, 'skill', options)
            if (isAlive(target)) return
            chained *= effect.chain
            target = enemyTargets(source, effect.target, true)[0]
          }
          return
        }
        // Hits land in a row. A fixed target is chosen once and loses the hits left when it
        // falls; a random one is drawn again for each hit among the living (H22).
        // A repeated hit on the same target grows; the count restarts with each application (H30).
        const struck = new Map<Fighter, number>()
        const fixed = effect.target === 'randomEnemy' ? [] : enemyTargets(source, effect.target)
        for (let count = 0; count < (effect.hits ?? 1); count++) {
          const targets =
            effect.target === 'randomEnemy' ? enemyTargets(source, 'randomEnemy') : fixed
          for (const target of targets) {
            if (!isAlive(target)) continue
            const repeat = struck.get(target) ?? 0
            hit(source, target, raw * (1 + (effect.growth ?? 0) * repeat), 'skill', options)
            struck.set(target, repeat + 1)
          }
        }
        if (!effect.fragmentation) return
        for (const target of struck.keys()) {
          if (isAlive(target)) fragment(source, target, effect.fragmentation, executor)
        }
        return
      }
      case 'heal':
        for (const target of allyTargets(source, effect.target)) {
          const room = availableMaxHp(target) - target.hp
          // Anticure cuts the heal after the executor's own bonuses (H17).
          const offered = ski * effect.coefficient * (1 + bonus(source, 'heal'))
          const amount = Math.min(room, Math.round(modified(target, 'healReceived', offered)))
          heal(source, target, amount)
          appropriate(target, offered, amount, room)
        }
        return
      case 'shield':
        for (const target of allyTargets(source, effect.target)) {
          shield(source, target, ski * effect.coefficient, effect.durationMs)
        }
        return
      case 'buff':
      case 'debuff': {
        const direction = effect.kind
        const targets =
          effect.kind === 'buff'
            ? allyTargets(source, effect.target)
            : enemyTargets(source, effect.target)
        const magnitude = magnitudeAt(effect.magnitude, executor, source.applications)
        const { intensity } = magnitude
        const durationMs = Math.round(magnitude.durationMs)
        const appropriation = effect.kind === 'debuff' ? effect.appropriation : undefined
        const energyPerBasic = effect.kind === 'buff' ? effect.energyPerBasic : undefined
        for (const target of targets) {
          applyModifier(
            source,
            target,
            {
              property: effect.property,
              direction,
              intensity,
              ...(appropriation === undefined ? {} : { appropriation }),
            },
            durationMs,
            energyPerBasic,
          )
        }
        return
      }
      case 'control': {
        const durationMs =
          typeof effect.durationMs === 'number'
            ? effect.durationMs
            : Math.round(eln(effect.durationMs, executor))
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
        const durationMs =
          typeof effect.durationMs === 'number'
            ? effect.durationMs
            : Math.round(eln(effect.durationMs, executor))
        for (const target of enemyTargets(source, effect.target)) {
          // Each application ticks on its own clock (formulas 3.1.3).
          target.dots.push({
            source,
            fraction: 'intensity' in effect ? effect.intensity : effect.fractionOfMaxHp,
            poison: effect.poison ?? false,
            shieldBonus: effect.shieldBonus ?? 1,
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
      case 'hot':
        for (const target of allyTargets(source, effect.target)) {
          const untilMs = now + effect.tickMs * effect.ticks
          // A new one from the same source starts over (provisional, DEV-48).
          target.hots = [
            ...target.hots.filter((each) => each.source !== source),
            {
              source,
              coefficient: effect.coefficient,
              tickMs: effect.tickMs,
              nextTickAt: now + effect.tickMs,
              ticksLeft: effect.ticks,
            },
          ]
          events.push({ kind: 'hot', atMs: now, source: source.ref, target: target.ref, untilMs })
        }
        return
      case 'conversion': {
        if (!isAlive(source)) return
        // Both read natural stats, never a DEF already cut; each follows H10 on its own, so an
        // immunity may stop the DEF↓ and leave the ATK↑ (PAS22; link pending, DEV-58).
        const fraction = linearIntensity(effect.fraction, ski)
        const { def, atk } = source.natural
        applyModifier(
          source,
          source,
          { property: 'def', direction: 'debuff', intensity: fraction },
          effect.durationMs,
        )
        applyModifier(
          source,
          source,
          { property: 'atk', direction: 'buff', intensity: (fraction * def) / atk },
          effect.durationMs,
        )
        return
      }
      case 'taunt':
        for (const target of enemyTargets(source, effect.target)) {
          const untilMs = now + effect.durationMs
          // A new taunt renews its taunter's own and takes over from the others (provisional,
          // DEV-35).
          target.taunts = [
            ...target.taunts.filter((each) => each.by !== source),
            { by: source, until: untilMs },
          ]
          events.push({
            kind: 'taunt',
            atMs: now,
            source: source.ref,
            target: target.ref,
            untilMs,
          })
        }
        return
      case 'mark': {
        const [target] = enemyTargets(source, effect.target)
        if (!target) return
        source.mark = target
        events.push({ kind: 'mark', atMs: now, source: source.ref, target: target.ref })
        return
      }
      case 'immunity': {
        const untilMs = now + Math.round(eln(effect.durationMs, executor))
        for (const target of allyTargets(source, effect.target)) {
          // A new immunity renews the one of the same property (provisional, DEV-35).
          target.immunities = [
            ...target.immunities.filter((each) => each.property !== effect.property),
            { property: effect.property, expiresAt: untilMs },
          ]
          events.push({
            kind: 'immunity',
            atMs: now,
            source: source.ref,
            target: target.ref,
            property: effect.property,
            untilMs,
          })
        }
        return
      }
      case 'cleanse': {
        const carries = (fighter: Fighter) =>
          fighter.modifiers.some(
            (each) =>
              each.property === effect.property && each.direction === 'debuff' && isActive(each),
          )
        // One outcome per application: a cleanse, or the fallback when nobody needs it.
        const affected = sideOf(source)
          .fighters.filter((each) => isAlive(each) && carries(each))
          .sort((a, b) => a.hp - b.hp || a.ref.slot - b.ref.slot)
        if (affected.length === 0) {
          applyEffect(source, effect.otherwise)
          return
        }
        const chosen = effect.count === 'all' ? affected : affected.slice(0, effect.count)
        for (const target of chosen) {
          for (const each of target.modifiers) {
            if (
              each.property === effect.property &&
              each.direction === 'debuff' &&
              isActive(each)
            ) {
              each.supersededAt = now
            }
          }
          events.push({
            kind: 'cleanse',
            atMs: now,
            source: source.ref,
            target: target.ref,
            property: effect.property,
          })
        }
        return
      }
      case 'bleed':
        for (const target of enemyTargets(source, effect.target)) {
          const untilMs = now + effect.durationMs
          target.bleeds.push({ source, coefficient: effect.coefficient, expiresAt: untilMs })
          events.push({ kind: 'bleed', atMs: now, source: source.ref, target: target.ref, untilMs })
        }
        return
      case 'energyDrain': {
        // It lands even when the target of the same skill fell (D63).
        const side = opponentsOf(source)
        side.energy = Math.max(0, side.energy - effect.amount)
        const sideName = source.ref.side === 'ally' ? 'enemy' : 'ally'
        events.push({ kind: 'energy', atMs: now, side: sideName, energy: side.energy })
        return
      }
      case 'barrage': {
        // Each impact counts per fighter; the executor's side goes first in the draw.
        const struck = new Map<Fighter, number>()
        for (let count = 0; count < effect.hits && !isOver(); count++) {
          const living = [...sideOf(source).fighters, ...opponentsOf(source).fighters].filter(
            isAlive,
          )
          const target = living[random.integer(0, living.length - 1)]
          if (!target) return
          const repeat = struck.get(target) ?? 0
          struck.set(target, repeat + 1)
          if (target.ref.side === source.ref.side) {
            const { coefficient, growth, durationMs } = effect.shield
            shield(source, target, ski * (coefficient + growth * repeat), durationMs)
          } else {
            const { coefficient, growth } = effect.damage
            const raw = strike(() => effective(source, 'ski')) * coefficient * (1 + growth * repeat)
            hit(source, target, raw, 'skill')
          }
        }
        return
      }
      default: {
        const unknown: never = effect
        throw new Error(`Unknown effect ${JSON.stringify(unknown)}`)
      }
    }
  }

  const isSupport = (effect: Effect) =>
    effect.kind === 'heal' || effect.kind === 'shield' || effect.kind === 'hot'

  // The skills that land now, on both sides: every heal and shield first, then the other effects
  // in sheet order, allies first (C14).
  function resolveSequences() {
    const landing = sides.flatMap(({ current }) =>
      current && !current.applied && current.appliesAt === now ? [current] : [],
    )
    for (const { fighter } of landing) {
      fighter.applications += 1
      for (const effect of fighter.sheet.skill.effects) {
        if (isSupport(effect)) applyEffect(fighter, effect)
      }
    }
    for (const execution of landing) {
      // An executor that fell or was stunned earlier this instant loses the rest (H5, C15).
      if (isOver() || execution.applied) continue
      execution.applied = true
      const source = execution.fighter
      // Thunder Focus reads the basics in a row on the enemy its skill hits, then starts over
      // (MSEA-A; the target of the count is provisional, DEV-56).
      const focus = traitOf(source, 'focusedSkill')
      if (focus && source.streak.sinceSkill >= focus.basics) source.focused = source.streak.target
      pinning = true
      pinned.clear()
      for (const effect of source.sheet.skill.effects) {
        if (!isSupport(effect)) applyEffect(source, effect)
      }
      pinning = false
      source.focused = null
      source.streak.sinceSkill = 0
    }
    for (const side of sides) if (side.current?.endsAt === now) startNextSkill(side)
  }

  // Heals over time due now, before anything else of the instant (C14), allies first. Each tick
  // reads the applicator's SKI of this instant, or its natural one once it fell (provisional,
  // DEV-48, as H15 for DoT), and T.K.'s heal bonus (T26, TK1).
  function tickHots() {
    for (const target of [...allies.fighters, ...enemies.fighters]) {
      for (const hot of target.hots) {
        if (hot.nextTickAt !== now) continue
        hot.nextTickAt += hot.tickMs
        hot.ticksLeft -= 1
        if (!isAlive(target)) continue
        const { source } = hot
        const ski = isAlive(source) ? strike(() => effective(source, 'ski')) : source.natural.ski
        restore(source, target, hot.coefficient * ski * (1 + bonus(source, 'heal')))
      }
      // A fallen target is never revived by one.
      target.hots = isAlive(target) ? target.hots.filter((hot) => hot.ticksLeft > 0) : []
    }
  }

  // A share of the recipient's max HP, with no SKI, raised by T.K. (PAS18.1, TK1).
  function healLowest(fighter: Fighter, share: (recipient: Fighter) => number) {
    const [recipient] = allyTargets(fighter, 'lowestHpAlly')
    if (!recipient) return
    const offered = share(recipient) * availableMaxHp(recipient) * (1 + bonus(fighter, 'heal'))
    restore(fighter, recipient, offered)
  }

  // What a holder's passive does after its own basic, once the basic and its energy resolved:
  // never back into that basic (PAS20), and not once the battle is over or the holder fell
  // (provisional, DEV-48). `poisoned` is the target's state before the basic (M1R02-R).
  function react(fighter: Fighter, target: Fighter, poisoned: boolean) {
    const { trait } = fighter.sheet
    if (!trait || isOver() || !isAlive(fighter)) return
    if (trait.kind === 'basicDebuff') {
      // A farm battle has no energy, so a suppression is never drawn there (TEN-A).
      if (input.mode === 'farm' && trait.property === 'energyGain') return
      // One draw per basic that hits; the debuff needs a survivor (GA-C3).
      if (random.next() < trait.chance && isAlive(target)) {
        const { property, intensity, durationMs } = trait
        applyModifier(fighter, target, { property, direction: 'debuff', intensity }, durationMs)
      }
    } else if (trait.kind === 'basicHeal' && fighter.basics % trait.every === 0) {
      // A recipient low enough may get a larger share (TE-B, RAP-B).
      const { low } = trait
      healLowest(fighter, (recipient) =>
        low && hpShare(recipient) <= low.share ? low.heal : trait.share,
      )
    } else if (trait.kind === 'poisonFeed' && poisoned) {
      // The target need not survive (PAL-A).
      healLowest(fighter, () => trait.share)
    }
  }

  const isPoisoned = (fighter: Fighter) =>
    fighter.dots.some((dot) => dot.poison && dot.nextTickAt <= dot.expiresAt)

  // A charge armed by this instant's basics serves the holder's next basic, and a strike back
  // lands on the first living enemy with a share of its raw basic, as direct damage that sets off
  // no passive of a basic (GOB-B, ETE-A; provisional order, DEV-57).
  function settleReactions() {
    for (const fighter of [...allies.fighters, ...enemies.fighters]) {
      if (fighter.charge === 'arming') fighter.charge = 'armed'
      if (!fighter.countering) continue
      fighter.countering = false
      const counter = traitOf(fighter, 'counter')
      const [target] = enemyTargets(fighter, 'firstEnemy')
      if (!counter || !target || isOver() || !isAlive(fighter)) continue
      const raw = strike(() => effective(fighter, 'atk')) * fighter.sheet.basic.coefficient
      hit(fighter, target, raw * counter.share, 'counter')
    }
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
        // A linear DoT reads the applicator's SKI of this instant, or its natural one once it
        // fell (H15).
        const { source } = dot
        const fraction =
          typeof dot.fraction === 'number'
            ? dot.fraction
            : linearIntensity(
                dot.fraction,
                isAlive(source) ? strike(() => effective(source, 'ski')) : source.natural.ski,
              )
        hit(source, target, fraction * target.maxHp, 'dot', { shieldBonus: dot.shieldBonus })
      }
      target.dots = target.dots.filter((dot) => dot.nextTickAt <= dot.expiresAt)
    }
  }

  // A living taunter comes first, then the fighter's own mark, then the first enemy (H20, D66).
  function basicTarget(fighter: Fighter): Fighter | undefined {
    const taunt = fighter.taunts.findLast((each) => each.until > now && isAlive(each.by))
    if (taunt) return taunt.by
    const { mark } = fighter
    const marked =
      mark &&
      isAlive(mark) &&
      mark.dots.some((dot) => dot.source === fighter && dot.nextTickAt <= dot.expiresAt)
    return marked ? mark : enemyTargets(fighter, 'firstEnemy')[0]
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
      const target = basicTarget(fighter)
      fighter.basicProgress = 0
      if (!target) continue
      const poisoned = isPoisoned(target)
      const { streak } = fighter
      if (streak.target === target) {
        streak.count += 1
        streak.sinceSkill += 1
      } else {
        fighter.streak = { target, count: 1, sinceSkill: 1 }
      }
      const atk = strike(() => effective(fighter, 'atk'))
      hit(fighter, target, atk * fighter.sheet.basic.coefficient, 'basic')
      fighter.basics += 1
      // The charge is spent by this basic, and counting starts over (GOB-B).
      if (fighter.charge === 'armed') {
        fighter.charge = 'none'
        fighter.taken = 0
      }
      if (input.mode === 'boss' && isAlive(fighter)) gainEnergy(fighter)
      react(fighter, target, poisoned)
      // The completed basic, energy included, comes before each Bleed it triggers; one exactly
      // at the expiry triggers nothing (H33; provisional, DEV-35).
      for (const bleed of fighter.bleeds) {
        if (isOver() || !isAlive(fighter)) break
        if (bleed.expiresAt > now) {
          // The applicator's SKI of this instant, or its natural one once it fell (H33, H15).
          const { source } = bleed
          const ski = isAlive(source) ? strike(() => effective(source, 'ski')) : source.natural.ski
          hit(source, fighter, bleed.coefficient * ski, 'bleed')
        }
      }
    }
    settleReactions()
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
        for (const hot of fighter.hots) times.push(hot.nextTickAt)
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
      fighter.modifiers = fighter.modifiers.filter(isActive)
      fighter.bleeds = fighter.bleeds.filter((bleed) => bleed.expiresAt > now)
    }

    tickHots()
    resolveSequences()
    for (const side of sides) {
      if (isOver()) break
      tickDots(side)
    }
    if (!isOver()) fireBasics()
    if (!isOver()) triggerSequences()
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
