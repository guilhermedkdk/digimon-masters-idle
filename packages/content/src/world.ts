import type {
  Affinity,
  DesignState,
  Effect,
  HuntDef,
  MapDef,
  Milestone,
  Skill,
  SpeciesDef,
  Stage,
  StarterGroup,
  TamerDef,
  Trait,
  World,
} from '@dmi/game'

// The MVP world: the Ilha File, with the 64 forms of GDD 0.51 (20 Rookie, 22 Champion, 22
// Ultimate). Every sheet comes from the game design; the starter lines from 12.41 to 12.44, the
// three farm maps from 12.52 on.

interface Points {
  vit: number
  atk: number
  ski: number
  def: number
}

function species(input: {
  line: string
  stage: Stage
  affinity: Affinity
  // Stat points at level 1 and size 100, as the game design lists them: 200 × E × F in all.
  points: Points
  // F, the form factor: 1.5 for a Jogress (J1), 1 when omitted.
  form?: number
  // Energy in tenths of a point: the game design's 10 is 100 here.
  basic: { intervalMs: number; energy: number }
  skill: Skill
  trait?: Trait
  bond?: SpeciesDef['bond']
  teamLimit?: number
  state: DesignState
}): SpeciesDef {
  const { vit, atk, ski, def } = input.points
  const total = vit + atk + ski + def
  return {
    line: input.line,
    stage: input.stage,
    affinity: input.affinity,
    distribution: { vit: vit / total, atk: atk / total, ski: ski / total, def: def / total },
    ...(input.form === undefined ? {} : { form: input.form }),
    basic: { coefficient: 1, ...input.basic },
    skill: input.skill,
    ...(input.trait === undefined ? {} : { trait: input.trait }),
    ...(input.bond === undefined ? {} : { bond: input.bond }),
    ...(input.teamLimit === undefined ? {} : { teamLimit: input.teamLimit }),
    state: input.state,
  }
}

// H27: the Draconic Bond, between the two forms of a pair only.
const draconicBond = (partner: string) => ({ partner, basicDamageTaken: 0.85 })

// A fixed buff or debuff whose duration scales with SKI.
const byDuration = (intensity: number, reference: number, k0: number, minimum?: number) => ({
  scales: 'duration' as const,
  intensity,
  durationMs: { reference, k0, ...(minimum === undefined ? {} : { minimum }) },
})

// The fixed anticure of Needle Spray and Temptation while their Poison runs (M1C02, M1U02).
const halfFor5s = {
  scales: 'linear' as const,
  intensity: { base: 0.5, perSki: 0, cap: 0.5 },
  durationMs: 5000,
}

const skill = (executionMs: number, applicationMs: number, ...effects: [Effect, ...Effect[]]) => ({
  executionMs,
  applicationMs,
  effects,
})

const milestone = (level: number, reward: Partial<Omit<Milestone, 'level'>>): Milestone => ({
  level,
  bits: 0,
  potions: null,
  chips: 0,
  protections: 0,
  partnerEgg: null,
  ...reward,
})

const points = (vit: number, atk: number, ski: number, def: number): Points => ({
  vit,
  atk,
  ski,
  def,
})

