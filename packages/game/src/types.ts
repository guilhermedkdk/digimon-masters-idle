/** A Digimon's evolution stage in the MVP. */
export type Stage = 'rookie' | 'champion' | 'ultimate'

/** The franchise type that changes damage between an attacker and a target. */
export type Affinity = 'vaccine' | 'data' | 'virus' | 'free'

/** An egg's letter, fixed and visible; it sets the size range (GDD 8). */
export type Grade = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS'

/** An egg of one line, which hatches that line's rookie. `upgrade` goes from 0 to 10. */
export interface Egg {
  line: string
  grade: Grade
  upgrade: number
}

/**
 * A Digimon an account owns. `origin` records the egg it hatched from, with no effect on play;
 * it is null for starters and fusions.
 */
export interface Digimon {
  species: string
  level: number
  /** Experience gathered toward the next level; 0 at level 100. */
  xp: number
  /** Experience past level 100 (XP5): kept whole, without effect on power. */
  reserve: number
  /** In percent, from 80 to 180 with two decimals, fixed after hatching (BAL3). */
  size: number
  origin: Pick<Egg, 'grade' | 'upgrade'> | null
}

/** One edge of the evolution graph: the minimum level and chip cost it asks for. */
export interface Evolution {
  from: string
  to: string
  level: number
  chip: string
  chipCost: number
}

/** Two Champions that fuse into an Ultimate, both at least at `level`. */
export interface FusionRecipe {
  parents: readonly [string, string]
  result: string
  level: number
  /** The chip it spends: the destination's evolution cost once per parent (J8). */
  chip: string
  chipCost: number
}

/** The four natural stats; HP is not one of them but derives from VIT (VIT1). */
export type StatName = 'vit' | 'atk' | 'ski' | 'def'

/** One number per combat stat. */
export type Stats = Record<StatName, number>

/** A species' automatic attack. `energy` is in tenths of a point (10 points = 100). */
export interface Basic {
  intervalMs: number
  energy: number
  coefficient: number
}

/**
 * Who a hostile effect lands on, among living enemies: the first by slot, all of them, the first
 * of the field priority 2 → 1 → 3, the one with the lowest effective HP against this executor,
 * the one casting a skill not yet applied (else the first), the last by slot, one drawn from
 * the battle's seed, or the one whose basics come most often, stun and pauses aside. Ties go to
 * the lower slot. Within one application, a single-target selector keeps the enemy it first
 * chose, so a follow-up lands only if that enemy survived; `randomEnemy` draws again for each
 * effect (DEV-36).
 */
export type EnemyTarget =
  | 'firstEnemy'
  | 'allEnemies'
  | 'priorityEnemy'
  | 'lowestEhp'
  | 'castingEnemy'
  | 'lastEnemy'
  | 'randomEnemy'
  | 'fastestEnemy'

/**
 * Who a friendly effect lands on; the executor counts as an ally, except for `otherAllies`.
 * `lowestHpAlly` compares the share of HP left, against the max HP Fragmentation leaves;
 * `lowestAbsoluteHpAlly` compares HP points. Ties go to the lower slot.
 */
export type AllyTarget =
  | 'firstAlly'
  | 'allAllies'
  | 'self'
  | 'lowestHpAlly'
  | 'lowestAbsoluteHpAlly'
  | 'otherAllies'

/**
 * A limited effect scaled by the ELN (GDD H13): `reference` at the reference SKI `k0`, the
 * natural SKI of the form at level 1 and size 100. It never reaches twice `reference`.
 */
export interface Scaled {
  reference: number
  k0: number
  /** A floor under the scaled value, as the 1 s of D57 and D58. */
  minimum?: number
}

/**
 * A percentage that grows with the executor's effective SKI up to a cap, as fractions:
 * `min(cap, base + perSki × SKI)` (ALN3).
 */
export interface Linear {
  base: number
  perSki: number
  cap: number
}

