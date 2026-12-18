import type { Combatant, Sheet, Trait } from '../src'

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

/** Approved: Data debuffer, Blue Blaster cuts DEF by the candidate GC01 for 4.5 s (DEV-44). */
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
          scales: 'linear',
          intensity: { base: 0.18256, perSki: 0.00065028, cap: 0.6 },
          durationMs: 4500,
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

/** Approved: Free support, Sticky Net slows every enemy's basics by the candidate GC02 for 4 s. */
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
          scales: 'linear',
          intensity: { base: 0.18698, perSki: 0.00062988, cap: 0.6 },
          durationMs: 4000,
        },
      },
    ],
  },
}

/** Approved: Vaccine control, Terrier Tornado TT-A stuns for 1.2 s and heals 3 × 15% SKI (H14-A). */
export const terriermon: Sheet = {
  stage: 'rookie',
  affinity: 'vaccine',
  distribution: { vit: 0.275, atk: 0.2, ski: 0.275, def: 0.25 },
  basic: { intervalMs: 1200, energy: 120, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 700,
    effects: [
      { kind: 'control', target: 'firstEnemy', durationMs: 1200 },
      { kind: 'hot', target: 'lowestHpAlly', coefficient: 0.15, tickMs: 1000, ticks: 3 },
    ],
  },
}

/** Approved: Virus basics, Digital Hazard converts natural DEF into ATK by the candidate GC03. */
export const guilmon: Sheet = {
  stage: 'rookie',
  affinity: 'virus',
  distribution: { vit: 0.275, atk: 0.425, ski: 0.15, def: 0.15 },
  basic: { intervalMs: 2200, energy: 80, coefficient: 1 },
  skill: {
    executionMs: 1300,
    applicationMs: 900,
    effects: [
      {
        kind: 'conversion',
        fraction: { base: 0.29419, perSki: 0.00165759, cap: 0.85 },
        durationMs: 6000,
      },
    ],
  },
}

/** Approved: Vaccine healer, Hidden Power heals 90% SKI on the most wounded ally (D62). */
export const patamon: Sheet = {
  stage: 'rookie',
  affinity: 'vaccine',
  distribution: { vit: 0.25, atk: 0.175, ski: 0.4, def: 0.175 },
  basic: { intervalMs: 1400, energy: 160, coefficient: 1 },
  skill: {
    executionMs: 1300,
    applicationMs: 900,
    effects: [{ kind: 'heal', target: 'lowestHpAlly', coefficient: 0.9 }],
  },
}

/** Approved: Vaccine shield tank, Sacred Protection shields 105% SKI on the first ally (D62). */
export const salamon: Sheet = {
  stage: 'rookie',
  affinity: 'vaccine',
  distribution: { vit: 0.325, atk: 0.2, ski: 0.25, def: 0.225 },
  basic: { intervalMs: 1800, energy: 120, coefficient: 1 },
  skill: {
    executionMs: 1200,
    applicationMs: 700,
    effects: [{ kind: 'shield', target: 'firstAlly', coefficient: 1.05, durationMs: 5000 }],
  },
}

/**
 * The passives of the starter Rookies (GDD 5.1.2) and of their Champions (GDD 5.3.1), kept off
 * the sheets above.
 */
export const traits = {
  agumon: { kind: 'basicDamageWhileHealthy', share: 0.7, factor: 1.1 },
  gabumon: { kind: 'basicDebuff', chance: 0.4, property: 'def', intensity: 0.1, durationMs: 4000 },
  vmon: { kind: 'damageVsHealthy', share: 0.7, factor: 1.1 },
  wormmon: { kind: 'debuffedAttackerGuard', debuffs: ['basicRate'], factor: 0.92 },
  guilmon: { kind: 'basicDamageWhileWounded', share: 0.5, factor: 1.15 },
  terriermon: { kind: 'basicHeal', every: 3, share: 0.05 },
  patamon: { kind: 'energyWhileAllyWounded', share: 0.5, energy: 190 },
  salamon: { kind: 'shieldedGuard', factor: 0.9 },
  stingmon: { kind: 'debuffedAttackerGuard', debuffs: ['basicRate', 'atk'], factor: 0.92 },
  growlmon: { kind: 'basicDamageByMissingHp', share: 0.5, perMissing: 0.3 },
  gatomon: { kind: 'shieldedGuard', factor: 0.88 },
} as const satisfies Record<string, Trait>

/** A copy of a sheet in an evolutionary line, which PAS21 reads. */
export function inLine(sheet: Sheet, line: string): Sheet {
  return { ...sheet, line }
}

/** A copy of a sheet with its passive. */
export function withTrait(sheet: Sheet, trait: Trait): Sheet {
  return { ...sheet, trait }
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
