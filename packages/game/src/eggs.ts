import {
  BITS_PER_EGG,
  DNA_PER_EGG,
  GRADE_ODDS,
  HATCH_MS,
  MAX_UPGRADE,
  SIZE_RANGES,
  UPGRADE_STEPS,
} from './balance'
import { createRandom } from './random'
import type { Digimon, Egg, Grade } from './types'

/** The sizes an egg can still hatch with: its lower bound rises a tenth of the width per upgrade. */
export function sizeRange(egg: Pick<Egg, 'grade' | 'upgrade'>): { min: number; max: number } {
  const { min, max } = SIZE_RANGES[egg.grade]
  const upgrade = Math.min(MAX_UPGRADE, Math.max(0, egg.upgrade))
  return { min: min + ((max - min) / MAX_UPGRADE) * upgrade, max }
}

/** How long an egg of this grade stays in the incubator. */
export function hatchDurationMs(grade: Grade): number {
  return HATCH_MS[grade]
}

/**
 * The rookie of the egg's line, at level 1, with a whole size drawn uniformly from the egg's
 * range (formulas 1.1). The seed comes from the server; the same seed hatches the same size.
 */
export function hatch(input: { egg: Egg; seed: string }): Digimon {
  const { min, max } = sizeRange(input.egg)
  return {
    species: input.egg.line,
    level: 1,
    xp: 0,
    size: createRandom(input.seed).integer(Math.ceil(min), Math.floor(max)),
    origin: { grade: input.egg.grade, upgrade: input.egg.upgrade },
  }
}

const GRADES: readonly Grade[] = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS']

function drawGrade(seed: string): Grade {
  let roll = createRandom(seed).integer(1, 1000)
  for (const grade of GRADES) {
    roll -= GRADE_ODDS[grade]
    if (roll <= 0) return grade
  }
  return 'D'
}

export type DnaConversionResult =
  | { kind: 'refused'; reason: 'notEnoughDna' | 'notEnoughBits' }
  | { kind: 'egg'; dna: number; bits: number; egg: Egg }
  | { kind: 'energy'; dna: number; bits: number; energy: number }

/**
 * Converts species DNA either into an egg (plus its Bits cost) or one-for-one into generic energy.
 */
export function convertDna(input: {
  line: string
  dna: number
  bits: number
  reward: 'egg' | 'energy'
  quantity?: number
  seed: string
}): DnaConversionResult {
  if (input.reward === 'energy') {
    const quantity = input.quantity ?? 1
    if (input.dna < quantity) return { kind: 'refused', reason: 'notEnoughDna' }
    return { kind: 'energy', dna: input.dna - quantity, bits: input.bits, energy: quantity }
  }
  if (input.dna < DNA_PER_EGG) return { kind: 'refused', reason: 'notEnoughDna' }
  if (input.bits < BITS_PER_EGG) return { kind: 'refused', reason: 'notEnoughBits' }
  return {
    kind: 'egg',
    dna: input.dna - DNA_PER_EGG,
    bits: input.bits - BITS_PER_EGG,
    egg: { line: input.line, grade: drawGrade(input.seed), upgrade: 0 },
  }
}

export function upgradeEnergyCost(upgrade: number): number {
  return UPGRADE_STEPS[upgrade]?.energy ?? 0
}

/** What an upgrade attempt did. `protected` means a destruction was turned into a lost level. */
export type UpgradeResult =
  | { outcome: 'success' | 'failure' | 'protected'; egg: Egg }
  | { outcome: 'destroyed' }
  | { outcome: 'refused'; reason: 'maxed' }

/**
 * One attempt to raise an egg from +u to +u+1. Each attempt spends an upgrade item of the line;
 * with `protect`, a destruction drops one level instead (floor +0) and spends the protection.
 */
export function upgradeEgg(input: { egg: Egg; protect: boolean; seed: string }): UpgradeResult {
  const { egg } = input
  if (egg.upgrade >= MAX_UPGRADE) return { outcome: 'refused', reason: 'maxed' }
  const odds = UPGRADE_STEPS[egg.upgrade]
  if (!odds) return { outcome: 'refused', reason: 'maxed' }
  const roll = createRandom(input.seed).integer(1, 1000)
  if (roll <= odds.success) return { outcome: 'success', egg: { ...egg, upgrade: egg.upgrade + 1 } }
  if (roll <= odds.success + odds.failure) return { outcome: 'failure', egg }
  if (!input.protect) return { outcome: 'destroyed' }
  return { outcome: 'protected', egg: { ...egg, upgrade: Math.max(0, egg.upgrade - 1) } }
}
