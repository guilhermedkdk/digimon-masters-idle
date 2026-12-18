import { fill, type MoveKind, texts, world } from '@dmi/content'
import {
  type AllyTarget,
  type Effect,
  type EnemyTarget,
  eln,
  linearIntensity,
  type Magnitude,
  type Scaled,
  type Sheet,
  type SpeciesDef,
} from '@dmi/game'

// Energy is stored in tenths of the game design's points (world.ts).
const ENERGY_TENTHS = 10

const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const seconds = (ms: number) => `${decimal.format(ms / 1000)} s`
const percent = (fraction: number) => decimal.format(fraction * 100)

/** The SKI and level a Digimon brings to its effects; the ELN reads both. */
export interface Executor {
  ski: number
  level: number
}

/** The basic attack in one line: its interval, its share of ATK and the energy it adds. */
export function describeBasic(sheet: Sheet): string {
  return fill(texts.ui.sheet.basicLine, {
    seconds: seconds(sheet.basic.intervalMs),
    percent: percent(sheet.basic.coefficient),
    energy: decimal.format(sheet.basic.energy / ENERGY_TENTHS),
  })
}

/** The basic's share of ATK, the number its row leads with. */
export function basicMark(sheet: Sheet): string {
  return fill(texts.ui.sheet.basicMark, { percent: percent(sheet.basic.coefficient) })
}

type SkillKind = Exclude<MoveKind, 'basic'>

const KIND_BY_TARGET: Record<EnemyTarget | AllyTarget, SkillKind> = {
  firstEnemy: 'single',
  allEnemies: 'aoe',
  priorityEnemy: 'single',
  lowestEhp: 'single',
  castingEnemy: 'single',
  lastEnemy: 'single',
  randomEnemy: 'single',
  fastestEnemy: 'single',
  firstAlly: 'special',
  allAllies: 'special',
  self: 'special',
  lowestHpAlly: 'special',
  lowestAbsoluteHpAlly: 'special',
  otherAllies: 'special',
}

/** The icon a skill wears: one enemy, every enemy, or anything that aims elsewhere. */
export function skillKind(sheet: Sheet): SkillKind {
  const first = sheet.skill.effects[0]
  return first && 'target' in first ? KIND_BY_TARGET[first.target] : 'special'
}

/** The main number of the skill's first effect at the executor's SKI; null when it has none. */
export function skillMark(sheet: Sheet, executor: Executor): string | null {
  const first = sheet.skill.effects[0]
  const { skillMark: mark, propertyUp, propertyDown, properties } = texts.ui.sheet
  switch (first?.kind) {
    case 'damage':
    case 'heal':
    case 'shield':
    case 'hot':
    case 'bleed':
      return fill(mark, { percent: percent(first.coefficient) })
    case 'buff':
    case 'debuff':
      // Only a natural attribute is short enough to lead the row.
      if (!(first.property in texts.ui.collection.statNames)) return null
      return fill(first.kind === 'buff' ? propertyUp : propertyDown, {
        property: properties[first.property],
        percent: percent(magnitude(first.magnitude, executor).intensity),
      })
    default:
      return null
  }
}

/** The bonus a passive adds, when it is a single percentage; null otherwise. */
export function traitMark(sheet: Sheet): string | null {
  const { trait } = sheet
  switch (trait?.kind) {
    case 'basicDamageWhileHealthy':
    case 'basicDamageWhileWounded':
    case 'damageVsHealthy':
    case 'basicDamageVsWounded':
    case 'rhythm':
    case 'grudge':
    case 'focusedSkill':
      return fill(texts.ui.sheet.traitMark, { percent: percent(trait.factor - 1) })
    default:
      return null
  }
}

/** When the skill's effects land and how long it holds the sequence. */
export function describeTiming(sheet: Sheet): string {
  return fill(texts.ui.sheet.skillTiming, {
    execution: seconds(sheet.skill.executionMs),
    application: seconds(sheet.skill.applicationMs),
  })
}

// Intensity and duration at this executor's SKI: the ELN or the ALN scales one of them (H7, H13,
// ALN3).
function magnitude(value: Magnitude, executor: Executor) {
  if (value.scales === 'intensity') {
    return { intensity: eln(value.intensity, executor), durationMs: value.durationMs }
  }
  if (value.scales === 'linear') {
    return {
      intensity: linearIntensity(value.intensity, executor.ski),
      durationMs: value.durationMs,
    }
  }
  return { intensity: value.intensity, durationMs: eln(value.durationMs, executor) }
}

