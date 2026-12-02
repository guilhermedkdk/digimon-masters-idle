import type {
  Affinity,
  DesignState,
  Effect,
  MapDef,
  Skill,
  SpeciesDef,
  Stage,
  StarterGroup,
  TamerDef,
  World,
} from '@dmi/game'

// The MVP world: the Ilha File. Sheets marked approved or candidate come from the game design
// (GDD 12.23 to 12.26); provisional ones derive from assets/shared/especies.json until the game
// design writes them (docs/SPEC.md, Lacunas).

interface Points {
  hp: number
  atk: number
  ski: number
  def: number
}

const REFERENCE_POINTS = 200

function species(input: {
  line: string
  stage: Stage
  affinity: Affinity
  // Stat points at level 1 and size 100; they add up to 200.
  points: Points
  basic?: { intervalMs: number; energy: number }
  skill?: Skill
  state: DesignState
}): SpeciesDef {
  const { hp, atk, ski, def } = input.points
  return {
    line: input.line,
    stage: input.stage,
    affinity: input.affinity,
    distribution: {
      hp: hp / REFERENCE_POINTS,
      atk: atk / REFERENCE_POINTS,
      ski: ski / REFERENCE_POINTS,
      def: def / REFERENCE_POINTS,
    },
    basic: { coefficient: 1, ...(input.basic ?? { intervalMs: 2000, energy: 100 }) },
    skill:
      input.skill ?? provisionalSkill({ kind: 'damage', target: 'firstEnemy', coefficient: 2 }),
    state: input.state,
  }
}

function provisionalSkill(effect: Effect): Skill {
  return { executionMs: 1200, applicationMs: 800, effect }
}

const points = (hp: number, atk: number, ski: number, def: number): Points => ({
  hp,
  atk,
  ski,
  def,
})

