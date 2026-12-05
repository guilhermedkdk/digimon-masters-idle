import type {
  Affinity,
  DesignState,
  Effect,
  MapDef,
  Milestone,
  Skill,
  SpeciesDef,
  Stage,
  StarterGroup,
  TamerDef,
  World,
} from '@dmi/game'

// The MVP world: the Ilha File. Approved sheets come from the game design (Rookie in GDD 12.41,
// Champion in 12.43, Ultimate in 12.44); provisional ones derive from assets/shared/especies.json
// until the game design writes them (docs/SPEC.md, Lacunas; GAME-DESIGN-FEEDBACK DEV-09).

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
  basic?: { intervalMs: number; energy: number }
  skill?: Skill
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
    basic: { coefficient: 1, ...(input.basic ?? { intervalMs: 2000, energy: 100 }) },
    skill:
      input.skill ?? skill(1200, 800, { kind: 'damage', target: 'firstEnemy', coefficient: 2 }),
    state: input.state,
  }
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
  // Rookie, approved (GDD 12.41).

  // Pepper Breath: 250% SKI on the first enemy.
  agumon: species({
    line: 'agumon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(65, 65, 35, 35),
    basic: { intervalMs: 2000, energy: 100 },
    skill: skill(1500, 1000, { kind: 'damage', target: 'firstEnemy', coefficient: 2.5 }),
    state: 'approved',
  }),
  // Blue Blaster (D42): DEF −30% on the first enemy for 4 s at the reference SKI.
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
      magnitude: { scales: 'duration', intensity: 0.3, durationMs: { reference: 4000, k0: 65 } },
    }),
    state: 'approved',
  }),
  // Veemon Headbutt: 180% SKI on the first enemy.
  veemon: species({
    line: 'veemon',
    stage: 'rookie',
    affinity: 'free',
    points: points(55, 55, 50, 40),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1400, 900, { kind: 'damage', target: 'firstEnemy', coefficient: 1.8 }),
    state: 'approved',
  }),
  // Sticky Net (D41): every enemy's basics 30% slower at the reference SKI, for 4 s.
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
      magnitude: { scales: 'intensity', intensity: { reference: 0.3, k0: 75 }, durationMs: 4000 },
    }),
    state: 'approved',
  }),
  // Digital Hazard (D25, D37): half of natural DEF into ATK for 6 s at the reference SKI.
  guilmon: species({
    line: 'guilmon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(55, 85, 30, 30),
    basic: { intervalMs: 2200, energy: 80 },
    skill: skill(1300, 900, {
      kind: 'conversion',
      fraction: 0.5,
      durationMs: { reference: 6000, k0: 30 },
    }),
    state: 'approved',
  }),
  // Terrier Tornado (D43): stuns the first enemy for 1 s at the reference SKI.
  terriermon: species({
    line: 'terriermon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(55, 40, 55, 50),
    basic: { intervalMs: 1200, energy: 120 },
    skill: skill(1200, 700, {
      kind: 'control',
      target: 'firstEnemy',
      durationMs: { reference: 1000, k0: 55 },
    }),
    state: 'approved',
  }),
  // Hidden Power (GDD 12.28, D62): heals 90% SKI on the ally with the lowest share of HP.
  patamon: species({
    line: 'patamon',
    stage: 'rookie',
    affinity: 'data',
    points: points(50, 35, 80, 35),
    basic: { intervalMs: 1400, energy: 160 },
    skill: skill(1300, 900, { kind: 'heal', target: 'lowestHpAlly', coefficient: 0.9 }),
    state: 'approved',
  }),
  // Sacred Protection (GDD 12.28, D62): a shield of 105% SKI on the first ally for 5 s.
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
    state: 'approved',
  }),

  // Champion, approved (GDD 12.41 to 12.43): 300 points.

  // Mega Flame: 180% SKI on every enemy.
  greymon: species({
    line: 'agumon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(100, 95, 55, 50),
    basic: { intervalMs: 2100, energy: 100 },
    skill: skill(1700, 1100, { kind: 'damage', target: 'allEnemies', coefficient: 1.8 }),
    state: 'approved',
  }),
  // Fox Fire: DEF −25% on every enemy for 4.5 s at the reference SKI.
  garurumon: species({
    line: 'gabumon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(85, 70, 100, 45),
    basic: { intervalMs: 1400, energy: 150 },
    skill: skill(1300, 800, {
      kind: 'debuff',
      target: 'allEnemies',
      property: 'def',
      magnitude: { scales: 'duration', intensity: 0.25, durationMs: { reference: 4500, k0: 100 } },
    }),
    state: 'approved',
  }),
  // Vee Laser: 220% SKI on the first enemy.
  exveemon: species({
    line: 'veemon',
    stage: 'champion',
    affinity: 'free',
    points: points(85, 85, 75, 55),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1500, 1000, { kind: 'damage', target: 'firstEnemy', coefficient: 2.2 }),
    state: 'approved',
  }),
  // Spiking Strike: ATK −30% on the first enemy at the reference SKI, for 5 s.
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
      magnitude: { scales: 'intensity', intensity: { reference: 0.3, k0: 110 }, durationMs: 5000 },
    }),
    state: 'approved',
  }),
  // Crimson Roar (D46): its own ATK +20% at the reference SKI, for 6 s.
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
      magnitude: { scales: 'intensity', intensity: { reference: 0.2, k0: 45 }, durationMs: 6000 },
    }),
    state: 'approved',
  }),
  // Dumdum Uppercut: stuns the first enemy for 1.3 s at the reference SKI.
  gargomon: species({
    line: 'terriermon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(80, 60, 85, 75),
    basic: { intervalMs: 1200, energy: 120 },
    skill: skill(1300, 700, {
      kind: 'control',
      target: 'firstEnemy',
      durationMs: { reference: 1300, k0: 85 },
    }),
    state: 'approved',
  }),
  // Heaven's Knuckle (D47, D62): 100% SKI on the first enemy, then 52.5% SKI of healing on every
  // ally.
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
    state: 'approved',
  }),
  // Lightning Paw (D47, D62): 120% SKI on the first enemy, then a shield of 52.5% SKI on every
  // ally.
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
    state: 'approved',
  }),

  // Ultimate, approved (GDD 12.44): 450 points, 675 for the Jogress.

  // Giga Destroyer: 200% SKI on every enemy, then 100% more on the field priority.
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
    state: 'approved',
  }),
  // Kaiser Nail: DEF −20% on every enemy and −30% on the field priority, for 5.5 s at the
  // reference SKI. The stronger debuff wins on the priority target, so it never stacks to −50%.
  weregarurumon: species({
    line: 'gabumon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(130, 105, 140, 75),
    basic: { intervalMs: 1500, energy: 150 },
    skill: skill(
      1500,
      900,
      {
        kind: 'debuff',
        target: 'allEnemies',
        property: 'def',
        magnitude: { scales: 'duration', intensity: 0.2, durationMs: { reference: 5500, k0: 140 } },
      },
      {
        kind: 'debuff',
        target: 'priorityEnemy',
        property: 'def',
        magnitude: { scales: 'duration', intensity: 0.3, durationMs: { reference: 5500, k0: 140 } },
      },
    ),
    state: 'approved',
  }),
  // Sting Strike: 180% SKI on the lowest EHP, repeating 20% weaker on each kill. The only
  // Jogress, from ExVeemon and Stingmon (D49, J1).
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
    state: 'approved',
  }),
  // Controlled Power: its own ATK +25% and DEF +7.5% at the reference SKI, both for 6 s.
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
          scales: 'intensity',
          intensity: { reference: 0.25, k0: 65 },
          durationMs: 6000,
        },
      },
      {
        kind: 'buff',
        target: 'self',
        property: 'def',
        magnitude: {
          scales: 'intensity',
          intensity: { reference: 0.075, k0: 65 },
          durationMs: 6000,
        },
      },
    ),
    state: 'approved',
  }),
  // Golden Triangle: 80% SKI on every enemy, then stuns the one casting, else the first, for
  // 1.5 s at the reference SKI.
  rapidmon: species({
    line: 'terriermon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(120, 90, 130, 110),
    basic: { intervalMs: 1200, energy: 120 },
    skill: skill(
      1500,
      900,
      { kind: 'damage', target: 'allEnemies', coefficient: 0.8 },
      { kind: 'control', target: 'castingEnemy', durationMs: { reference: 1500, k0: 130 } },
    ),
    state: 'approved',
  }),
  // Heaven's Gate: 120% SKI on the first enemy, then 40% SKI of healing on every ally.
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
    state: 'approved',
  }),
  // Heaven's Charm: 140% SKI on the first enemy, then a shield of 40% SKI on every ally for 5 s.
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
    state: 'approved',
  }),

  // Provisional species outside the approved cast, from the data (DEV-09).

  veedramon: species({
    line: 'veemon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(46, 56, 51, 47),
    state: 'provisional',
  }),
  blackgatomon: species({
    line: 'salamon',
    stage: 'champion',
    affinity: 'virus',
    points: points(48, 60, 48, 44),
    state: 'provisional',
  }),
  aeroveedramon: species({
    line: 'veemon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(42, 62, 49, 47),
    state: 'provisional',
  }),
  jewelbeemon: species({
    line: 'wormmon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(45, 62, 39, 54),
    state: 'provisional',
  }),
  ladydevimon: species({
    line: 'salamon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(45, 52, 60, 43),
    state: 'provisional',
  }),

  // Resource map: a rookie outside the approved cast (DEV-09).
  hawkmon: species({
    line: 'hawkmon',
    stage: 'rookie',
    affinity: 'data',
    points: points(48, 40, 66, 46),
    state: 'provisional',
  }),

  // Map 1 of GDD 0.46 (D52 to D56, Impmon by D55.1 to D55.3) and its Champions of 0.47 (D57 to
  // D61). D52 to D54 and D56 are continuity references the design did not ratify one by one.

  // Super Shocker: 180% SKI on the first enemy.
  tentomon: species({
    line: 'tentomon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(75, 35, 35, 55),
    basic: { intervalMs: 1800, energy: 120 },
    skill: skill(1300, 800, { kind: 'damage', target: 'firstEnemy', coefficient: 1.8 }),
    state: 'approved',
  }),
  // Poison Ivy: 5% of max HP a second on the first enemy, 5 s at the reference SKI.
  palmon: species({
    line: 'palmon',
    stage: 'rookie',
    affinity: 'data',
    points: points(55, 45, 65, 35),
    basic: { intervalMs: 1400, energy: 160 },
    skill: skill(1200, 800, {
      kind: 'dot',
      target: 'firstEnemy',
      fractionOfMaxHp: 0.05,
      tickMs: 1000,
      durationMs: { reference: 5000, k0: 65 },
    }),
    state: 'approved',
  }),
  // Electric Shock: 170% SKI on the first enemy.
  betamon: species({
    line: 'betamon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(50, 60, 50, 40),
    basic: { intervalMs: 1400, energy: 100 },
    skill: skill(1400, 900, { kind: 'damage', target: 'firstEnemy', coefficient: 1.7 }),
    state: 'approved',
  }),
  // Night of Fire: 8% of max HP a second on the first enemy, 6 s at the reference SKI.
  impmon: species({
    line: 'impmon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(50, 55, 70, 25),
    basic: { intervalMs: 1500, energy: 150 },
    skill: skill(1200, 800, {
      kind: 'dot',
      target: 'firstEnemy',
      fractionOfMaxHp: 0.08,
      tickMs: 1000,
      durationMs: { reference: 6000, k0: 70 },
    }),
    state: 'approved',
  }),
  // Goburi Intimidation: ATK −35% on the first enemy at the reference SKI, for 5 s.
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
      magnitude: { scales: 'intensity', intensity: { reference: 0.35, k0: 30 }, durationMs: 5000 },
    }),
    state: 'approved',
  }),
  // Electro Shocker: 160% SKI, and the target adds half the energy for 5 s, at least 1 s (H16).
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
          scales: 'duration',
          intensity: 0.5,
          durationMs: { reference: 5000, k0: 50, minimum: 1000 },
        },
      },
    ),
    state: 'approved',
  }),
  // Needle Spray: 8% of max HP a second and half the healing received while it lasts (H17).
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
        fractionOfMaxHp: 0.08,
        tickMs: 1000,
        durationMs: { reference: 5000, k0: 105, minimum: 1000 },
      },
      {
        kind: 'debuff',
        target: 'firstEnemy',
        property: 'healReceived',
        magnitude: {
          scales: 'duration',
          intensity: 0.5,
          durationMs: { reference: 5000, k0: 105, minimum: 1000 },
        },
      },
    ),
    state: 'approved',
  }),
  // Ice Arrow: 200% SKI on the first enemy.
  seadramon: species({
    line: 'betamon',
    stage: 'champion',
    affinity: 'data',
    points: points(80, 75, 95, 50),
    basic: { intervalMs: 1600, energy: 200 },
    skill: skill(1500, 1000, { kind: 'damage', target: 'firstEnemy', coefficient: 2 }),
    state: 'approved',
  }),
  // Death Claw: 8% of max HP a second on every enemy, 6 s at the reference SKI.
  devimon: species({
    line: 'impmon',
    stage: 'champion',
    affinity: 'virus',
    points: points(75, 80, 110, 35),
    basic: { intervalMs: 1600, energy: 150 },
    skill: skill(1500, 1000, {
      kind: 'dot',
      target: 'allEnemies',
      fractionOfMaxHp: 0.08,
      tickMs: 1000,
      durationMs: { reference: 6000, k0: 110 },
    }),
    state: 'approved',
  }),
  // Pummel Whack: 140% SKI, then ATK −30% at the reference SKI for 5 s.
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
          scales: 'intensity',
          intensity: { reference: 0.3, k0: 50 },
          durationMs: 5000,
        },
      },
    ),
    state: 'approved',
  }),
} satisfies Record<string, SpeciesDef>

