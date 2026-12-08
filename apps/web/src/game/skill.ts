import { fill, texts } from '@dmi/content'
import { type Effect, eln, type Magnitude, type Sheet } from '@dmi/game'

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

/** When the skill's effects land and how long it holds the sequence. */
export function describeTiming(sheet: Sheet): string {
  return fill(texts.ui.sheet.skillTiming, {
    execution: seconds(sheet.skill.executionMs),
    application: seconds(sheet.skill.applicationMs),
  })
}

// Intensity and duration at this executor's SKI: the ELN scales one of them (H7, H13).
function magnitude(value: Magnitude, executor: Executor) {
  return value.scales === 'intensity'
    ? { intensity: eln(value.intensity, executor), durationMs: value.durationMs }
    : { intensity: value.intensity, durationMs: eln(value.durationMs, executor) }
}

/** Each effect of the skill in one line, at the executor's SKI; Tamer and battle modifiers stay out. */
export function describeEffects(sheet: Sheet, executor: Executor): string[] {
  return sheet.skill.effects.map((effect) => describeEffect(effect, executor))
}

function describeEffect(effect: Effect, executor: Executor): string {
  const { effects, targets, properties } = texts.ui.sheet
  switch (effect.kind) {
    case 'damage':
      return effect.chain === undefined
        ? fill(effects.damage, {
            percent: percent(effect.coefficient),
            target: targets[effect.target],
          })
        : fill(effects.chain, {
            percent: percent(effect.coefficient),
            target: targets[effect.target],
            chain: percent(effect.chain),
          })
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
      return fill(effects[effect.kind], {
        property: properties[effect.property],
        percent: percent(intensity),
        target: targets[effect.target],
        seconds: seconds(durationMs),
      })
    }
    case 'control':
      return fill(effects.control, {
        target: targets[effect.target],
        seconds: seconds(eln(effect.durationMs, executor)),
      })
    case 'dot':
      return fill(effects.dot, {
        percent: percent(effect.fractionOfMaxHp),
        target: targets[effect.target],
        tick: seconds(effect.tickMs),
        seconds: seconds(eln(effect.durationMs, executor)),
      })
    case 'conversion':
      return fill(effects.conversion, {
        percent: percent(effect.fraction),
        seconds: seconds(eln(effect.durationMs, executor)),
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
      })
    default: {
      const unknown: never = effect
      throw new Error(`Unknown effect ${String(unknown)}`)
    }
  }
}