const speciesList = {
  // Approved (GDD 12.23): Pepper Breath, direct damage for 250% SKI.
  agumon: species({
    line: 'agumon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(65, 65, 35, 35),
    basic: { intervalMs: 2000, energy: 100 },
    skill: {
      executionMs: 1500,
      applicationMs: 1000,
      effect: { kind: 'damage', target: 'firstEnemy', coefficient: 2.5 },
    },
    state: 'approved',
  }),
  // Approved (GDD 12.23, D14): Blue Blaster, DEF −20% for a duration scaled by SKI.
  gabumon: species({
    line: 'gabumon',
    stage: 'rookie',
    affinity: 'data',
    points: points(60, 45, 65, 30),
    basic: { intervalMs: 1500, energy: 150 },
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
    state: 'approved',
  }),
  // Approved (GDD 12.26): Veemon Headbutt, direct damage for 180% SKI.
  veemon: species({
    line: 'veemon',
    stage: 'rookie',
    affinity: 'free',
    points: points(55, 55, 50, 40),
    basic: { intervalMs: 1800, energy: 120 },
    skill: {
      executionMs: 1400,
      applicationMs: 900,
      effect: { kind: 'damage', target: 'firstEnemy', coefficient: 1.8 },
    },
    state: 'approved',
  }),
  // Approved (GDD 12.26): Sticky Net slows every enemy's basics by 20%.
  wormmon: species({
    line: 'wormmon',
    stage: 'rookie',
    affinity: 'free',
    points: points(50, 40, 75, 35),
    basic: { intervalMs: 1500, energy: 140 },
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
    state: 'approved',
  }),
  // Candidate (GDD 12.26): Fire Ball, direct damage for 200% SKI.
  guilmon: species({
    line: 'guilmon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(55, 85, 30, 30),
    basic: { intervalMs: 2000, energy: 80 },
    skill: {
      executionMs: 1300,
      applicationMs: 900,
      effect: { kind: 'damage', target: 'firstEnemy', coefficient: 2 },
    },
    state: 'candidate',
  }),
  // Candidate (GDD 12.26): Terrier Tornado stuns for 1.5 s at SKI 55.
  terriermon: species({
    line: 'terriermon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(55, 40, 55, 50),
    basic: { intervalMs: 1200, energy: 120 },
    skill: {
      executionMs: 1200,
      applicationMs: 700,
      effect: {
        kind: 'control',
        target: 'firstEnemy',
        durationMs: { min: 500, max: 2500, k: 55, p: 0.2 },
      },
    },
    state: 'candidate',
  }),
  // Provisional rookies; GDD 12.19 hints at heal, protection and DoT for these three.
  patamon: species({
    line: 'patamon',
    stage: 'rookie',
    affinity: 'data',
    points: points(52, 63, 40, 45),
    skill: provisionalSkill({ kind: 'heal', target: 'firstAlly', coefficient: 1 }),
    state: 'provisional',
  }),
  salamon: species({
    line: 'salamon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(48, 63, 40, 49),
    skill: provisionalSkill({
      kind: 'shield',
      target: 'firstAlly',
      coefficient: 0.6,
      durationMs: 5000,
    }),
    state: 'provisional',
  }),
  impmon: species({
    line: 'impmon',
    stage: 'rookie',
    affinity: 'virus',
    points: points(47, 48, 66, 39),
    skill: provisionalSkill({
      kind: 'dot',
      target: 'firstEnemy',
      fractionOfMaxHp: 0.02,
      tickMs: 1000,
      durationMs: { min: 2000, max: 6000, k: 66, p: 0.2 },
    }),
    state: 'provisional',
  }),

  // Provisional champions.
  greymon: species({
    line: 'agumon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(48, 57, 49, 46),
    state: 'provisional',
  }),
  garurumon: species({
    line: 'gabumon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(54, 54, 46, 46),
    state: 'provisional',
  }),
  exveemon: species({
    line: 'veemon',
    stage: 'champion',
    affinity: 'free',
    points: points(46, 55, 53, 46),
    state: 'provisional',
  }),
  veedramon: species({
    line: 'veemon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(46, 56, 51, 47),
    state: 'provisional',
  }),
  stingmon: species({
    line: 'wormmon',
    stage: 'champion',
    affinity: 'virus',
    points: points(50, 55, 49, 46),
    state: 'provisional',
  }),
  growlmon: species({
    line: 'guilmon',
    stage: 'champion',
    affinity: 'virus',
    points: points(49, 63, 47, 41),
    state: 'provisional',
  }),
  gargomon: species({
    line: 'terriermon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(47, 64, 43, 46),
    state: 'provisional',
  }),
  angemon: species({
    line: 'patamon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(52, 59, 41, 48),
    state: 'provisional',
  }),
  gatomon: species({
    line: 'salamon',
    stage: 'champion',
    affinity: 'vaccine',
    points: points(49, 64, 42, 45),
    state: 'provisional',
  }),
  blackgatomon: species({
    line: 'salamon',
    stage: 'champion',
    affinity: 'virus',
    points: points(48, 60, 48, 44),
    state: 'provisional',
  }),
  icedevimon: species({
    line: 'impmon',
    stage: 'champion',
    affinity: 'virus',
    points: points(45, 47, 64, 44),
    state: 'provisional',
  }),

  // Provisional ultimates.
  metalgreymon: species({
    line: 'agumon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(44, 62, 47, 47),
    state: 'provisional',
  }),
  weregarurumon: species({
    line: 'gabumon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(52, 61, 41, 46),
    state: 'provisional',
  }),
  aeroveedramon: species({
    line: 'veemon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(42, 62, 49, 47),
    state: 'provisional',
  }),
  paildramon: species({
    line: 'veemon',
    stage: 'ultimate',
    affinity: 'free',
    points: points(45, 61, 48, 46),
    state: 'provisional',
  }),
  jewelbeemon: species({
    line: 'wormmon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(45, 62, 39, 54),
    state: 'provisional',
  }),
  wargrowlmon: species({
    line: 'guilmon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(48, 56, 54, 42),
    state: 'provisional',
  }),
  rapidmon: species({
    line: 'terriermon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(44, 60, 43, 53),
    state: 'provisional',
  }),
  holyangemon: species({
    line: 'patamon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(50, 56, 45, 49),
    state: 'provisional',
  }),
  angewomon: species({
    line: 'salamon',
    stage: 'ultimate',
    affinity: 'vaccine',
    points: points(50, 63, 41, 46),
    state: 'provisional',
  }),
  ladydevimon: species({
    line: 'salamon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(45, 52, 60, 43),
    state: 'provisional',
  }),
  mephistomon: species({
    line: 'impmon',
    stage: 'ultimate',
    affinity: 'virus',
    points: points(47, 46, 66, 41),
    state: 'provisional',
  }),

  // Resource map: rookies with no egg in the MVP.
  palmon: species({
    line: 'palmon',
    stage: 'rookie',
    affinity: 'data',
    points: points(47, 42, 58, 53),
    state: 'provisional',
  }),
  hawkmon: species({
    line: 'hawkmon',
    stage: 'rookie',
    affinity: 'data',
    points: points(48, 40, 66, 46),
    state: 'provisional',
  }),
  tentomon: species({
    line: 'tentomon',
    stage: 'rookie',
    affinity: 'vaccine',
    points: points(46, 63, 38, 53),
    state: 'provisional',
  }),
} satisfies Record<string, SpeciesDef>