/**
 * What a buff raises or a debuff lowers. `basicRate` is how often basics come, `energyGain` the
 * energy a fighter's basics add to its side's bar (H16), `healReceived` the healing skills give
 * it (H17) and `directResistance` the share of basic and skill damage it shrugs off, after DEF
 * and affinity and before the shield (H32).
 */
export type Modifiable =
  | 'atk'
  | 'ski'
  | 'def'
  | 'basicRate'
  | 'energyGain'
  | 'healReceived'
  | 'directResistance'

/**
 * SKI scales either the intensity or the duration of an effect, never both (GDD H7): by the ELN
 * of the inherited sheets, or linearly with a fixed duration in the Alpha ones (ALN3, ALN4). A
 * fixed intensity may grow by `step` with each application of the skill in the battle, up to
 * `cap` (H21).
 */
export type Magnitude =
  | { scales: 'intensity'; intensity: Scaled; durationMs: number }
  | { scales: 'linear'; intensity: Linear; durationMs: number }
  | {
      scales: 'duration'
      intensity: number
      durationMs: Scaled
      perApplication?: { step: number; cap: number }
    }

/**
 * A cut to the target's max HP that lasts the battle (H23): HP is clamped to the new max and
 * heals stop there, while DoT still reads the full max. Conventional ones keep the strongest;
 * a cumulative one adds up to `cumulativeCap` (H28).
 */
export interface Fragmentation {
  intensity: Scaled
  cumulativeCap?: number
}

/**
 * A buff on allies. `energyPerBasic`, in tenths, replaces the energy of the executor's own basics
 * while this buff lasts on it (D93.1).
 */
export interface BuffEffect {
  kind: 'buff'
  target: AllyTarget
  property: Modifiable
  magnitude: Magnitude
  energyPerBasic?: number
}

/**
 * While it lasts, new debuffs of `property` do not land on the target; what is there stays
 * (H36). A new one renews it.
 */
export interface ImmunityEffect {
  kind: 'immunity'
  target: AllyTarget
  property: Modifiable
  durationMs: Scaled
}

/**
 * Each tick deals a fraction of the target's original max HP, through DEF and affinity (GDD H9):
 * a fixed one for a duration the ELN scales, or, in the Alpha sheets, one that grows with the
 * applicator's SKI at each tick for a fixed duration (ALN3, H15).
 */
export type DotEffect = {
  kind: 'dot'
  target: EnemyTarget
  tickMs: number
  /** How many shield points each point of a tick takes before HP (H19); 1 when omitted. */
  shieldBonus?: number
  /** A Poison, the DoT category some passives look for (M1R02-R). */
  poison?: boolean
} & ({ fractionOfMaxHp: number; durationMs: Scaled } | { intensity: Linear; durationMs: number })