const speciesList = {
  // Rookie, approved (GDD 12.41). The starters carry the Alpha passives and skills of GDD 5.1.2
  // and 5.1.3 (PAS3, GC01 to GC03).

  // Pepper Breath: 250% SKI on the first enemy. Fighting Spirit (AG-C, approved).
  agumon: species({
    line: 'agumon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(65, 65, 35, 35),
    basic: { intervalMs: 2000, energy: 100 },
    skill: skill(1500, 1000, { kind: 'damage', target: 'firstEnemy', coefficient: 2.5 }),
    trait: { kind: 'basicDamageWhileHealthy', share: 0.7, factor: 1.1 },
    state: 'approved',
  }),
  // Blue Blaster (GC01): DEF↓ on the first enemy for 4.5 s. Piercing Instinct (GA-C3, approved).
  gabumon: species({
    line: 'gabumon',
    stage: 'rookie',
    affinity: 'data',
    points: points(60, 45, 65, 30),
    basic: { intervalMs: 1500, energy: 150 },
    skill: skill(1200, 800, {
      kind: 'debuff',
      target: 'firstEnemy',
      property: 'def',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.18256, perSki: 0.00065028, cap: 0.6 },
        durationMs: 4500,
      },
    }),
    trait: { kind: 'basicDebuff', chance: 0.4, property: 'def', intensity: 0.1, durationMs: 4000 },
    state: 'approved',
  }),
  // Veemon Headbutt: 180% SKI on the first enemy. First Impact (VE-E, approved).
  veemon: species({
    line: 'veemon',
    stage: 'rookie',
    affinity: 'free',
    points: points(55, 55, 50, 40),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1400, 900, { kind: 'damage', target: 'firstEnemy', coefficient: 1.8 }),
    trait: { kind: 'damageVsHealthy', share: 0.7, factor: 1.1 },
    state: 'approved',
  }),
  // Sticky Net (GC02): every enemy's basics slower for 4 s. Entangling Threads (WO-B, approved).
  wormmon: species({
    line: 'wormmon',
    stage: 'rookie',
    affinity: 'free',
    points: points(50, 40, 75, 35),
    basic: { intervalMs: 1500, energy: 140 },
    skill: skill(1200, 700, {
      kind: 'debuff',
      target: 'allEnemies',
      property: 'basicRate',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.18698, perSki: 0.00062988, cap: 0.6 },
        durationMs: 4000,
      },
    }),
    trait: { kind: 'debuffedAttackerGuard', debuffs: ['basicRate'], factor: 0.92 },
    state: 'approved',
  }),
  // Digital Hazard (GC03, PAS22): its own DEF↓ and an equal ATK↑ for 6 s. Bloodlust (GU-A,
  // approved).
  guilmon: species({
    line: 'guilmon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(55, 85, 30, 30),
    basic: { intervalMs: 2200, energy: 80 },
    skill: skill(1300, 900, {
      kind: 'conversion',
      fraction: { base: 0.29419, perSki: 0.00165759, cap: 0.85 },
      durationMs: 6000,
    }),
    trait: { kind: 'basicDamageWhileWounded', share: 0.5, factor: 1.15 },
    state: 'approved',
  }),
  // Terrier Tornado (TT-A, H14-A): stuns the first enemy for 1.2 s and heals the most wounded
  // ally 3 × 15% SKI over 3 s. Gentle Breeze (TE-B, approved).
  terriermon: species({
    line: 'terriermon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(55, 40, 55, 50),
    basic: { intervalMs: 1200, energy: 120 },
    skill: skill(
      1200,
      700,
      { kind: 'control', target: 'firstEnemy', durationMs: 1200 },
      { kind: 'hot', target: 'lowestHpAlly', coefficient: 0.15, tickMs: 1000, ticks: 3 },
    ),
    trait: { kind: 'basicHeal', every: 3, share: 0.05 },
    state: 'approved',
  }),
  // Hidden Power (GDD 12.28, D62): heals 90% SKI on the ally with the lowest share of HP. Call
  // of Hope (PA-B, approved): 19 energy instead of 16.
  patamon: species({
    line: 'patamon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(50, 35, 80, 35),
    basic: { intervalMs: 1400, energy: 160 },
    skill: skill(1300, 900, { kind: 'heal', target: 'lowestHpAlly', coefficient: 0.9 }),
    trait: { kind: 'energyWhileAllyWounded', share: 0.5, energy: 190 },
    state: 'approved',
  }),
  // Sacred Protection (GDD 12.28, D62): a shield of 105% SKI on the first ally for 5 s. Sacred
  // Barrier (SA-C, approved).
  salamon: species({
    line: 'salamon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(65, 40, 50, 45),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1200, 700, {
      kind: 'shield',
      target: 'firstAlly',
      coefficient: 1.05,
      durationMs: 5000,
    }),
    trait: { kind: 'shieldedGuard', factor: 0.9 },
    state: 'approved',
  }),

  // Champion, approved (GDD 12.41 to 12.43): 300 points. The starters' Champions carry the
  // Alpha skills and passives of GDD 5.3.1 (CH01 to CH08).

  // Mega Flame: 180% SKI on every enemy. Fighting Spirit (GR-A).
  greymon: species({
    line: 'agumon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(100, 95, 55, 50),
    basic: { intervalMs: 2100, energy: 100 },
    skill: skill(1700, 1100, { kind: 'damage', target: 'allEnemies', coefficient: 1.8 }),
    trait: { kind: 'basicDamageWhileHealthy', share: 0.7, factor: 1.15 },
    state: 'approved',
  }),
  // Fox Fire: DEF↓ on every enemy for 5 s. Piercing Fangs (GAR-A).
  garurumon: species({
    line: 'gabumon',
    stage: 'champion',
    affinity: 'data',
    points: points(85, 70, 100, 45),
    basic: { intervalMs: 1400, energy: 150 },
    skill: skill(1300, 800, {
      kind: 'debuff',
      target: 'allEnemies',
      property: 'def',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.21, perSki: 0.00045, cap: 0.6 },
        durationMs: 5000,
      },
    }),
    trait: { kind: 'basicDebuff', chance: 0.4, property: 'def', intensity: 0.12, durationMs: 4000 },
    state: 'approved',
  }),
  // Vee Laser: 220% SKI on the first enemy. First Impact (EX-A).
  exveemon: species({
    line: 'veemon',
    stage: 'champion',
    affinity: 'free',
    points: points(85, 85, 75, 55),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1500, 1000, { kind: 'damage', target: 'firstEnemy', coefficient: 2.2 }),
    trait: { kind: 'damageVsHealthy', share: 0.7, factor: 1.15 },
    state: 'approved',
  }),
  // Spiking Strike: ATK↓ on the first enemy for 5 s. Entangling Threads (ST-A), for Slow or ATK↓.
  stingmon: species({
    line: 'wormmon',
    stage: 'champion',
    affinity: 'free',
    points: points(75, 65, 110, 50),
    basic: { intervalMs: 1400, energy: 140 },
    skill: skill(1200, 700, {
      kind: 'debuff',
      target: 'firstEnemy',
      property: 'atk',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.18, perSki: 0.0004, cap: 0.6 },
        durationMs: 5000,
      },
    }),
    trait: { kind: 'debuffedAttackerGuard', debuffs: ['basicRate', 'atk'], factor: 0.92 },
    state: 'approved',
  }),
  // Crimson Roar: its own ATK↑ for 6 s, with no DEF conversion. Unleashed Fury (GRO-B).
  growlmon: species({
    line: 'guilmon',
    stage: 'champion',
    affinity: 'virus',
    points: points(95, 105, 45, 55),
    basic: { intervalMs: 2300, energy: 80 },
    skill: skill(1400, 900, {
      kind: 'buff',
      target: 'self',
      property: 'atk',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.15, perSki: 0.00065, cap: 0.4 },
        durationMs: 6000,
      },
    }),
    trait: { kind: 'basicDamageByMissingHp', share: 0.5, perMissing: 0.3 },
    state: 'approved',
  }),
  // Dumdum Uppercut: stuns the first enemy for 1.5 s and heals the most wounded ally 3 × 15% SKI
  // over 3 s, as TT-A. Gentle Breeze (GARG-A).
  gargomon: species({
    line: 'terriermon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(80, 60, 85, 75),
    basic: { intervalMs: 1200, energy: 120 },
    skill: skill(
      1300,
      700,
      { kind: 'control', target: 'firstEnemy', durationMs: 1500 },
      { kind: 'hot', target: 'lowestHpAlly', coefficient: 0.15, tickMs: 1000, ticks: 3 },
    ),
    trait: { kind: 'basicHeal', every: 3, share: 0.06 },
    state: 'approved',
  }),
  // Heaven's Knuckle (D47, D62): 100% SKI on the first enemy, then 52.5% SKI of healing on every
  // ally. Call of Hope (AN-A): 20 energy instead of 16.
  angemon: species({
    line: 'patamon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(75, 65, 110, 50),
    basic: { intervalMs: 1400, energy: 160 },
    skill: skill(
      1500,
      1000,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1 },
      { kind: 'heal', target: 'allAllies', coefficient: 0.525 },
    ),
    trait: { kind: 'energyWhileAllyWounded', share: 0.5, energy: 200 },
    state: 'approved',
  }),
  // Lightning Paw (D47, D62): 120% SKI on the first enemy, then a shield of 52.5% SKI on every
  // ally. Sacred Barrier (GAT-A).
  gatomon: species({
    line: 'salamon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(95, 70, 65, 70),
    basic: { intervalMs: 1600, energy: 120 },
    skill: skill(
      1300,
      800,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.2 },
      { kind: 'shield', target: 'allAllies', coefficient: 0.525, durationMs: 5000 },
    ),
    trait: { kind: 'shieldedGuard', factor: 0.88 },
    state: 'approved',
  }),

  // Ultimate, approved (GDD 12.44): 450 points, 675 for the Jogress. The Alpha skills and passives
  // of GDD 5.5.2 (UT01 to UT07).

  // Giga Destroyer: 200% SKI on every enemy, then 100% more on the field priority. Iron Courage
  // (MG-B): +10% own basics and −10% basics taken from 70% of its HP up (UT01).
  metalgreymon: species({
    line: 'agumon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(150, 140, 80, 80),
    basic: { intervalMs: 2000, energy: 100 },
    skill: skill(
      1800,
      1200,
      { kind: 'damage', target: 'allEnemies', coefficient: 2 },
      { kind: 'damage', target: 'priorityEnemy', coefficient: 1 },
    ),
    trait: { kind: 'basicDamageWhileHealthy', share: 0.7, factor: 1.1, basicTaken: 0.9 },
    state: 'approved',
  }),
  // Kaiser Nail: DEF↓ on every enemy and 10 points more on the field priority, for 5.5 s; the
  // stronger one wins on the priority, a single DEF↓. Piercing Claws (WG-A, UT02).
  weregarurumon: species({
    line: 'gabumon',
    stage: 'ultimate',
    affinity: 'data',
    points: points(130, 105, 140, 75),
    basic: { intervalMs: 1500, energy: 150 },
    skill: skill(
      1500,
      900,
      {
        kind: 'debuff',
        target: 'allEnemies',
        property: 'def',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.19, perSki: 0.00032, cap: 0.6 },
          durationMs: 5500,
        },
      },
      {
        kind: 'debuff',
        target: 'priorityEnemy',
        property: 'def',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.29, perSki: 0.00032, cap: 0.6 },
          durationMs: 5500,
        },
      },
    ),
    trait: { kind: 'basicDebuff', chance: 0.4, property: 'def', intensity: 0.15, durationMs: 4000 },
    state: 'approved',
  }),
  // Sting Strike: 180% SKI on the lowest EHP, repeating 20% weaker on each kill. The only
  // Jogress, from ExVeemon and Stingmon (D49, J1). Relentless Momentum (PD-B, UT03).
  paildramon: species({
    line: 'veemon',
    stage: 'ultimate',
    affinity: 'free',
    points: points(175, 190, 190, 120),
    form: 1.5,
    basic: { intervalMs: 1800, energy: 250 },
    skill: skill(1600, 1000, {
      kind: 'damage',
      target: 'lowestEhp',
      coefficient: 1.8,
      chain: 0.8,
    }),
    trait: { kind: 'hasteOnKill', intensity: 0.1, durationMs: 4000 },
    state: 'approved',
  }),
  // Assault Balancer: its own ATK↑ and DEF↑ for 6 s. Last Stand (WGR-B, UT04).
  wargrowlmon: species({
    line: 'guilmon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(145, 155, 65, 85),
    basic: { intervalMs: 2400, energy: 80 },
    skill: skill(
      1600,
      1000,
      {
        kind: 'buff',
        target: 'self',
        property: 'atk',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.18, perSki: 0.0005, cap: 0.5 },
          durationMs: 6000,
        },
      },
      {
        kind: 'buff',
        target: 'self',
        property: 'def',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.05, perSki: 0.00012, cap: 0.15 },
          durationMs: 6000,
        },
      },
    ),
    trait: {
      kind: 'basicDamageWhileWounded',
      share: 0.5,
      factor: 1.2,
      directTaken: { share: 0.25, factor: 0.9 },
    },
    state: 'approved',
  }),
  // Golden Triangle: stuns the enemy casting, else the first, for 1.7 s and heals the most
  // wounded ally 3 × 15% SKI over 3 s, with no damage. Emergency Breeze (RAP-B, UT05).
  rapidmon: species({
    line: 'terriermon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(120, 90, 130, 110),
    basic: { intervalMs: 1200, energy: 120 },
    skill: skill(
      1500,
      900,
      { kind: 'control', target: 'castingEnemy', durationMs: 1700 },
      { kind: 'hot', target: 'lowestHpAlly', coefficient: 0.15, tickMs: 1000, ticks: 3 },
    ),
    trait: { kind: 'basicHeal', every: 3, share: 0.06, low: { share: 0.3, heal: 0.1 } },
    state: 'approved',
  }),
  // Heaven's Gate: 120% SKI on the first enemy, then 40% SKI of healing on every ally. Call of
  // Hope (MA-A, UT06): 21 energy instead of 16.
  magnaangemon: species({
    line: 'patamon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(140, 95, 125, 90),
    basic: { intervalMs: 1400, energy: 160 },
    skill: skill(
      1700,
      1100,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.2 },
      { kind: 'heal', target: 'allAllies', coefficient: 0.4 },
    ),
    trait: { kind: 'energyWhileAllyWounded', share: 0.5, energy: 210 },
    state: 'approved',
  }),
  // Heaven's Charm: 140% SKI on the first enemy, then a shield of 40% SKI on every ally for 5 s.
  // Sacred Barrier (AW-A, UT07).
  angewomon: species({
    line: 'salamon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(125, 105, 140, 80),
    basic: { intervalMs: 1600, energy: 120 },
    skill: skill(
      1500,
      1000,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.4 },
      { kind: 'shield', target: 'allAllies', coefficient: 0.4, durationMs: 5000 },
    ),
    trait: { kind: 'shieldedGuard', factor: 0.85 },
    state: 'approved',
  }),

  // Map 1 of GDD 0.46 and its Champions of 0.47, on the Alpha skills and passives of GDD 5.2.1
  // and 5.4.1 (M1R01 to M1R05, M1C01 to M1C05).

  // Super Shocker: 180% SKI on the first enemy. Static Interference (TEN-A, M1R01).
  tentomon: species({
    line: 'tentomon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(75, 35, 35, 55),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1300, 800, { kind: 'damage', target: 'firstEnemy', coefficient: 1.8 }),
    trait: {
      kind: 'basicDebuff',
      chance: 0.3,
      property: 'energyGain',
      intensity: 0.15,
      durationMs: 3000,
    },
    state: 'approved',
  }),
  // Poison Ivy (GC05): a Poison on the first enemy for 5 s. Parasitic Vines (PAL-A, M1R02).
  palmon: species({
    line: 'palmon',
    stage: 'rookie',
    affinity: 'data',
    points: points(55, 45, 65, 35),
    basic: { intervalMs: 1400, energy: 160 },
    skill: skill(1200, 800, {
      kind: 'dot',
      target: 'firstEnemy',
      intensity: { base: 0.03302340620941, perSki: 0.00009563006417, cap: 0.1 },
      tickMs: 1000,
      durationMs: 5000,
      poison: true,
    }),
    trait: { kind: 'poisonFeed', share: 0.02 },
    state: 'approved',
  }),
  // Electric Shock: 170% SKI on the first enemy. Electric Rhythm (BET-B, M1R03).
  betamon: species({
    line: 'betamon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(50, 60, 50, 40),
    basic: { intervalMs: 1400, energy: 100 },
    skill: skill(1400, 900, { kind: 'damage', target: 'firstEnemy', coefficient: 1.7 }),
    trait: { kind: 'rhythm', every: 3, factor: 1.3 },
    state: 'approved',
  }),
  // Night of Fire, revised: a DoT on the first enemy for 6 s. Cruel Intent (IMP-B, M1R04).
  impmon: species({
    line: 'impmon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(50, 55, 70, 25),
    basic: { intervalMs: 1500, energy: 150 },
    skill: skill(1200, 800, {
      kind: 'dot',
      target: 'firstEnemy',
      intensity: { base: 0.07302340620941, perSki: 0.0000887993453, cap: 0.13 },
      tickMs: 1000,
      durationMs: 6000,
    }),
    trait: { kind: 'basicDamageVsWounded', share: 0.5, factor: 1.2 },
    state: 'approved',
  }),
  // Goblin Strike: ATK↓ on the first enemy for 5 s. Grudge (GOB-B, M1R05).
  goblimon: species({
    line: 'goblimon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(70, 65, 30, 35),
    basic: { intervalMs: 2000, energy: 100 },
    skill: skill(1300, 800, {
      kind: 'debuff',
      target: 'firstEnemy',
      property: 'atk',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.30814043725646, perSki: 0.00124319083427, cap: 0.7 },
        durationMs: 5000,
      },
    }),
    trait: { kind: 'grudge', every: 3, factor: 1.3 },
    state: 'approved',
  }),
  // Electro Shocker: 160% SKI, then a survivor adds less energy for 5 s (GC06, H16). Static
  // Interference (KAB-A, M1C01).
  kabuterimon: species({
    line: 'tentomon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(110, 60, 50, 80),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(
      1500,
      1000,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.6 },
      {
        kind: 'debuff',
        target: 'firstEnemy',
        property: 'energyGain',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.313986, perSki: 0.00056767, cap: 0.6 },
          durationMs: 5000,
        },
      },
    ),
    trait: {
      kind: 'basicDebuff',
      chance: 0.4,
      property: 'energyGain',
      intensity: 0.15,
      durationMs: 3000,
    },
    state: 'approved',
  }),
  // Needle Spray: a Poison for 5 s and half the healing received while it lasts (H17).
  // Parasitic Vines (TOG-A, M1C02).
  togemon: species({
    line: 'palmon',
    stage: 'champion',
    affinity: 'data',
    points: points(80, 65, 105, 50),
    basic: { intervalMs: 1600, energy: 150 },
    skill: skill(
      1400,
      900,
      {
        kind: 'dot',
        target: 'firstEnemy',
        intensity: { base: 0.06619585830148, perSki: 0.00008109638214, cap: 0.14 },
        tickMs: 1000,
        durationMs: 5000,
        poison: true,
      },
      { kind: 'debuff', target: 'firstEnemy', property: 'healReceived', magnitude: halfFor5s },
    ),
    trait: { kind: 'poisonFeed', share: 0.03 },
    state: 'approved',
  }),
  // Ice Arrow: 200% SKI on the first enemy. Glacial Focus (SEA-B, M1C03).
  seadramon: species({
    line: 'betamon',
    stage: 'champion',
    affinity: 'data',
    points: points(80, 75, 95, 50),
    basic: { intervalMs: 1600, energy: 200 },
    skill: skill(1500, 1000, { kind: 'damage', target: 'firstEnemy', coefficient: 2 }),
    trait: { kind: 'focusEnergy', energy: 230 },
    state: 'approved',
  }),
  // Death Claw: a DoT on every enemy for 6 s, no Poison. Cruel Intent (DEV-A, M1C04).
  devimon: species({
    line: 'impmon',
    stage: 'champion',
    affinity: 'virus',
    points: points(75, 80, 110, 35),
    basic: { intervalMs: 1600, energy: 150 },
    skill: skill(1500, 1000, {
      kind: 'dot',
      target: 'allEnemies',
      intensity: { base: 0.06849654858456, perSki: 0.00006450848579, cap: 0.13 },
      tickMs: 1000,
      durationMs: 6000,
    }),
    trait: { kind: 'basicDamageVsWounded', share: 0.5, factor: 1.25 },
    state: 'approved',
  }),
  // Pummel Whack: 140% SKI, then ATK↓ on a survivor for 5 s. Grudge (OGR-A, M1C05).
  ogremon: species({
    line: 'goblimon',
    stage: 'champion',
    affinity: 'virus',
    points: points(105, 100, 50, 45),
    basic: { intervalMs: 2100, energy: 100 },
    skill: skill(
      1500,
      900,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.4 },
      {
        kind: 'debuff',
        target: 'firstEnemy',
        property: 'atk',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.23098, perSki: 0.0008515, cap: 0.6 },
          durationMs: 5000,
        },
      },
    ),
    trait: { kind: 'grudge', every: 3, factor: 1.4 },
    state: 'approved',
  }),

  // Ultimate of Map 1, on the Alpha skills and passives of GDD 5.6.1 (M1U01 to M1U05).

  // Horn Buster: 160% SKI on the first enemy and 20 energy off the enemy bar; a survivor adds
  // less energy for 5 s. Electrostatic Armor (MKA-B, M1U01).
  megakabuterimon: species({
    line: 'tentomon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(155, 85, 75, 135),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(
      1600,
      1000,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.6 },
      { kind: 'energyDrain', amount: 200 },
      {
        kind: 'debuff',
        target: 'firstEnemy',
        property: 'energyGain',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.3495646, perSki: 0.00051950384, cap: 0.7 },
          durationMs: 5000,
        },
      },
    ),
    trait: { kind: 'suppressedAttackerGuard', factor: 0.9 },
    state: 'approved',
  }),
  // Temptation: a Poison for 5 s, 1.5× against shields, and half the healing received, half of
  // what it prevents going to Lillymon's most wounded ally (D64). Parasitic Vines (LIL-A, M1U02).
  lillymon: species({
    line: 'palmon',
    stage: 'ultimate',
    affinity: 'data',
    points: points(120, 80, 170, 80),
    basic: { intervalMs: 1500, energy: 160 },
    skill: skill(
      1500,
      900,
      {
        kind: 'dot',
        target: 'firstEnemy',
        intensity: { base: 0.06989115, perSki: 0.00005729822, cap: 0.16 },
        tickMs: 1000,
        durationMs: 5000,
        shieldBonus: 1.5,
        poison: true,
      },
      {
        kind: 'debuff',
        target: 'firstEnemy',
        property: 'healReceived',
        magnitude: halfFor5s,
        appropriation: 0.5,
      },
    ),
    trait: { kind: 'poisonFeed', share: 0.04 },
    state: 'approved',
  }),
  // Thunder Javelin: 300% SKI on the first enemy, ignoring 10% of its DEF. Thunder Focus
  // (MSEA-A, M1U03).
  megaseadramon: species({
    line: 'betamon',
    stage: 'ultimate',
    affinity: 'data',
    points: points(125, 90, 180, 55),
    basic: { intervalMs: 1900, energy: 220 },
    skill: skill(1800, 1200, {
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 3,
      penetration: 0.1,
    }),
    trait: { kind: 'focusedSkill', basics: 2, factor: 1.15 },
    state: 'approved',
  }),
  // Death Cloud: a DoT on every enemy for 6 s, and a mark on the last one that draws
  // Mephistomon's basics. Cruel Intent (MEP-A, M1U04).
  mephistomon: species({
    line: 'impmon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(125, 90, 180, 55),
    basic: { intervalMs: 1600, energy: 180 },
    skill: skill(
      1500,
      1000,
      {
        kind: 'dot',
        target: 'allEnemies',
        intensity: { base: 0.07991292, perSki: 0.00004329199, cap: 0.15 },
        tickMs: 1000,
        durationMs: 6000,
      },
      { kind: 'mark', target: 'lastEnemy' },
    ),
    trait: { kind: 'basicDamageVsWounded', share: 0.5, factor: 1.3 },
    state: 'approved',
  }),
  // Love Serenade: ATK↓ on every enemy for 5 s, and their basics on Etemon for 3 s.
  // Retribution (ETE-A, M1U05).
  etemon: species({
    line: 'goblimon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(180, 110, 55, 105),
    basic: { intervalMs: 2000, energy: 120 },
    skill: skill(
      1500,
      900,
      {
        kind: 'debuff',
        target: 'allEnemies',
        property: 'atk',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.09934691, perSki: 0.00106262148, cap: 0.6 },
          durationMs: 5000,
        },
      },
      { kind: 'taunt', target: 'allEnemies', durationMs: 3000 },
    ),
    trait: { kind: 'counter', every: 3, share: 0.4, cooldownMs: 3000 },
    state: 'approved',
  }),

  // Map 2, the mountain (GDD 12.56 for D68 to D76, 0.48 and 0.49 for D77 to D82).

  // Stone Guard (D68): its own DEF +30% for 5 s.
  gotsumon: species({
    line: 'gotsumon',
    stage: 'rookie',
    affinity: 'data',
    points: points(80, 30, 25, 65),
    basic: { intervalMs: 2000, energy: 120 },
    skill: skill(1200, 700, {
      kind: 'buff',
      target: 'self',
      property: 'def',
      magnitude: byDuration(0.3, 5000, 25),
    }),
    state: 'approved',
  }),
  // Feather Slash (D69): two hits of 85% SKI on the first enemy.
  hawkmon: species({
    line: 'hawkmon',
    stage: 'rookie',
    affinity: 'free',
    points: points(45, 65, 55, 35),
    basic: { intervalMs: 1400, energy: 120 },
    skill: skill(1300, 800, { kind: 'damage', target: 'firstEnemy', coefficient: 0.85, hits: 2 }),
    state: 'approved',
  }),
  // Crack Bite (D70): 120% SKI on the first enemy, and a Fragmentation of 10% on a survivor.
  monodramon: species({
    line: 'monodramon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(55, 70, 40, 35),
    basic: { intervalMs: 1800, energy: 100 },
    skill: skill(1400, 900, {
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 1.2,
      fragmentation: { intensity: { reference: 0.1, k0: 40 } },
    }),
    state: 'approved',
  }),
  // Baby Breath (D71): 180% SKI on the first enemy, 1.3 times that beside another Dracomon; the
  // only form a team may field twice (H24).
  dracomon: species({
    line: 'dracomon',
    stage: 'rookie',
    affinity: 'data',
    points: points(55, 55, 50, 40),
    basic: { intervalMs: 1700, energy: 120 },
    skill: skill(1400, 900, {
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 1.8,
      withAlly: { species: 'dracomon', factor: 1.3 },
    }),
    teamLimit: 2,
    state: 'approved',
  }),
  // Rock Guard (D72): its own DEF +30% for 5 s, 10 points more with each use, up to 70% (H21).
  golemon: species({
    line: 'gotsumon',
    stage: 'champion',
    affinity: 'data',
    points: points(115, 45, 35, 105),
    basic: { intervalMs: 2000, energy: 120 },
    skill: skill(1400, 900, {
      kind: 'buff',
      target: 'self',
      property: 'def',
      magnitude: { ...byDuration(0.3, 5000, 35), perApplication: { step: 0.1, cap: 0.7 } },
    }),
    state: 'approved',
  }),
  // Blast Rings (D73): four hits of 50% SKI, each on an enemy drawn at random.
  aquilamon: species({
    line: 'hawkmon',
    stage: 'champion',
    affinity: 'free',
    points: points(65, 95, 90, 50),
    basic: { intervalMs: 1500, energy: 120 },
    skill: skill(1500, 1000, {
      kind: 'damage',
      target: 'randomEnemy',
      coefficient: 0.5,
      hits: 4,
    }),
    state: 'approved',
  }),
  // Strike Fang (D74): 160% SKI on the first enemy, and a Fragmentation of 20% on a survivor.
  strikedramon: species({
    line: 'monodramon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(85, 105, 55, 55),
    basic: { intervalMs: 1800, energy: 100 },
    skill: skill(1500, 900, {
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 1.6,
      fragmentation: { intensity: { reference: 0.2, k0: 55 } },
    }),
    state: 'approved',
  }),
  // Blue Flare Breath (D75): 180% SKI on the first enemy, and its own basics 25% faster for 5 s.
  coredramonblue: species({
    line: 'dracomon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(75, 70, 105, 50),
    basic: { intervalMs: 1300, energy: 140 },
    skill: skill(
      1400,
      900,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.8 },
      {
        kind: 'buff',
        target: 'self',
        property: 'basicRate',
        magnitude: byDuration(0.25, 5000, 105),
      },
    ),
    bond: draconicBond('coredramongreen'),
    state: 'approved',
  }),
  // Green Flare Breath (D76): 160% SKI on the first enemy, plus up to 160% more as its own HP runs
  // out (H26).
  coredramongreen: species({
    line: 'dracomon',
    stage: 'champion',
    affinity: 'virus',
    points: points(100, 105, 55, 40),
    basic: { intervalMs: 2000, energy: 110 },
    skill: skill(1500, 1000, {
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 1.6,
      missingHpBonus: 1.6,
    }),
    bond: draconicBond('coredramonblue'),
    state: 'approved',
  }),
  // Crystal Guard (D77): its own DEF +40% and the other allies' +20% for 6 s, growing by 10 and 5
  // points with each use, up to 80% and 40% (H21).
  gogmamon: species({
    line: 'gotsumon',
    stage: 'ultimate',
    affinity: 'data',
    points: points(165, 65, 50, 170),
    basic: { intervalMs: 2000, energy: 120 },
    skill: skill(
      1600,
      1000,
      {
        kind: 'buff',
        target: 'self',
        property: 'def',
        magnitude: { ...byDuration(0.4, 6000, 50), perApplication: { step: 0.1, cap: 0.8 } },
      },
      {
        kind: 'buff',
        target: 'otherAllies',
        property: 'def',
        // "Half the intensity": the step halves along with the start and the cap.
        magnitude: { ...byDuration(0.2, 6000, 50), perApplication: { step: 0.05, cap: 0.4 } },
      },
    ),
    state: 'approved',
  }),
  // Wing Blade (D78): six hits of 40% SKI on enemies drawn at random, 10% stronger on each repeat
  // on the same enemy (H30).
  garudamon: species({
    line: 'hawkmon',
    stage: 'ultimate',
    affinity: 'free',
    points: points(100, 135, 145, 70),
    basic: { intervalMs: 1500, energy: 120 },
    skill: skill(1700, 1100, {
      kind: 'damage',
      target: 'randomEnemy',
      coefficient: 0.4,
      hits: 6,
      growth: 0.1,
    }),
    state: 'approved',
  }),
  // Erase Claw (D79): 200% SKI on the first enemy, and a cumulative Fragmentation of 20% on a
  // survivor, up to 75% (H28).
  cyberdramon: species({
    line: 'monodramon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(125, 150, 85, 90),
    basic: { intervalMs: 1800, energy: 100 },
    skill: skill(1700, 1100, {
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 2,
      fragmentation: { intensity: { reference: 0.2, k0: 85 }, cumulativeCap: 0.75 },
    }),
    state: 'approved',
  }),
  // Blaze Sonic Breath (D80): 200% SKI on the first enemy, and its own basics 35% faster for 6 s.
  wingdramon: species({
    line: 'dracomon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(110, 100, 165, 75),
    basic: { intervalMs: 1300, energy: 140 },
    skill: skill(
      1600,
      1000,
      { kind: 'damage', target: 'firstEnemy', coefficient: 2 },
      {
        kind: 'buff',
        target: 'self',
        property: 'basicRate',
        magnitude: byDuration(0.35, 6000, 165),
      },
    ),
    bond: draconicBond('groundramon'),
    state: 'approved',
  }),
  // Blaze Terra Breath (D81): 200% SKI on the first enemy, plus up to 180% more as its own HP runs out.
  groundramon: species({
    line: 'dracomon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(145, 145, 80, 80),
    basic: { intervalMs: 2000, energy: 110 },
    skill: skill(1700, 1100, {
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 2,
      missingHpBonus: 1.8,
    }),
    bond: draconicBond('wingdramon'),
    state: 'approved',
  }),
  // Dual Sonic Arrow (D82): six impacts drawn among every living fighter; an enemy takes 55% SKI and
  // an ally a shield of 25% SKI for 5 s, growing with each repeat (H29 to H31). The Jogress of
  // Aquilamon and Gatomon, on the line of its first parent as Paildramon (E7).
  silphymon: species({
    line: 'hawkmon',
    stage: 'ultimate',
    affinity: 'free',
    points: points(100, 175, 330, 70),
    form: 1.5,
    basic: { intervalMs: 1800, energy: 220 },
    skill: skill(1500, 900, {
      kind: 'barrage',
      hits: 6,
      damage: { coefficient: 0.55, growth: 0.1 },
      shield: { coefficient: 0.25, growth: 0.06, durationMs: 5000 },
    }),
    state: 'approved',
  }),

  // Map 3, the glacier (GDD 0.50 for D83 to D85, 0.51 for the Champions and D90 to D93.1).

  // Marching Fishes (D83): its own direct resistance +40% for 5 s (H32).
  gomamon: species({
    line: 'gomamon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(70, 60, 30, 40),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1200, 700, {
      kind: 'buff',
      target: 'self',
      property: 'directResistance',
      magnitude: byDuration(0.4, 5000, 30),
    }),
    state: 'approved',
  }),
  // Double Backhand (D84): a Bleed of 95% SKI on the first enemy for 8 s (H33).
  gaomon: species({
    line: 'gaomon',
    stage: 'rookie',
    affinity: 'data',
    points: points(50, 65, 50, 35),
    basic: { intervalMs: 1300, energy: 120 },
    skill: skill(1300, 800, {
      kind: 'bleed',
      target: 'firstEnemy',
      coefficient: 0.95,
      durationMs: 8000,
    }),
    state: 'approved',
  }),
  // Dark Purge (D85): lifts DEF debuffs from the ally with the fewest HP points that has one;
  // with none, that ally's DEF +30% for 5 s (H34).
  gabumonblack: species({
    line: 'gabumonblack',
    stage: 'rookie',
    affinity: 'virus',
    points: points(55, 60, 40, 45),
    basic: { intervalMs: 1500, energy: 100 },
    skill: skill(1200, 700, {
      kind: 'cleanse',
      property: 'def',
      count: 1,
      otherwise: {
        kind: 'buff',
        target: 'lowestAbsoluteHpAlly',
        property: 'def',
        magnitude: byDuration(0.3, 5000, 40),
      },
    }),
    state: 'approved',
  }),
  // Harpoon Torpedo (IK1): 160% SKI on the first enemy, and its own direct resistance +40% for 5 s.
  ikkakumon: species({
    line: 'gomamon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(105, 85, 50, 60),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(
      1500,
      900,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.6 },
      {
        kind: 'buff',
        target: 'self',
        property: 'directResistance',
        magnitude: byDuration(0.4, 5000, 50),
      },
    ),
    state: 'approved',
  }),
  // Dash Double Claw (GG1): 120% SKI on the first enemy, and a Bleed of 95% SKI on a survivor for 8 s.
  gaogamon: species({
    line: 'gaomon',
    stage: 'champion',
    affinity: 'data',
    points: points(75, 95, 75, 55),
    basic: { intervalMs: 1300, energy: 120 },
    skill: skill(
      1500,
      900,
      { kind: 'damage', target: 'firstEnemy', coefficient: 1.2 },
      { kind: 'bleed', target: 'firstEnemy', coefficient: 0.95, durationMs: 8000 },
    ),
    state: 'approved',
  }),
  // Black Hole (GB-C1): lifts DEF debuffs from up to two allies, fewest HP points first; with none,
  // the first ally's DEF +30% for 5 s.
  garurumonblack: species({
    line: 'gabumonblack',
    stage: 'champion',
    affinity: 'virus',
    points: points(85, 90, 60, 65),
    basic: { intervalMs: 1400, energy: 100 },
    skill: skill(1300, 800, {
      kind: 'cleanse',
      property: 'def',
      count: 2,
      otherwise: {
        kind: 'buff',
        target: 'firstAlly',
        property: 'def',
        magnitude: byDuration(0.3, 5000, 60),
      },
    }),
    state: 'approved',
  }),
  // Iceball Bomb (IC1): 160% SKI on the enemy with the most frequent basics, and a survivor's
  // basics 35% slower for 5 s.
  icemon: species({
    line: 'gotsumon',
    stage: 'champion',
    affinity: 'data',
    points: points(110, 55, 55, 80),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(
      1500,
      900,
      { kind: 'damage', target: 'fastestEnemy', coefficient: 1.6 },
      {
        kind: 'debuff',
        target: 'fastestEnemy',
        property: 'basicRate',
        magnitude: byDuration(0.35, 5000, 55),
      },
    ),
    state: 'approved',
  }),
  // Vulcan's Hammer (D90): 160% SKI on the first enemy plus the Retaliation it stored, and its own
  // direct resistance +40% for 6 s (H35).
  zudomon: species({
    line: 'gomamon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(155, 125, 80, 90),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(
      1700,
      1100,
      {
        kind: 'damage',
        target: 'firstEnemy',
        coefficient: 1.6,
        retaliation: { share: 0.5, cap: 1.5 },
      },
      {
        kind: 'buff',
        target: 'self',
        property: 'directResistance',
        magnitude: byDuration(0.4, 6000, 80),
      },
    ),
    state: 'approved',
  }),
  // Winning Knuckle (D91): 125% SKI on the enemy with the most frequent basics, and a Bleed of 100%
  // SKI on a survivor for 8 s.
  machgaogamon: species({
    line: 'gaomon',
    stage: 'ultimate',
    affinity: 'data',
    points: points(110, 140, 120, 80),
    basic: { intervalMs: 1300, energy: 120 },
    skill: skill(
      1600,
      1000,
      { kind: 'damage', target: 'fastestEnemy', coefficient: 1.25 },
      { kind: 'bleed', target: 'fastestEnemy', coefficient: 1, durationMs: 8000 },
    ),
    state: 'approved',
  }),
  // Shadow Purification (D92): lifts DEF debuffs from every ally; with none, every ally ignores new ones for
  // 5 s (H36).
  weregarurumonblack: species({
    line: 'gabumonblack',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(130, 155, 75, 90),
    basic: { intervalMs: 1400, energy: 100 },
    skill: skill(1500, 900, {
      kind: 'cleanse',
      property: 'def',
      count: 'all',
      otherwise: {
        kind: 'immunity',
        target: 'allAllies',
        property: 'def',
        durationMs: { reference: 5000, k0: 75 },
      },
    }),
    state: 'approved',
  }),
  // Galactic Flare (D93, D93.1): its own basics three times as fast for 8 s, worth 6 energy
  // meanwhile, and the other allies' 20% faster.
  meteormon: species({
    line: 'gotsumon',
    stage: 'ultimate',
    affinity: 'data',
    points: points(120, 185, 70, 75),
    basic: { intervalMs: 3000, energy: 180 },
    skill: skill(
      1500,
      900,
      {
        kind: 'buff',
        target: 'self',
        property: 'basicRate',
        magnitude: byDuration(2, 8000, 70),
        energyPerBasic: 60,
      },
      {
        kind: 'buff',
        target: 'otherAllies',
        property: 'basicRate',
        magnitude: byDuration(0.2, 8000, 70),
      },
    ),
    state: 'approved',
  }),
} satisfies Record<string, SpeciesDef>