// A duration fixed by the sheet (ALN4) or scaled by the ELN.
const durationOf = (value: Scaled | number, executor: Executor) =>
  typeof value === 'number' ? value : eln(value, executor)

/** Each effect of the skill in one line, at the executor's SKI; Tamer and battle modifiers stay out. */
export function describeEffects(sheet: Sheet, executor: Executor): string[] {
  return sheet.skill.effects.map((effect) => describeEffect(effect, executor))
}

const withClauses = (line: string, clauses: (string | false)[]) =>
  [line, ...clauses.filter((clause) => clause !== false)].join('; ')

type DamageEffect = Extract<Effect, { kind: 'damage' }>

function damageClauses(effect: DamageEffect, executor: Executor): (string | false)[] {
  const { clauses } = texts.ui.sheet
  const { hits, growth, penetration, missingHpBonus, withAlly, fragmentation, retaliation } = effect
  return [
    hits !== undefined &&
      hits > 1 &&
      fill(effect.target === 'randomEnemy' ? clauses.hitsRandom : clauses.hits, {
        hits: String(hits),
      }),
    growth !== undefined && growth > 0 && fill(clauses.growth, { percent: percent(growth) }),
    penetration !== undefined && fill(clauses.penetration, { percent: percent(penetration) }),
    missingHpBonus !== undefined && fill(clauses.missingHp, { percent: percent(missingHpBonus) }),
    withAlly !== undefined &&
      fill(clauses.withAlly, {
        species: texts.species[withAlly.species] ?? withAlly.species,
        percent: percent(withAlly.factor - 1),
      }),
    fragmentation !== undefined &&
      [
        fill(clauses.fragmentation, {
          percent: percent(eln(fragmentation.intensity, executor)),
        }),
        ...(fragmentation.cumulativeCap === undefined
          ? []
          : [fill(clauses.fragmentationCap, { cap: percent(fragmentation.cumulativeCap) })]),
      ].join(', '),
    retaliation !== undefined &&
      fill(clauses.retaliation, {
        percent: percent(retaliation.share),
        cap: percent(retaliation.cap),
      }),
  ]
}

function describeEffect(effect: Effect, executor: Executor): string {
  const { effects, targets, properties, clauses } = texts.ui.sheet
  switch (effect.kind) {
    case 'damage':
      return withClauses(
        effect.chain === undefined
          ? fill(effects.damage, {
              percent: percent(effect.coefficient),
              target: targets[effect.target],
            })
          : fill(effects.chain, {
              percent: percent(effect.coefficient),
              target: targets[effect.target],
              chain: percent(effect.chain),
            }),
        damageClauses(effect, executor),
      )
    case 'heal':
      return fill(effects.heal, {
        percent: percent(effect.coefficient),
        target: targets[effect.target],
      })
    case 'shield':
      return fill(effects.shield, {
        percent: percent(effect.coefficient),
        target: targets[effect.target],
        seconds: seconds(effect.durationMs),
      })
    case 'buff':
    case 'debuff': {
      const { intensity, durationMs } = magnitude(effect.magnitude, executor)
      const growth =
        effect.magnitude.scales === 'duration' ? effect.magnitude.perApplication : undefined
      return withClauses(
        fill(effects[effect.kind], {
          property: properties[effect.property],
          percent: percent(intensity),
          target: targets[effect.target],
          seconds: seconds(durationMs),
        }),
        [
          growth !== undefined &&
            fill(clauses.perApplication, {
              step: percent(growth.step),
              cap: percent(growth.cap),
            }),
          effect.kind === 'buff' &&
            effect.energyPerBasic !== undefined &&
            fill(clauses.energyPerBasic, {
              energy: decimal.format(effect.energyPerBasic / ENERGY_TENTHS),
            }),
          effect.kind === 'debuff' &&
            effect.appropriation !== undefined &&
            fill(clauses.appropriation, { percent: percent(effect.appropriation) }),
        ],
      )
    }
    case 'control':
      return fill(effects.control, {
        target: targets[effect.target],
        seconds: seconds(durationOf(effect.durationMs, executor)),
      })
    case 'hot':
      return fill(effects.hot, {
        target: targets[effect.target],
        percent: percent(effect.coefficient),
        tick: seconds(effect.tickMs),
        ticks: String(effect.ticks),
      })
    case 'dot':
      return withClauses(
        fill(effects.dot, {
          percent: percent(
            'intensity' in effect
              ? linearIntensity(effect.intensity, executor.ski)
              : effect.fractionOfMaxHp,
          ),
          target: targets[effect.target],
          tick: seconds(effect.tickMs),
          seconds: seconds(durationOf(effect.durationMs, executor)),
        }),
        [
          effect.shieldBonus !== undefined &&
            effect.shieldBonus !== 1 &&
            fill(clauses.shieldBonus, { bonus: decimal.format(effect.shieldBonus) }),
          effect.poison === true && clauses.poison,
        ],
      )
    case 'conversion':
      return fill(effects.conversion, {
        percent: percent(linearIntensity(effect.fraction, executor.ski)),
        seconds: seconds(effect.durationMs),
      })
    case 'taunt':
      return fill(effects.taunt, {
        target: targets[effect.target],
        seconds: seconds(effect.durationMs),
      })
    case 'mark':
      return fill(effects.mark, { target: targets[effect.target] })
    case 'energyDrain':
      return fill(effects.energyDrain, { energy: decimal.format(effect.amount / ENERGY_TENTHS) })
    case 'bleed':
      return fill(effects.bleed, {
        target: targets[effect.target],
        seconds: seconds(effect.durationMs),
        percent: percent(effect.coefficient),
      })
    case 'immunity':
      return fill(effects.immunity, {
        property: properties[effect.property],
        target: targets[effect.target],
        seconds: seconds(eln(effect.durationMs, executor)),
      })
    case 'cleanse':
      return fill(effects.cleanse, {
        property: properties[effect.property],
        count:
          effect.count === 'all'
            ? effects.cleanseAll
            : fill(effects.cleanseCount, { count: String(effect.count) }),
        otherwise: describeEffect(effect.otherwise, executor),
      })
    case 'barrage':
      return fill(effects.barrage, {
        hits: String(effect.hits),
        percent: percent(effect.damage.coefficient),
        shield: percent(effect.shield.coefficient),
        seconds: seconds(effect.shield.durationMs),
        damageGrowth: percent(effect.damage.growth),
        shieldGrowth: percent(effect.shield.growth),
      })
    default: {
      const unknown: never = effect
      throw new Error(`Unknown effect ${String(unknown)}`)
    }
  }
}