/** One thing a skill does, in one of seven categories (GDD H1, H14). */
export type Effect =
  | {
      kind: 'damage'
      target: EnemyTarget
      coefficient: number
      /**
       * When set, a hit that fells its target repeats on the next one the selector picks, its
       * damage multiplied by `chain` each time (GDD 12.44, Sting Strike).
       */
      chain?: number
      /** Hits in a row at the instant of application; a random target is drawn per hit (H22). */
      hits?: number
      /**
       * The n-th hit of one application on the same target deals `1 + growth × (n − 1)` times the
       * damage (H30).
       */
      growth?: number
      /** Share of the target's effective DEF this damage ignores (H18). */
      penetration?: number
      /** Extra coefficient times the share of the executor's own HP it is missing (H26). */
      missingHpBonus?: number
      /** Damage multiplier while another living ally of this species stands (D71). */
      withAlly?: { species: string; factor: number }
      /** Applied after the hits to each target that survived them. */
      fragmentation?: Fragmentation
      /**
       * The executor stores `share` of the HP it loses to basics and skills, up to `cap` times its
       * SKI, and this damage spends the whole store as extra raw damage (H35).
       */
      retaliation?: { share: number; cap: number }
    }
  | { kind: 'heal'; target: AllyTarget; coefficient: number }
  | { kind: 'shield'; target: AllyTarget; coefficient: number; durationMs: number }
  | BuffEffect
  | {
      kind: 'debuff'
      target: EnemyTarget
      property: Modifiable
      magnitude: Magnitude
      /**
       * For a `healReceived` debuff: the share of the healing it prevents that goes to the most
       * wounded ally of the executor while the executor lives (D64).
       */
      appropriation?: number
    }
  /** Stops basics and the start of skills; the duration scales with SKI unless fixed (H14-A). */
  | { kind: 'control'; target: EnemyTarget; durationMs: Scaled | number }
  /**
   * Heals `coefficient` times the applicator's SKI every `tickMs`, `ticks` times, the first one
   * tick after the application, on the ally chosen then (H14-A).
   */
  | { kind: 'hot'; target: AllyTarget; coefficient: number; tickMs: number; ticks: number }
  | DotEffect
  /**
   * Digital Hazard: a DEF↓ of `fraction` on the executor and an ATK↑ worth the same share of its
   * natural DEF, two ordinary statuses for `durationMs` (PAS22).
   */
  | { kind: 'conversion'; fraction: Linear; durationMs: number }
  /** Enemy basics go to the executor for a fixed time; skills are not affected (H20). */
  | { kind: 'taunt'; target: EnemyTarget; durationMs: number }
  /**
   * The executor's basics go to the target while both live and the executor's DoT runs on it
   * (D66).
   */
  | { kind: 'mark'; target: EnemyTarget }
  /**
   * After each basic the target completes, deals `coefficient` times the executor's SKI at the
   * application, through DEF, affinity and shield; applications add up (H33).
   */
  | { kind: 'bleed'; target: EnemyTarget; coefficient: number; durationMs: number }
  | ImmunityEffect
  /**
   * Lifts every debuff of `property` from the `count` living allies carrying one with the fewest
   * HP points, the executor included; with none to lift it applies `otherwise` (H34).
   */
  | {
      kind: 'cleanse'
      property: Modifiable
      count: number | 'all'
      otherwise: BuffEffect | ImmunityEffect
    }
  /** Takes energy, in tenths, from the enemy bar without giving it to anyone (D63). */
  | { kind: 'energyDrain'; amount: number }
  /**
   * `hits` impacts in a row, each drawn among every living fighter of both sides, the executor
   * included (H29). An enemy takes damage and an ally gets a shield, both growing with each
   * impact on the same fighter in this application (H30); the shield follows H11 (H31).
   */
  | {
      kind: 'barrage'
      hits: number
      damage: { coefficient: number; growth: number }
      shield: { coefficient: number; growth: number; durationMs: number }
    }

/**
 * The active Tamer's passive: one fixed combat effect for the whole team, never scaled by the
 * Tamer's level (GDD 12.35). `bonus` is a fraction: 0.1 means 10%. Two kinds cut instead of
 * raising: `skillSpeed` shortens skill execution and application, and `basicDamageReduction`
 * lowers the damage the team takes from enemy basics.
 */
export type Passive = {
  kind:
    | 'atk'
    | 'damageVsDebuffed'
    | 'damage'
    | 'skillSpeed'
    | 'basicRate'
    | 'basicDamageReduction'
    | 'heal'
    | 'shield'
  bonus: number
}

