import type { Combatant, Sheet } from '../src'

// Sheets from the game design, at the state it records (GDD 12.23 to 12.26).

/** Approved: Vaccine bruiser, Pepper Breath for 250% SKI (candidate coefficient). */
export const agumon: Sheet = {
  stage: 'rookie',
  affinity: 'vaccine',
  distribution: { hp: 0.325, atk: 0.325, ski: 0.175, def: 0.175 },
  basic: { intervalMs: 2000, energy: 100, coefficient: 1 },
  skill: {
    executionMs: 1500,
    applicationMs: 1000,
    effect: { kind: 'damage', target: 'firstEnemy', coefficient: 2.5 },
  },
}

/** Approved: Data debuffer, Blue Blaster cuts DEF by 20% for a duration that scales with SKI. */
export const gabumon: Sheet = {
  stage: 'rookie',
  affinity: 'data',
  distribution: { hp: 0.3, atk: 0.225, ski: 0.325, def: 0.15 },
  basic: { intervalMs: 1500, energy: 150, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 800,
    effect: {
      kind: 'debuff',
      target: 'firstEnemy',
      property: 'def',
      magnitude: {
        scales: 'duration',
        intensity: 0.2,
        durationMs: { min: 2000, max: 6000, k: 65, p: 0.2 },
      },
    },
  },
}

/** Approved: Free generalist, Veemon Headbutt for 180% SKI (GDD 12.26). */
export const vmon: Sheet = {
  stage: 'rookie',
  affinity: 'free',
  distribution: { hp: 0.275, atk: 0.275, ski: 0.25, def: 0.2 },
  basic: { intervalMs: 1800, energy: 120, coefficient: 1 },
  skill: {
    executionMs: 1400,
    applicationMs: 900,
    effect: { kind: 'damage', target: 'firstEnemy', coefficient: 1.8 },
  },
}

/** Approved: Free support, Sticky Net slows every enemy's basics by 20% (GDD 12.26). */
export const wormmon: Sheet = {
  stage: 'rookie',
  affinity: 'free',
  distribution: { hp: 0.25, atk: 0.2, ski: 0.375, def: 0.175 },
  basic: { intervalMs: 1500, energy: 140, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 700,
    effect: {
      kind: 'debuff',
      target: 'allEnemies',
      property: 'basicRate',
      magnitude: {
        scales: 'duration',
        intensity: 0.2,
        durationMs: { min: 2000, max: 6000, k: 75, p: 0.2 },
      },
    },
  },
}

/** Candidate: Vaccine control, Terrier Tornado stuns for 1.5 s at SKI 55 (GDD 12.26). */
export const terriermon: Sheet = {
  stage: 'rookie',
  affinity: 'vaccine',
  distribution: { hp: 0.275, atk: 0.2, ski: 0.275, def: 0.25 },
  basic: { intervalMs: 1200, energy: 120, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 700,
    effect: {
      kind: 'control',
      target: 'firstEnemy',
      durationMs: { min: 500, max: 2500, k: 55, p: 0.2 },
    },
  },
}

/** A copy of a sheet whose basics deal no damage, so only energy and skills matter. */
export function quiet(sheet: Sheet): Sheet {
  return { ...sheet, basic: { ...sheet.basic, coefficient: 0 } }
}

/**
 * GDD's reference target: a level-1 Virus with 50 DEF and 150 HP that never hurts anyone and
 * never fills its own bar.
 */
export const virusTarget: Sheet = {
  ...agumon,
  affinity: 'virus',
  distribution: { hp: 0.75, atk: 0, ski: 0, def: 0.25 },
  basic: { ...agumon.basic, energy: 0 },
}

/** A fighter at level 1 and size 100 unless told otherwise. */
export function fighter(
  sheet: Sheet,
  overrides: Partial<Omit<Combatant, 'sheet'>> = {},
): Combatant {
  return { sheet, level: 1, size: 100, ...overrides }
}