/** The form's passive in one line, with its numbers; null for a form without one (PAS3). */
export function describeTrait(sheet: Sheet): string | null {
  const { trait } = sheet
  if (!trait) return null
  const { traitEffects, properties, or } = texts.ui.sheet
  switch (trait.kind) {
    case 'basicDamageWhileHealthy':
      return withClauses(
        fill(traitEffects.basicDamageWhileHealthy, {
          percent: percent(trait.factor - 1),
          share: percent(trait.share),
        }),
        [
          trait.basicTaken !== undefined &&
            fill(traitEffects.basicTaken, { percent: percent(1 - trait.basicTaken) }),
        ],
      )
    case 'basicDamageWhileWounded':
      return withClauses(
        fill(traitEffects.basicDamageWhileWounded, {
          percent: percent(trait.factor - 1),
          share: percent(trait.share),
        }),
        [
          trait.directTaken !== undefined &&
            fill(traitEffects.directTaken, {
              share: percent(trait.directTaken.share),
              percent: percent(1 - trait.directTaken.factor),
            }),
        ],
      )
    case 'damageVsHealthy':
    case 'basicDamageVsWounded':
      return fill(traitEffects[trait.kind], {
        percent: percent(trait.factor - 1),
        share: percent(trait.share),
      })
    case 'rhythm':
    case 'grudge':
      return fill(traitEffects[trait.kind], {
        every: String(trait.every),
        percent: percent(trait.factor - 1),
      })
    case 'focusedSkill':
      return fill(traitEffects.focusedSkill, {
        basics: String(trait.basics),
        percent: percent(trait.factor - 1),
      })
    case 'poisonFeed':
      return fill(traitEffects.poisonFeed, { percent: percent(trait.share) })
    case 'hasteOnKill':
      return fill(traitEffects.hasteOnKill, {
        percent: percent(trait.intensity),
        seconds: seconds(trait.durationMs),
      })
    case 'counter':
      return fill(traitEffects.counter, {
        every: String(trait.every),
        percent: percent(trait.share),
        seconds: seconds(trait.cooldownMs),
      })
    case 'focusEnergy':
      return fill(traitEffects.focusEnergy, {
        energy: decimal.format(trait.energy / ENERGY_TENTHS),
      })
    case 'suppressedAttackerGuard':
      return fill(traitEffects.suppressedAttackerGuard, { percent: percent(1 - trait.factor) })
    case 'basicDamageByMissingHp':
      return fill(traitEffects.basicDamageByMissingHp, {
        low: percent(trait.perMissing * (1 - trait.share)),
        high: percent(trait.perMissing),
        share: percent(trait.share),
      })
    case 'basicDebuff':
      return fill(traitEffects.basicDebuff, {
        chance: percent(trait.chance),
        property: properties[trait.property],
        percent: percent(trait.intensity),
        seconds: seconds(trait.durationMs),
      })
    case 'basicHeal':
      return withClauses(
        fill(traitEffects.basicHeal, {
          every: String(trait.every),
          percent: percent(trait.share),
        }),
        [
          trait.low !== undefined &&
            fill(traitEffects.basicHealLow, {
              percent: percent(trait.low.heal),
              share: percent(trait.low.share),
            }),
        ],
      )
    case 'energyWhileAllyWounded':
      return fill(traitEffects.energyWhileAllyWounded, {
        energy: decimal.format(trait.energy / ENERGY_TENTHS),
        share: percent(trait.share),
      })
    case 'debuffedAttackerGuard':
      return fill(traitEffects.debuffedAttackerGuard, {
        percent: percent(1 - trait.factor),
        debuffs: trait.debuffs.map((property) => `${properties[property]}↓`).join(or),
      })
    case 'shieldedGuard':
      return fill(traitEffects.shieldedGuard, { percent: percent(1 - trait.factor) })
    default: {
      const unknown: never = trait
      throw new Error(`Unknown passive ${String(unknown)}`)
    }
  }
}