/**
 * A form's passive, apart from its skill and always on, for enemies too (PAS3, PAS17). An HP
 * share is HP over the max HP Fragmentation leaves (H23, H28), and a status counts whatever its
 * origin (PAS14).
 *
 * Damage: own basics, or own basics and skills against a target, deal `factor` times while the
 * share holds (AG-C, GU-A, VE-E, MG-B, WGR-B), or `perMissing` times the missing share more
 * (GRO-B); basics deal `factor` times on a target at `share` or less (IMP-B), on every `every`-th
 * basic (BET-B), or once a charge built from `every` basics taken is spent (GOB-B); the skill
 * deals `factor` times after `basics` basics in a row on its target (MSEA-A).
 *
 * Reactions: a basic that hits may debuff a surviving target (GA-C3, TEN-A); every `every`
 * basics heal the ally with the lowest share (TE-B, RAP-B); a basic on a poisoned target heals
 * it too (PAL-A); a kill by its own direct damage hastens it (PD-B); every `every` basics taken
 * strike back (ETE-A).
 *
 * Energy: basics give `energy` while another ally is wounded (PA-B) or from the second basic in
 * a row on one enemy (SEA-B).
 *
 * Guards: while the holder lives, its side takes `factor` times the basics of an attacker under
 * one of `debuffs` (WO-B, ST-A) or the direct damage on a shielded ally (SA-C); the holder takes
 * `factor` times the direct damage of a suppressed attacker (MKA-B).
 */
export type Trait =
  | {
      kind: 'basicDamageWhileHealthy'
      share: number
      factor: number
      /** The enemy basics it takes are multiplied by this while the share holds (MG-B). */
      basicTaken?: number
    }
  | {
      kind: 'basicDamageWhileWounded'
      share: number
      factor: number
      /** The direct damage it takes at `share` or less is multiplied by `factor` (WGR-B). */
      directTaken?: { share: number; factor: number }
    }
  | { kind: 'basicDamageByMissingHp'; share: number; perMissing: number }
  | { kind: 'damageVsHealthy'; share: number; factor: number }
  | { kind: 'basicDamageVsWounded'; share: number; factor: number }
  | { kind: 'rhythm'; every: number; factor: number }
  | { kind: 'grudge'; every: number; factor: number }
  | { kind: 'focusedSkill'; basics: number; factor: number }
  | {
      kind: 'basicDebuff'
      chance: number
      property: Modifiable
      intensity: number
      durationMs: number
    }
  | {
      kind: 'basicHeal'
      every: number
      share: number
      /** A larger share for a recipient at `share` of its HP or less (RAP-B). */
      low?: { share: number; heal: number }
    }
  | { kind: 'poisonFeed'; share: number }
  | { kind: 'hasteOnKill'; intensity: number; durationMs: number }
  | { kind: 'counter'; every: number; share: number; cooldownMs: number }
  | { kind: 'energyWhileAllyWounded'; share: number; energy: number }
  | { kind: 'focusEnergy'; energy: number }
  | { kind: 'debuffedAttackerGuard'; debuffs: readonly Modifiable[]; factor: number }
  | { kind: 'shieldedGuard'; factor: number }
  | { kind: 'suppressedAttackerGuard'; factor: number }

/**
 * A species' special action, used only in boss battles in the MVP. Its effects land together, in
 * order; a Rookie has one, and from Champion on a skill may have more (GDD H14).
 */
export interface Skill {
  executionMs: number
  /** When the effects land, counted from the start of the execution. */
  applicationMs: number
  effects: readonly [Effect, ...Effect[]]
}

/** The part of a species that combat reads (the GDD's "ficha"). */
export interface Sheet {
  /**
   * The evolutionary line, so passives of one line never add up (PAS21); a sheet without one
   * stands apart.
   */
  line?: string
  stage: Stage
  affinity: Affinity
  /** Share of the budget per stat; the four add up to 1. */
  distribution: Stats
  /** The form factor F of the budget: 1.5 for a Jogress (J1), 1 when omitted. */
  form?: number
  basic: Basic
  skill: Skill
  /** The form's passive; none for the forms the game design has not migrated yet (PAS4). */
  trait?: Trait
  /**
   * While the partner species stands in the same team, enemy basics deal this one
   * `basicDamageTaken` times their damage (H27).
   */
  bond?: { partner: string; basicDamageTaken: number }
}