// Map 1 follows GDD 0.46 (PVE3, PVE6, PVE13, PVE14), Map 2 the mountain of 0.48 (PVE18, PVE19) and
// Map 3 the glacier of 0.51 (PVE21, PVE22), with the level ranges and account levels of PVE20.
// Every boss fight starts with both bars at 60 (B6, in the engine). The starter lines have no
// farm map of their own (DEV-39).
// PVE6 and PVE14: Maps 2 and 3 meet two or three enemies, whatever the hatches.
const twoOrThree = { beforeHatch: [0, 2, 1], afterHatch: [0, 2, 1] }

const maps: MapDef[] = [
  {
    id: 'forest',
    enemies: ['tentomon', 'palmon', 'betamon'],
    levels: { min: 1, max: 5 },
    encounters: { beforeHatch: [80, 20, 0], afterHatch: [35, 50, 15] },
    boss: [
      { species: 'goblimon', level: 5, size: 100 },
      { species: 'impmon', level: 5, size: 100 },
    ],
    bossSetup: { skillOrder: [2, 1] },
    ticketChance: 15_000, // approved (HUNT8)
    unlock: { accountLevel: 1 },
  },
  {
    id: 'mountain',
    enemies: ['gotsumon', 'hawkmon', 'monodramon'],
    levels: { min: 10, max: 15 },
    encounters: twoOrThree,
    // PVE18: formation and skill order make no difference.
    boss: [
      { species: 'dracomon', level: 15, size: 100 },
      { species: 'dracomon', level: 15, size: 100 },
    ],
    bossSetup: { skillOrder: [1, 2] },
    ticketChance: 25_000, // approved (HUNT8)
    unlock: { accountLevel: 10 },
  },
  {
    id: 'glacier',
    enemies: ['gomamon', 'gaomon', 'gabumonblack'],
    levels: { min: 20, max: 25 },
    encounters: twoOrThree,
    // PVE22.1 and PVE22.2: Icemon in front, the conventional Garurumon behind, Fox Fire first.
    boss: [
      { species: 'icemon', level: 25, size: 120 },
      { species: 'garurumon', level: 25, size: 120 },
    ],
    bossSetup: { skillOrder: [2, 1] },
    ticketChance: 35_000, // approved (HUNT8)
    unlock: { accountLevel: 20 },
  },
]

