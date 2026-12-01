/** A Digimon's evolution stage in the MVP. */
export type Stage = 'rookie' | 'champion' | 'ultimate'

/** The franchise type that changes damage between an attacker and a target. */
export type Affinity = 'vaccine' | 'data' | 'virus' | 'free'

/** The four combat stats. */
export type StatName = 'hp' | 'atk' | 'ski' | 'def'

/** One number per combat stat. */
export type Stats = Record<StatName, number>

/** A species' automatic attack. `energy` is in tenths of a point (10 points = 100). */
export interface Basic {
  intervalMs: number
  energy: number
  coefficient: number
}

/** Who a hostile effect lands on. */
export type EnemyTarget = 'firstEnemy'

/** What a skill does: exactly one effect (GDD H1). */
export type Effect = { kind: 'damage'; target: EnemyTarget; coefficient: number }

/** A species' special action, used only in boss battles in the MVP. */
export interface Skill {
  executionMs: number
  /** When the effect lands, counted from the start of the execution. */
  applicationMs: number
  effect: Effect
}

/** The part of a species that combat reads (the GDD's "ficha"). */
export interface Sheet {
  stage: Stage
  affinity: Affinity
  /** Share of the budget per stat; the four add up to 1. */
  distribution: Stats
  basic: Basic
  skill: Skill
}

/** A Digimon as it enters a battle. */
export interface Combatant {
  sheet: Sheet
  level: number
  /** In percent, from 80 to 180. */
  size: number
  /** Current HP when entering wounded; full HP when omitted. */
  hp?: number
}

/** One to three combatants, in slot order. */
export type Team =
  | readonly [Combatant]
  | readonly [Combatant, Combatant]
  | readonly [Combatant, Combatant, Combatant]

/** Farm battles use basics only; boss battles add the energy bar and skills. */
export type BattleMode = 'farm' | 'boss'

export type Side = 'ally' | 'enemy'

/** A fighter's place in the battle. Slot 1 is the frontline. */
export interface FighterRef {
  side: Side
  slot: 1 | 2 | 3
}

/** Something that happened at an instant of the battle. */
export type BattleEvent =
  | {
      kind: 'hit'
      atMs: number
      source: FighterRef
      target: FighterRef
      cause: 'basic' | 'skill'
      damage: number
      /** The target's HP after the hit. */
      hp: number
    }
  | { kind: 'defeat'; atMs: number; fighter: FighterRef }
  /** A side's bar after a change, in tenths of a point. Boss battles only. */
  | { kind: 'energy'; atMs: number; side: Side; energy: number }
  | { kind: 'skillStart'; atMs: number; fighter: FighterRef }

/** HP of each fighter, in slot order. */
export interface SideHp {
  allies: number[]
  enemies: number[]
}

/** Everything a battle did, from the allies' point of view. */
export interface BattleLog {
  outcome: 'victory' | 'defeat'
  endMs: number
  start: {
    allies: { maxHp: number; hp: number }[]
    enemies: { maxHp: number; hp: number }[]
  }
  events: BattleEvent[]
  end: SideHp
}