/** A Digimon as it enters a battle. */
export interface Combatant {
  species: string
  sheet: Sheet
  level: number
  /** In percent, from 80 to 180. */
  size: number
  /** The grade of the egg it hatched from, for the tie-break of H4; none for enemies. */
  grade?: Grade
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
      cause: 'basic' | 'skill' | 'dot' | 'bleed' | 'counter'
      damage: number
      /**
       * The shield points the hit spent, present only when it spent some; above `damage` when a
       * shield bonus spends more than one per point (H19).
       */
      absorbed?: number
      /** The target's HP after the hit. */
      hp: number
    }
  | {
      kind: 'heal'
      atMs: number
      source: FighterRef
      target: FighterRef
      amount: number
      hp: number
    }
  | {
      kind: 'shield'
      atMs: number
      source: FighterRef
      target: FighterRef
      amount: number
      untilMs: number
    }
  | {
      kind: 'modifier'
      atMs: number
      source: FighterRef
      target: FighterRef
      property: Modifiable
      direction: 'buff' | 'debuff'
      intensity: number
      untilMs: number
    }
  | { kind: 'control'; atMs: number; source: FighterRef; target: FighterRef; untilMs: number }
  | { kind: 'dot'; atMs: number; source: FighterRef; target: FighterRef; untilMs: number }
  /** A heal over time began on the target; each tick is a `heal` (H14-A). */
  | { kind: 'hot'; atMs: number; source: FighterRef; target: FighterRef; untilMs: number }
  | { kind: 'bleed'; atMs: number; source: FighterRef; target: FighterRef; untilMs: number }
  | { kind: 'taunt'; atMs: number; source: FighterRef; target: FighterRef; untilMs: number }
  | { kind: 'mark'; atMs: number; source: FighterRef; target: FighterRef }
  | {
      kind: 'immunity'
      atMs: number
      source: FighterRef
      target: FighterRef
      property: Modifiable
      untilMs: number
    }
  /** Every debuff of `property` left the target (H34). */
  | { kind: 'cleanse'; atMs: number; source: FighterRef; target: FighterRef; property: Modifiable }
  /** The target's max HP for the rest of the battle after a Fragmentation, and its HP. */
  | {
      kind: 'fragment'
      atMs: number
      source: FighterRef
      target: FighterRef
      maxHp: number
      hp: number
    }
  | { kind: 'defeat'; atMs: number; fighter: FighterRef }
  /** A side's bar after a change, in tenths of a point. Boss battles only. */
  | { kind: 'energy'; atMs: number; side: Side; energy: number }
  /** A skill begins; its window, already paced by the Tamer, ends at `endsAtMs`. */
  | { kind: 'skillStart'; atMs: number; fighter: FighterRef; endsAtMs: number }
  /** A stun cut the running skill: what it had not applied yet is lost, its window stays (C15). */
  | { kind: 'interrupt'; atMs: number; fighter: FighterRef }

/** HP of each fighter, in slot order. */
export interface SideHp {
  allies: number[]
  enemies: number[]
}

/**
 * Everything a battle did, from the allies' point of view. Allies down is a defeat even when the
 * enemies fell at the same instant (C14); no winner by the time cap is an impasse (B3).
 */
export interface BattleLog {
  outcome: 'victory' | 'defeat' | 'impasse'
  endMs: number
  start: {
    allies: { maxHp: number; hp: number }[]
    enemies: { maxHp: number; hp: number }[]
  }
  events: BattleEvent[]
  end: SideHp
}

/** How settled a number is in the game design (GDD 1). */
export type DesignState = 'approved' | 'candidate' | 'provisional'

/** A species as the world defines it: its sheet, its line and how settled the sheet is. */
export interface SpeciesDef extends Sheet {
  line: string
  state: DesignState
  /** How many of this species a team may field; 1 when omitted (H24). */
  teamLimit?: number
}

