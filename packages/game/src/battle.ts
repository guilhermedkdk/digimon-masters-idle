import { ENERGY_CAPACITY, MAX_BATTLE_MS } from './balance'
import { affinity, mitigation } from './damage'
import { naturalStats } from './stats'
import type {
  BattleEvent,
  BattleLog,
  BattleMode,
  Combatant,
  FighterRef,
  Sheet,
  Side,
  Stats,
  Team,
} from './types'

interface Fighter {
  ref: FighterRef
  sheet: Sheet
  level: number
  stats: Stats
  maxHp: number
  hp: number
  /** Milliseconds of the basic interval already charged. */
  basicProgress: number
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
  /** Fighters still to act in the running skill sequence; null when none is running. */
  queue: Fighter[] | null
  current: Execution | null
}

const SLOTS = [1, 2, 3] as const

function createFighter(combatant: Combatant, side: Side, index: number): Fighter {
  const stats = naturalStats({ ...combatant.sheet, level: combatant.level, size: combatant.size })
  const maxHp = Math.max(1, Math.round(stats.hp))
  const hp = Math.min(maxHp, Math.max(0, Math.round(combatant.hp ?? maxHp)))
  const slot = SLOTS[index] ?? 3
  return {
    ref: { side, slot },
    sheet: combatant.sheet,
    level: combatant.level,
    stats,
    maxHp,
    hp,
    basicProgress: 0,
  }
}

function isAlive(fighter: Fighter): boolean {
  return fighter.hp > 0
}

/** Damage after DEF and affinity, rounded; anything positive deals at least 1. */
function finalDamage(raw: number, source: Fighter, target: Fighter): number {
  if (raw <= 0) return 0
  const reduced =
    raw *
    (1 -
      mitigation({
        defense: target.stats.def,
        attackerLevel: source.level,
        defenderLevel: target.level,
      })) *
    affinity({ attacker: source.sheet.affinity, target: target.sheet.affinity })
  return Math.max(1, Math.round(reduced))
}

/**
 * Runs one battle to the end, deterministically: same input, same log. Time is in whole
 * milliseconds and nobody acts at instant zero. At the same instant allies act before enemies,
 * a side's skill sequence before its basics, and fighters by slot.
 */
export function simulateBattle(input: {
  mode: BattleMode
  allies: Team
  enemies: Team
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

  function hit(source: Fighter, raw: number, cause: 'basic' | 'skill') {
    const target = opponentsOf(source).fighters.find(isAlive)
    if (!target) return
    const damage = finalDamage(raw, source, target)
    target.hp = Math.max(0, target.hp - damage)
    events.push({
      kind: 'hit',
      atMs: now,
      source: source.ref,
      target: target.ref,
      cause,
      damage,
      hp: target.hp,
    })
    if (target.hp === 0) defeat(target)
  }

  function defeat(fighter: Fighter) {
    events.push({ kind: 'defeat', atMs: now, fighter: fighter.ref })
    // A skill not yet applied is cancelled when its executor falls (GDD H5).
    const side = sideOf(fighter)
    if (side.current?.fighter === fighter) startNextSkill(side)
  }

  function gainEnergy(fighter: Fighter) {
    const side = sideOf(fighter)
    side.energy += fighter.sheet.basic.energy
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
      for (const each of side.fighters) each.basicProgress = 0
      return
    }
    if (!isAlive(fighter)) {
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

  function applySkill(fighter: Fighter) {
    const { effect } = fighter.sheet.skill
    hit(fighter, fighter.stats.ski * effect.coefficient, 'skill')
  }

  function resolveSequence(side: SideState) {
    const execution = side.current
    if (!execution) return
    if (!execution.applied && execution.appliesAt === now) {
      execution.applied = true
      applySkill(execution.fighter)
    }
    if (side.current === execution && execution.endsAt === now) startNextSkill(side)
  }

  function fireBasics(side: SideState) {
    for (const fighter of side.fighters) {
      if (isOver() || side.queue) return
      if (!isAlive(fighter) || fighter.basicProgress < fighter.sheet.basic.intervalMs) continue
      fighter.basicProgress = 0
      hit(fighter, fighter.stats.atk * fighter.sheet.basic.coefficient, 'basic')
      if (input.mode === 'boss' && isAlive(fighter)) gainEnergy(fighter)
    }
  }

  function nextEventAt(): number {
    const times: number[] = []
    for (const side of sides) {
      if (side.current) {
        if (!side.current.applied) times.push(side.current.appliesAt)
        times.push(side.current.endsAt)
      } else {
        for (const fighter of side.fighters.filter(isAlive)) {
          times.push(now + fighter.sheet.basic.intervalMs - fighter.basicProgress)
        }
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
      if (side.queue) continue
      for (const fighter of side.fighters.filter(isAlive)) fighter.basicProgress += next - now
    }
    now = next

    for (const side of sides) {
      if (isOver()) break
      resolveSequence(side)
      fireBasics(side)
    }
  }

  return {
    outcome: isDown(enemies) ? 'victory' : 'defeat',
    endMs: now,
    start,
    events,
    end: {
      allies: allies.fighters.map(({ hp }) => hp),
      enemies: enemies.fighters.map(({ hp }) => hp),
    },
  }
}