/** What sets the form apart outside its skill: more than one per team (H24) or a bond (H27). */
export function describeTraits(species: SpeciesDef): string[] {
  const { teamLimit, bond } = texts.ui.sheet
  return [
    ...(species.teamLimit !== undefined && species.teamLimit > 1
      ? [fill(teamLimit, { limit: String(species.teamLimit) })]
      : []),
    ...(species.bond
      ? [
          fill(bond, {
            partner: texts.species[species.bond.partner] ?? species.bond.partner,
            percent: percent(1 - species.bond.basicDamageTaken),
          }),
        ]
      : []),
  ]
}

/** A number of a move as one form had it and as the next one has it. */
export interface MoveShift {
  label: string
  before: string
  after: string
}

/** One move of the form an evolution leads to, with what moved from the form before it. */
export interface MoveChange {
  kind: 'basic' | 'skill' | 'trait'
  name: string
  lines: string[]
  mark: string | null
  shifts: MoveShift[]
  /** The old form had no move of this name: the skill nearly always, a passive when it is another. */
  fresh: boolean
}

function basicShifts(from: Sheet, to: Sheet): MoveShift[] {
  const { shifts } = texts.ui.sheet
  return [
    {
      label: shifts.interval,
      before: seconds(from.basic.intervalMs),
      after: seconds(to.basic.intervalMs),
    },
    {
      label: shifts.share,
      before: basicMark(from),
      after: basicMark(to),
    },
    {
      label: shifts.energy,
      before: decimal.format(from.basic.energy / ENERGY_TENTHS),
      after: decimal.format(to.basic.energy / ENERGY_TENTHS),
    },
  ].filter((shift) => shift.before !== shift.after)
}

/**
 * What an evolution changes in the moves, at the executor the new form brings: its skill, the
 * basic when one of its numbers moved, and the passive when it is another one. A passive the new
 * form lacks stays out, since that form only waits for the game design (PAS4).
 */
export function moveChanges(from: string, to: string, executor: Executor): MoveChange[] {
  const before = world.species[from]
  const after = world.species[to]
  if (!before || !after) return []
  const { skillUnnamed, basicName } = texts.ui.sheet
  const skillName = texts.skills[to] ?? skillUnnamed
  const changes: MoveChange[] = [
    {
      kind: 'skill',
      name: skillName,
      lines: describeEffects(after, executor),
      mark: skillMark(after, executor),
      shifts: [],
      fresh: skillName !== (texts.skills[from] ?? skillUnnamed),
    },
  ]
  const shifts = basicShifts(before, after)
  if (shifts.length) {
    changes.push({
      kind: 'basic',
      name: basicName,
      lines: [],
      mark: null,
      shifts,
      fresh: false,
    })
  }
  const trait = describeTrait(after)
  const traitName = texts.traits[to] ?? ''
  const oldName = texts.traits[from] ?? ''
  if (trait && (trait !== describeTrait(before) || traitName !== oldName)) {
    changes.push({
      kind: 'trait',
      name: traitName,
      lines: [trait],
      mark: traitMark(after),
      shifts: [],
      fresh: !before.trait || traitName !== oldName,
    })
  }
  return changes
}