/** One enemy of a boss encounter, with its own level and size. */
export interface BossMember {
  species: string
  level: number
  size: number
}

/** A farm map: who shows up, at which levels, what a victory gives and what opens it. */
export interface MapDef {
  id: string
  enemies: readonly string[]
  levels: { min: number; max: number }
  /** The boss of a Farm map, which interrupts the farm now and then: one to three enemies. */
  boss: readonly BossMember[] | null
  /** Chance out of 100,000 that a boss victory gives a Hunt ticket, one roll per victory (HUNT8). */
  ticketChance: number
  /** The boss slots in the order their skills run, when the design sets it (PVE13). */
  bossSetup?: { skillOrder: readonly (1 | 2 | 3)[] }
  /**
   * Weights of a common encounter with one, two or three enemies, before and after the account's
   * first hatch (PVE6, PVE14). A map without them meets one enemy at a time.
   */
  encounters?: { beforeHatch: readonly number[]; afterHatch: readonly number[] }
  /** The account level that opens the map (PVE20). */
  unlock: { accountLevel: number }
}

/**
 * A Hunt by ticket: one advanced battle against a fixed pair, entered from the Hub (HUNT7, HR1 to
 * HC3).
 */
export interface HuntDef {
  id: string
  stage: Exclude<Stage, 'ultimate'>
  affinity: Exclude<Affinity, 'free'>
  /** The pair in slot order, each at its level and size. */
  boss: readonly BossMember[]
  /** The boss slots in the order their skills run. */
  skillOrder: readonly (1 | 2 | 3)[]
  /** The account level that opens the Hunt (HUNT9). */
  unlock: { accountLevel: number }
}

/** A Tamer the world offers, with its fixed passive and its canonical partner. */
export interface TamerDef {
  passive: Passive
  /** The line of the egg the Tamer's track gives at level 100 (PROG6). */
  partner: string
  state: DesignState
}

/** What a milestone of a reward track gives, claimed once and by hand (PROG2 to PROG6). */
export interface Milestone {
  level: number
  bits: number
  potions: { kind: PotionKind; count: number } | null
  chips: number
  protections: number
  /** An egg of the Tamer's partner at +0, with this grade. */
  partnerEgg: Grade | null
}

/**
 * One of the groups a new account picks from: its Digimon, the level they start at and the
 * Tamers that come with it.
 */
export interface StarterGroup {
  id: string
  digimon: readonly string[]
  level: number
  tamers: readonly string[]
}

/** Everything the rules read about the world. Names, texts and sprites live in content. */
export interface World {
  species: Readonly<Record<string, SpeciesDef>>
  evolutions: readonly Evolution[]
  recipes: readonly FusionRecipe[]
  maps: readonly MapDef[]
  hunts: readonly HuntDef[]
  tamers: Readonly<Record<string, TamerDef>>
  starterGroups: readonly StarterGroup[]
  chips: readonly string[]
  /** The account's track and the one every Tamer has (PROG2, PROG3). */
  tracks: { account: readonly Milestone[]; tamer: readonly Milestone[] }
}

/** A team Digimon in the farm, with the HP it carries from one battle to the next. */
export interface FarmMember {
  digimon: Digimon
  hp: number
}

/** The active Tamer of an account: which one, and its own level and experience. */
export interface TamerState {
  id: string
  level: number
  xp: number
}

/** The five potions of the MVP (ECO7). */
export type PotionKind = 'small' | 'medium' | 'large' | 'superior' | 'ultimate'