const maps: MapDef[] = [
  {
    id: 'forest',
    enemies: ['agumon', 'gabumon', 'veemon'],
    levels: { min: 1, max: 5 },
    reward: 'data',
    boss: { species: 'greymon', level: 10 },
    unlock: { afterBossOf: null, tamerLevel: 1 },
  },
  {
    id: 'wind',
    enemies: ['patamon', 'salamon', 'wormmon'],
    levels: { min: 6, max: 15 },
    reward: 'data',
    boss: { species: 'angemon', level: 20 },
    unlock: { afterBossOf: 'forest', tamerLevel: 10 },
  },
  {
    id: 'earth',
    enemies: ['guilmon', 'terriermon', 'impmon'],
    levels: { min: 16, max: 30 },
    reward: 'data',
    boss: { species: 'growlmon', level: 35 },
    unlock: { afterBossOf: 'wind', tamerLevel: 25 },
  },
  {
    id: 'cave',
    enemies: ['palmon', 'hawkmon', 'tentomon'],
    levels: { min: 10, max: 20 },
    reward: 'items',
    boss: null,
    unlock: { afterBossOf: 'forest', tamerLevel: 5 },
  },
]

const tamers: Record<string, TamerDef> = {
  tai: { passive: { kind: 'atk', bonus: 0.1 }, state: 'approved' },
  matt: { passive: { kind: 'debuffDuration', bonus: 0.1 }, state: 'approved' },
  davis: { passive: { kind: 'damage', bonus: 0.05 }, state: 'candidate' },
  ken: { passive: { kind: 'energy', bonus: 0.1 }, state: 'candidate' },
  takato: { passive: { kind: 'basicRate', bonus: 0.1 }, state: 'candidate' },
  henry: { passive: { kind: 'controlDuration', bonus: 0.1 }, state: 'candidate' },
  tk: { passive: { kind: 'heal', bonus: 0.1 }, state: 'provisional' },
  kari: { passive: { kind: 'shield', bonus: 0.1 }, state: 'provisional' },
  ai: { passive: { kind: 'dotDuration', bonus: 0.1 }, state: 'provisional' },
  mako: { passive: { kind: 'atkVsDot', bonus: 0.1 }, state: 'provisional' },
}