// The six Hunts by ticket of HUNT7 (HR1 to HC3): a fixed pair at 120%, levels 20 and 75 of the MVP
// baseline and access at account levels 15 and 60 (HUNT9), kept in the Alpha (provisional, DEV-46).
const huntPair = (
  stage: 'rookie' | 'champion',
  [first, second]: readonly [string, string],
  skillOrder: readonly (1 | 2)[],
) => {
  const level = stage === 'rookie' ? 20 : 75
  return {
    stage,
    boss: [
      { species: first, level, size: 120 },
      { species: second, level, size: 120 },
    ],
    skillOrder,
    unlock: { accountLevel: stage === 'rookie' ? 15 : 60 },
  }
}

const hunts: HuntDef[] = [
  { id: 'hr1', affinity: 'vaccine', ...huntPair('rookie', ['tentomon', 'terriermon'], [2, 1]) },
  { id: 'hr2', affinity: 'data', ...huntPair('rookie', ['gotsumon', 'gaomon'], [1, 2]) },
  { id: 'hr3', affinity: 'virus', ...huntPair('rookie', ['guilmon', 'betamon'], [1, 2]) },
  { id: 'hc1', affinity: 'vaccine', ...huntPair('champion', ['greymon', 'angemon'], [1, 2]) },
  { id: 'hc2', affinity: 'data', ...huntPair('champion', ['golemon', 'seadramon'], [1, 2]) },
  {
    id: 'hc3',
    affinity: 'virus',
    ...huntPair('champion', ['coredramongreen', 'garurumonblack'], [2, 1]),
  },
]

