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
  // Placeholder skill until debuffs exist; Blue Blaster replaces it in the effects step.
  skill: {
    executionMs: 1200,
    applicationMs: 800,
    effect: { kind: 'damage', target: 'firstEnemy', coefficient: 1 },
  },
}

/** A fighter at level 1 and size 100 unless told otherwise. */
export function fighter(
  sheet: Sheet,
  overrides: Partial<Omit<Combatant, 'sheet'>> = {},
): Combatant {
  return { sheet, level: 1, size: 100, ...overrides }
}
