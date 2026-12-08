import type { Combatant, Sheet } from '../src'

// Sheets from the game design, at the state it records (GDD 12.23 to 12.41).

/** Approved: Vaccine bruiser, Pepper Breath for 250% SKI (candidate coefficient). */
export const agumon: Sheet = {
  stage: 'rookie',
  affinity: 'vaccine',
  distribution: { vit: 0.325, atk: 0.325, ski: 0.175, def: 0.175 },
  basic: { intervalMs: 2000, energy: 100, coefficient: 1 },
  skill: {
    executionMs: 1500,
    applicationMs: 1000,
    effects: [{ kind: 'damage', target: 'firstEnemy', coefficient: 2.5 }],
  },
}

/** Approved: Data debuffer, Blue Blaster cuts DEF by 30% for a duration that scales with SKI. */
export const gabumon: Sheet = {
  stage: 'rookie',
  affinity: 'data',
  distribution: { vit: 0.3, atk: 0.225, ski: 0.325, def: 0.15 },
  basic: { intervalMs: 1500, energy: 150, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 800,
    effects: [
      {
        kind: 'debuff',
        target: 'firstEnemy',
        property: 'def',
        magnitude: {
          scales: 'duration',
          intensity: 0.3,
          durationMs: { reference: 4000, k0: 65 },
        },
      },
    ],
  },
}

/** Approved: Free generalist, Veemon Headbutt for 180% SKI (GDD 12.26). */
export const vmon: Sheet = {
  stage: 'rookie',
  affinity: 'free',
  distribution: { vit: 0.275, atk: 0.275, ski: 0.25, def: 0.2 },
  basic: { intervalMs: 1800, energy: 120, coefficient: 1 },
  skill: {
    executionMs: 1400,
    applicationMs: 900,
    effects: [{ kind: 'damage', target: 'firstEnemy', coefficient: 1.8 }],
  },
}

/** Approved: Free support, Sticky Net slows every enemy's basics by 30% at SKI 75 (GDD 12.41). */
export const wormmon: Sheet = {
  stage: 'rookie',
  affinity: 'free',
  distribution: { vit: 0.25, atk: 0.2, ski: 0.375, def: 0.175 },
  basic: { intervalMs: 1500, energy: 140, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 700,
    effects: [
      {
        kind: 'debuff',
        target: 'allEnemies',
        property: 'basicRate',
        magnitude: {
          scales: 'intensity',
          intensity: { reference: 0.3, k0: 75 },
          durationMs: 4000,
        },
      },
    ],
  },
}

/** Approved: Vaccine control, Terrier Tornado stuns for 1 s at SKI 55 (GDD 12.41). */
export const terriermon: Sheet = {
  stage: 'rookie',
  affinity: 'vaccine',
  distribution: { vit: 0.275, atk: 0.2, ski: 0.275, def: 0.25 },
  basic: { intervalMs: 1200, energy: 120, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 700,
    effects: [
      {
        kind: 'control',
        target: 'firstEnemy',
        durationMs: { reference: 1000, k0: 55 },
      },
    ],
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
  distribution: { vit: 0.75, atk: 0, ski: 0, def: 0.25 },
  basic: { ...agumon.basic, energy: 0 },
}

/** A fighter at level 1 and size 100 unless told otherwise, of a species no rule names. */
export function fighter(
  sheet: Sheet,
  overrides: Partial<Omit<Combatant, 'sheet'>> = {},
): Combatant {
  return { species: 'fixture', sheet, level: 1, size: 100, ...overrides }
}