// The eight passives closed in GDD 12.35.
const tamers: Record<string, TamerDef> = {
  tai: { passive: { kind: 'atk', bonus: 0.08 }, partner: 'agumon', state: 'approved' },
  matt: {
    passive: { kind: 'damageVsDebuffed', bonus: 0.2 },
    partner: 'gabumon',
    state: 'approved',
  },
  davis: { passive: { kind: 'damage', bonus: 0.05 }, partner: 'veemon', state: 'approved' },
  ken: { passive: { kind: 'skillSpeed', bonus: 0.2 }, partner: 'wormmon', state: 'approved' },
  takato: { passive: { kind: 'basicRate', bonus: 0.05 }, partner: 'guilmon', state: 'approved' },
  henry: {
    passive: { kind: 'basicDamageReduction', bonus: 0.1 },
    partner: 'terriermon',
    state: 'approved',
  },
  tk: { passive: { kind: 'heal', bonus: 0.2 }, partner: 'patamon', state: 'approved' },
  kari: { passive: { kind: 'shield', bonus: 0.2 }, partner: 'salamon', state: 'approved' },
}

const starterGroups: StarterGroup[] = [
  { id: 'adventure', level: 5, digimon: ['agumon', 'gabumon'], tamers: ['tai', 'matt'] },
  { id: 'adventure02', level: 5, digimon: ['veemon', 'wormmon'], tamers: ['davis', 'ken'] },
  { id: 'tamers', level: 5, digimon: ['guilmon', 'terriermon'], tamers: ['takato', 'henry'] },
  { id: 'light', level: 5, digimon: ['patamon', 'salamon'], tamers: ['tk', 'kari'] },
]

