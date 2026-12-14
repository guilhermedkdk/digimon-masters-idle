import {
  BITS_PER_EGG,
  DNA_PER_EGG,
  GRADE_ODDS,
  HATCH_MS,
  MAX_UPGRADE,
  RECYCLE_ENERGY,
  SIZE_RANGES,
  UPGRADE_STEPS,
} from './balance'
import { createRandom, type Random } from './random'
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
 * The rookie of the egg's line, at level 1, with a size in hundredths drawn uniformly from the
 * egg's range (formulas 1.1, BAL3). The seed comes from the server; the same seed hatches the same
 * size.
 */
export function hatch(input: { egg: Egg; seed: string }): Digimon {
  const { min, max } = sizeRange(input.egg)
  const hundredths = createRandom(input.seed).integer(Math.ceil(min * 100), Math.floor(max * 100))
  return {
    species: input.egg.line,
    level: 1,
    xp: 0,
    reserve: 0,
    size: hundredths / 100,
    origin: { grade: input.egg.grade, upgrade: input.egg.upgrade },
  }
}

const GRADES: readonly Grade[] = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS']

/** A grade drawn at the universal odds (AQ-O3, HUNT2). */
export function drawGrade(random: Random): Grade {
  let roll = random.integer(1, 1000)
  for (const grade of GRADES) {
    roll -= GRADE_ODDS[grade]
    if (roll <= 0) return grade
  }
  return 'D'
}

/** What a DNA conversion gave, with the DNA and bits left. */
export type DnaConversion =
  | { kind: 'refused'; reason: 'notEnoughDna' | 'notEnoughBits' }
  | { kind: 'egg'; dna: number; bits: number; egg: Egg }
  | { kind: 'energy'; dna: number; energy: number }

/**
 * Spends DNA of one line on an egg of that line, with bits too and its grade drawn from the seed,
 * or turns `quantity` DNA into as much energy (AQ-O1, AQ-O2, ECO11, ECO12).
 */
export function convertDna(input: {
  line: string
  dna: number
  bits: number
  reward: 'egg' | 'energy'
  quantity?: number
  seed: string
}): DnaConversion {
  if (input.reward === 'energy') {
    const quantity = input.quantity ?? 0
    if (quantity > input.dna) return { kind: 'refused', reason: 'notEnoughDna' }
    return { kind: 'energy', dna: input.dna - quantity, energy: quantity }
  }
  if (input.dna < DNA_PER_EGG) return { kind: 'refused', reason: 'notEnoughDna' }
  if (input.bits < BITS_PER_EGG) return { kind: 'refused', reason: 'notEnoughBits' }
  return {
    kind: 'egg',
    dna: input.dna - DNA_PER_EGG,
    bits: input.bits - BITS_PER_EGG,
    egg: { line: input.line, grade: drawGrade(createRandom(input.seed)), upgrade: 0 },
  }
}

/** Energy that recycled eggs give back, by grade and whatever their upgrade (INV3, INV4). */
export function recycleEnergy(eggs: readonly Pick<Egg, 'grade'>[]): number {
  return eggs.reduce((sum, egg) => sum + RECYCLE_ENERGY[egg.grade], 0)
}

/** The chance, from 0 to 1, that the next attempt on an egg at +`upgrade` breaks it unprotected. */
export function breakChance(upgrade: number): number {
  return (UPGRADE_STEPS[upgrade]?.destroyed ?? 0) / 1000
}

/** Energy one attempt to raise an egg from +`upgrade` costs (AQ-O4). */
export function upgradeCost(upgrade: number): number {
  const step = UPGRADE_STEPS[upgrade]
  if (!step) throw new Error(`No upgrade from +${upgrade}`)
  return step.energy
}

/**
 * What an upgrade attempt did, with the energy left. `protected` means a break was turned into a
 * lost level.
 */
export type UpgradeResult =
  | { outcome: 'success' | 'failure' | 'protected'; egg: Egg; energy: number }
  | { outcome: 'destroyed'; energy: number }
  | { outcome: 'refused'; reason: 'maxed' | 'notEnoughEnergy' }

/**
 * One attempt to raise an egg from +u to +u+1, which spends the energy of the destination whatever
 * happens; with `protect`, a break drops one level instead (floor +0).
 */
export function upgradeEgg(input: {
  egg: Egg
  energy: number
  protect: boolean
  seed: string
}): UpgradeResult {
  const { egg } = input
  const step = UPGRADE_STEPS[egg.upgrade]
  if (egg.upgrade >= MAX_UPGRADE || !step) return { outcome: 'refused', reason: 'maxed' }
  if (input.energy < step.energy) return { outcome: 'refused', reason: 'notEnoughEnergy' }
  const energy = input.energy - step.energy
  const roll = createRandom(input.seed).integer(1, 1000)
  if (roll <= step.success) {
    return { outcome: 'success', egg: { ...egg, upgrade: egg.upgrade + 1 }, energy }
  }
  if (roll <= step.success + step.failure) return { outcome: 'failure', egg, energy }
  if (!input.protect) return { outcome: 'destroyed', energy }
  return { outcome: 'protected', egg: { ...egg, upgrade: Math.max(0, egg.upgrade - 1) }, energy }
}