// Map 1 follows GDD 0.46 (PVE3, PVE6, PVE13, PVE14). Maps 2 and 3 are provisional (DEV-23): they
// take the eight starter lines, so each has a source of DNA, with a Champion boss at the lowest
// level of the map.
const maps: MapDef[] = [
  {
    id: 'forest',
    enemies: ['tentomon', 'palmon', 'betamon'],
    levels: { min: 1, max: 5 },
    reward: 'dna',
    stage: 'rookie',
    encounters: { beforeHatch: [80, 20, 0], afterHatch: [35, 50, 15] },
    boss: [
      { species: 'goblimon', level: 5, size: 100 },
      { species: 'impmon', level: 5, size: 100 },
    ],
    bossSetup: { energy: 600, skillOrder: [2, 1] },
    unlock: { afterBossOf: null, tamerLevel: 1 },
  },
  {
    id: 'wind',
    enemies: ['agumon', 'gabumon', 'veemon', 'wormmon'],
    levels: { min: 6, max: 15 },
    reward: 'dna',
    stage: 'rookie',
    boss: [{ species: 'greymon', level: 6, size: 100 }],
    unlock: { afterBossOf: 'forest', tamerLevel: 10 },
  },
  {
    id: 'earth',
    enemies: ['patamon', 'salamon', 'guilmon', 'terriermon'],
    levels: { min: 16, max: 30 },
    reward: 'dna',
    stage: 'rookie',
    boss: [{ species: 'growlmon', level: 16, size: 100 }],
    unlock: { afterBossOf: 'wind', tamerLevel: 25 },
  },
  {
    id: 'cave',
    enemies: ['palmon', 'hawkmon', 'tentomon'],
    levels: { min: 10, max: 20 },
    reward: 'items',
    stage: 'rookie',
    // GDD 12.48: the Rookie challenge Hunt, two Champions at the next evolution's level and 130%.
    boss: [
      { species: 'greymon', level: 20, size: 130 },
      { species: 'garurumon', level: 20, size: 130 },
    ],
    unlock: { afterBossOf: 'forest', tamerLevel: 5 },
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
  // Levels 20 and 75 for 20 and 90 chips (E11, ECO21, ECO22); the edges of the species outside the
  // approved cast stay provisional (DEV-09). Paildramon comes only from the Jogress of ExVeemon and
  // Stingmon (GDD 12.44; docs/DECISIONS.md).
  evolutions: [
    { from: 'agumon', to: 'greymon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'greymon', to: 'metalgreymon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'gabumon', to: 'garurumon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'garurumon', to: 'weregarurumon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'veemon', to: 'veedramon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'veemon', to: 'exveemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'veedramon', to: 'aeroveedramon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'exveemon', to: 'aeroveedramon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'wormmon', to: 'stingmon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'stingmon', to: 'jewelbeemon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'guilmon', to: 'growlmon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'growlmon', to: 'wargrowlmon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'terriermon', to: 'gargomon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'gargomon', to: 'rapidmon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'patamon', to: 'angemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'angemon', to: 'magnaangemon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'salamon', to: 'gatomon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'salamon', to: 'blackgatomon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'gatomon', to: 'angewomon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'blackgatomon', to: 'angewomon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'blackgatomon', to: 'ladydevimon', level: 75, chip: 'evolution', chipCost: 90 },
    { from: 'tentomon', to: 'kabuterimon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'palmon', to: 'togemon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'betamon', to: 'seadramon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'impmon', to: 'devimon', level: 20, chip: 'evolution', chipCost: 20 },
    { from: 'goblimon', to: 'ogremon', level: 20, chip: 'evolution', chipCost: 20 },
  ],
  // J7 and J8: both Champions at level 75, and twice the 90 chips of an Ultimate evolution.
  recipes: [
    {
      parents: ['exveemon', 'stingmon'],
      result: 'paildramon',
      level: 75,
      chip: 'evolution',
      chipCost: 180,
    },
  ],
  maps,
  tamers,
  starterGroups,
  // One generic evolution chip until the game design rules otherwise (E9, ECO20; DEV-15).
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