// A group with one Digimon starts higher, as a provisional answer to GDD T4.
const starterGroups: StarterGroup[] = [
  { id: 'adventure', level: 1, digimon: ['agumon', 'gabumon'], tamers: ['tai', 'matt'] },
  { id: 'adventure02', level: 1, digimon: ['veemon', 'wormmon'], tamers: ['davis', 'ken'] },
  { id: 'tamers', level: 1, digimon: ['guilmon', 'terriermon'], tamers: ['takato', 'henry'] },
  { id: 'light', level: 1, digimon: ['patamon', 'salamon'], tamers: ['tk', 'kari'] },
  { id: 'impmon', level: 15, digimon: ['impmon'], tamers: ['ai', 'mako'] },
]

/** The Ilha File: the MVP world the rules read. */
export const world: World = {
  species: speciesList,
  // Levels and chips from the data. Stingmon is Wormmon's champion and Paildramon comes only
  // from fusion (docs/DECISIONS.md).
  evolutions: [
    { from: 'agumon', to: 'greymon', level: 20, chip: 'chip-fire', chipCost: 20 },
    { from: 'greymon', to: 'metalgreymon', level: 75, chip: 'chip-fire', chipCost: 90 },
    { from: 'gabumon', to: 'garurumon', level: 20, chip: 'chip-fire', chipCost: 20 },
    { from: 'garurumon', to: 'weregarurumon', level: 75, chip: 'chip-ice', chipCost: 90 },
    { from: 'veemon', to: 'veedramon', level: 20, chip: 'chip-physical', chipCost: 20 },
    { from: 'veemon', to: 'exveemon', level: 20, chip: 'chip-physical', chipCost: 20 },
    { from: 'veedramon', to: 'aeroveedramon', level: 75, chip: 'chip-fire', chipCost: 90 },
    { from: 'exveemon', to: 'aeroveedramon', level: 75, chip: 'chip-physical', chipCost: 90 },
    { from: 'wormmon', to: 'stingmon', level: 20, chip: 'chip-earth', chipCost: 20 },
    { from: 'stingmon', to: 'jewelbeemon', level: 75, chip: 'chip-wind', chipCost: 90 },
    { from: 'guilmon', to: 'growlmon', level: 20, chip: 'chip-fire', chipCost: 20 },
    { from: 'growlmon', to: 'wargrowlmon', level: 75, chip: 'chip-fire', chipCost: 90 },
    { from: 'terriermon', to: 'gargomon', level: 20, chip: 'chip-wind', chipCost: 20 },
    { from: 'gargomon', to: 'rapidmon', level: 75, chip: 'chip-steel', chipCost: 90 },
    { from: 'patamon', to: 'angemon', level: 20, chip: 'chip-wind', chipCost: 20 },
    { from: 'angemon', to: 'holyangemon', level: 75, chip: 'chip-light', chipCost: 90 },
    { from: 'salamon', to: 'gatomon', level: 20, chip: 'chip-light', chipCost: 20 },
    { from: 'salamon', to: 'blackgatomon', level: 20, chip: 'chip-light', chipCost: 20 },
    { from: 'gatomon', to: 'angewomon', level: 75, chip: 'chip-light', chipCost: 90 },
    { from: 'blackgatomon', to: 'angewomon', level: 75, chip: 'chip-thunder', chipCost: 90 },
    { from: 'blackgatomon', to: 'ladydevimon', level: 75, chip: 'chip-thunder', chipCost: 90 },
    { from: 'impmon', to: 'icedevimon', level: 20, chip: 'chip-darkness', chipCost: 20 },
    { from: 'icedevimon', to: 'mephistomon', level: 75, chip: 'chip-ice', chipCost: 90 },
  ],
  recipes: [{ parents: ['exveemon', 'stingmon'], result: 'paildramon', level: 100 }],
  maps,
  tamers,
  starterGroups,
  chips: [
    'chip-fire',
    'chip-ice',
    'chip-physical',
    'chip-earth',
    'chip-wind',
    'chip-steel',
    'chip-light',
    'chip-thunder',
    'chip-darkness',
  ],
}