/** The team fighting without pause in one map, with or without the player around. */
export interface Farm {
  map: string
  /** One to three members, in slot order. */
  team:
    | readonly [FarmMember]
    | readonly [FarmMember, FarmMember]
    | readonly [FarmMember, FarmMember, FarmMember]
  /** The team slots in the order their skills run in a boss fight (C16). */
  skillOrder: readonly (1 | 2 | 3)[]
  tamer: TamerState
  /** The account's own progression, credited with every Digimon's reward (GDD 12.46). */
  account: { level: number; xp: number }
  /** How many potions of each kind the account holds; the team drinks the largest first (ECO10). */
  potions: Record<PotionKind, number>
  /** Whether the team drinks potions between battles at all (ECO9). */
  autoPotion: boolean
  /** A member under this fraction of its max HP drinks potions between battles (ECO9). */
  potionThreshold: number
  lastSettledAt: number
  /** When the account's first egg hatched, which changes the encounters for good (PVE14). */
  firstHatchAt: number | null
  /** The player's last request before this settlement; the boss clocks read it (HUNT6). */
  lastSeenAt: number
  /** Battles that start from here on are offline: half the rewards and no boss (PROG12, PROG13). */
  onlineUntil: number
  /** The offline farm time already spent on a server day, out of the daily quota (PROG14). */
  offline: { day: number; usedMs: number }
  /** When the next battle starts; it replays identically until it ends. */
  nextBattleAt: number
  battleIndex: number
  /**
   * Online farm time toward the next boss roll, one clock per map (HUNT5, HUNT6). Only the map in
   * farm runs; the others pause. They all go back to zero after an absence or ten minutes out of
   * combat (HUNT6).
   */
  bossClocks: Record<string, number>
  /** When the team left combat for the Hub or a defeat; null while it farms (HUNT6). */
  leftAt: number | null
  /** A farm stops when the whole team falls to common enemies, until the player sends it out again. */
  status: 'farming' | 'stopped'
}

/** What a settlement computed: the updated farm and what it earned meanwhile. */
export interface Settlement {
  farm: Farm
  victories: number
  bossVictories: number
  /** Boss fights lost; the team stays on the map (B7). */
  bossDefeats: number
  /** Whether the team fell to common enemies and went back to the Hub. */
  defeated: boolean
  bits: number
  dna: Record<string, number>
  /** Hunt tickets the farm bosses gave (HUNT8). */
  tickets: number
  potionsUsed: number
  /** Farm time spent offline, which paid half (PROG13). */
  offlineMs: number
  /** Eggs a farm boss dropped, at +0 (HUNT2). */
  eggs: { line: string; grade: Grade }[]
}

/** Why a Hunt sequence ended (HUNT10); an impasse ends it as a defeat would (provisional, DEV-46). */
export type HuntResult = 'target' | 'tickets' | 'defeat' | 'impasse' | 'gaveUp' | 'disconnected'

/**
 * A Hunt sequence under way: the team, locked at the entry, fighting one battle after another until
 * the target, a defeat or the last ticket (HUNT10).
 */
export interface Hunt {
  hunt: string
  /** The members in slot order; a fallen one has 0 HP and stays out until the Hub. */
  team: Farm['team']
  /** The team slots in the order their skills run (C16). */
  skillOrder: readonly (1 | 2 | 3)[]
  /** The active Tamer, whose passive applies; a Hunt gives no experience (XP1). */
  tamer: string
  potions: Record<PotionKind, number>
  autoPotion: boolean
  potionThreshold: number
  tickets: number
  /** Victories wanted; null repeats until the tickets run out. */
  target: number | null
  victories: number
  nextBattleAt: number
  battleIndex: number
  /** The player's last request before this settlement; a disconnection ends the Hunt (HUNT10). */
  lastSeenAt: number
}

/** What a Hunt settlement computed: the updated sequence and what its victories gave. */
export interface HuntSettlement {
  hunt: Hunt
  /** Victories of this settlement, each one a ticket spent (HUNT8). */
  victories: number
  chips: number
  protections: number
  potionsUsed: number
  /** Set when the sequence ended: why and when. The team is back at full HP (HUNT10). */
  ended: { result: HuntResult; at: number } | null
}