/** The Ilha File: the MVP world the rules read. */
export const world: World = {
  species: speciesList,
  // Levels 20 and 45 for 20 and 90 chips (Alpha E11, ECO21, ECO22). ExVeemon and Stingmon reach
  // Ultimate only through Paildramon (GDD 12.44; docs/DECISIONS.md), and Dracomon picks Blue or
  // Green for good at Champion (PVE19).
  evolutions: [
    { from: 'agumon', to: 'greymon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'greymon', to: 'metalgreymon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'gabumon', to: 'garurumon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'garurumon', to: 'weregarurumon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'veemon', to: 'exveemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'wormmon', to: 'stingmon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'guilmon', to: 'growlmon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'growlmon', to: 'wargrowlmon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'terriermon', to: 'gargomon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'gargomon', to: 'rapidmon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'patamon', to: 'angemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'angemon', to: 'magnaangemon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'salamon', to: 'gatomon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'gatomon', to: 'angewomon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'tentomon', to: 'kabuterimon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'kabuterimon', to: 'megakabuterimon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'palmon', to: 'togemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'togemon', to: 'lillymon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'betamon', to: 'seadramon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'seadramon', to: 'megaseadramon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'impmon', to: 'devimon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'devimon', to: 'mephistomon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'goblimon', to: 'ogremon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'ogremon', to: 'etemon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'gotsumon', to: 'golemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'golemon', to: 'gogmamon', level: 45, chip: 'evolution', chipCost: 90 },
    // Gotsumon's second branch costs as any evolution (E10).
    { from: 'gotsumon', to: 'icemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'icemon', to: 'meteormon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'hawkmon', to: 'aquilamon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'aquilamon', to: 'garudamon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'monodramon', to: 'strikedramon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'strikedramon', to: 'cyberdramon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'dracomon', to: 'coredramonblue', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'coredramonblue', to: 'wingdramon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'dracomon', to: 'coredramongreen', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'coredramongreen', to: 'groundramon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'gomamon', to: 'ikkakumon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'ikkakumon', to: 'zudomon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'gaomon', to: 'gaogamon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'gaogamon', to: 'machgaogamon', level: 45, chip: 'evolution', chipCost: 90 },
    { from: 'gabumonblack', to: 'garurumonblack', level: 20, chip: 'evolution', chipCost: 20 },
    {
      from: 'garurumonblack',
      to: 'weregarurumonblack',
      level: 45,
      chip: 'evolution',
      chipCost: 90,
    },
  ],
  // J7 and J8: both Champions at level 75, kept in the Alpha ("não reduzir automaticamente a 45"),
  // and twice the 90 chips of an Ultimate evolution.
  recipes: [
    {
      parents: ['exveemon', 'stingmon'],
      result: 'paildramon',
      level: 75,
      chip: 'evolution',
      chipCost: 180,
    },
    // E7: the requirements and cost of Paildramon.
    {
      parents: ['aquilamon', 'gatomon'],
      result: 'silphymon',
      level: 75,
      chip: 'evolution',
      chipCost: 180,
    },
  ],
  maps,
  hunts,
  tamers,
  starterGroups,
  // One generic evolution chip (ECO20); a chip per element stays future support (E9).
  chips: ['evolution'],
  tracks: {
    // PROG2 and PROG4: the account's track, every 10 levels up to 100.
    account: [
      milestone(10, { potions: { kind: 'small', count: 20 } }),
      milestone(20, { bits: 2000 }),
      milestone(30, { chips: 10 }),
      milestone(40, { potions: { kind: 'medium', count: 20 } }),
      milestone(50, { bits: 5000 }),
      milestone(60, { chips: 20 }),
      milestone(70, { potions: { kind: 'large', count: 20 } }),
      milestone(80, { bits: 10000 }),
      milestone(90, { chips: 30 }),
      milestone(100, { protections: 1 }),
    ],
    // PROG3 and PROG6: each Tamer's track, every 25 levels up to 100.
    tamer: [
      milestone(25, { bits: 2000 }),
      milestone(50, { chips: 10 }),
      milestone(75, { bits: 5000 }),
      milestone(100, { partnerEgg: 'A' }),
    ],
  },
}
