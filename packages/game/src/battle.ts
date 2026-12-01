import { MAX_BATTLE_MS } from './balance'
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
 * milliseconds, nobody acts at instant zero, and at the same instant allies act before
 * enemies, then by slot.
 */
export function simulateBattle(input: {
  mode: BattleMode
  allies: Team
  enemies: Team
}): BattleLog {
  const allies = input.allies.map((combatant, index) => createFighter(combatant, 'ally', index))
  const enemies = input.enemies.map((combatant, index) => createFighter(combatant, 'enemy', index))
  const everyone = [...allies, ...enemies]
  const start = {
    allies: allies.map(({ maxHp, hp }) => ({ maxHp, hp })),
    enemies: enemies.map(({ maxHp, hp }) => ({ maxHp, hp })),
  }
  const events: BattleEvent[] = []
  let now = 0

  const opponents = (fighter: Fighter) => (fighter.ref.side === 'ally' ? enemies : allies)
  const sideDown = (side: Fighter[]) => !side.some(isAlive)

  function basicAttack(source: Fighter) {
    const target = opponents(source).find(isAlive)
    if (!target) return
    const damage = finalDamage(source.stats.atk * source.sheet.basic.coefficient, source, target)
    target.hp = Math.max(0, target.hp - damage)
    events.push({
      kind: 'hit',
      atMs: now,
      source: source.ref,
      target: target.ref,
      cause: 'basic',
      damage,
      hp: target.hp,
    })
    if (target.hp === 0) events.push({ kind: 'defeat', atMs: now, fighter: target.ref })
  }

  while (!sideDown(allies) && !sideDown(enemies)) {
    const living = everyone.filter(isAlive)
    const next = Math.min(
      ...living.map((fighter) => now + fighter.sheet.basic.intervalMs - fighter.basicProgress),
    )
    if (next > MAX_BATTLE_MS) {
      now = MAX_BATTLE_MS
      break
    }
    for (const fighter of living) fighter.basicProgress += next - now
    now = next

    for (const fighter of everyone) {
      if (sideDown(allies) || sideDown(enemies)) break
      if (!isAlive(fighter) || fighter.basicProgress < fighter.sheet.basic.intervalMs) continue
      fighter.basicProgress = 0
      basicAttack(fighter)
    }
  }

  return {
    outcome: sideDown(enemies) ? 'victory' : 'defeat',
    endMs: now,
    start,
    events,
    end: { allies: allies.map(({ hp }) => hp), enemies: enemies.map(({ hp }) => hp) },
  }
}
