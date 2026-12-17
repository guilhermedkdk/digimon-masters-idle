import type { Affinity, Modifiable } from '@dmi/game'
import type { Element, Subspecies } from './classification'

/**
 * The id of each species in assets/shared/especies.json and assets/img, where it differs from
 * the content id: the data swapped some ids (docs/DECISIONS.md).
 */
export const speciesArt: Readonly<Record<string, string>> = {
  stingmon: 'dinohumon',
  gargomon: 'galgomon',
  magnaangemon: 'holyangemon',
  megakabuterimon: 'atlurkabuterimon',
  gotsumon: 'gottsumon',
  coredramonblue: 'coredramon-blue',
  gabumonblack: 'gabumon-black',
  garurumonblack: 'garurumon-black',
  weregarurumonblack: 'weregarurumon-black',
  meteormon: 'insekimon',
  // The data keeps these four under generic ids; the names inside match.
  monodramon: 'demidevimon-zip',
  strikedramon: 'desconhecido-585',
  cyberdramon: 'desconhecido-455',
  coredramongreen: 'desconhecido-130',
}

/**
 * The painted icon behind each interface icon, as a path in assets/icones without its extension.
 * `pnpm assets` writes each one to apps/web/public/icons/<id>.webp.
 */
export const iconArt = {
  team: 'hud-equipe',
  swap: 'hud-clone',
  edit: 'glifos/editar',
  eggs: 'chocadeira',
  egg: 'ovo',
  maps: 'menu-mapa',
  hub: 'menu-casa',
  boss: 'menu-boss',
  hunts: 'menu-desafios',
  ticket: 'safari-ticket',
  collection: 'colecao',
  items: 'hud-mochila',
  tamers: 'hud-perfil',
  credits: 'gennai',
  makers: 'menu-criadores',
  account: 'troca-nick',
  admin: 'hud-calculadora',
  session: 'hud-teleport',
  privacy: 'menu-wiki',
  trash: 'glifos/lixeira',
  fan: 'glifos/coroa',
  rights: 'glifos/escudo',
  check: 'glifos/check',
  add: 'glifos/mais',
  quota: 'speed',
  options: 'hud-config',
  auto: 'hud-auto',
  digivice: 'hud-digivice',
  'incubator-free': 'vaga-chocadeira',
  chat: 'hud-chat',
  log: 'hud-sessao',
  bits: 'moeda-bits',
  data: 'nucleo-digital',
  potion: 'pocao-small',
  'potion-medium': 'pocao-great',
  'potion-large': 'pocao-ultra',
  'potion-superior': 'pocao-hyper',
  'potion-ultimate': 'pocao-ultimate',
  protection: 'protecao-ovo',
  lock: 'glifos/cadeado-fechado',
  'medal-bronze': 'meta-marco-bronze',
  'medal-silver': 'meta-marco-prata',
  'medal-gold': 'meta-marco-ouro',
  'medal-legend': 'meta-marco-lendario',
  trait: 'glifos/poder',
} as const

export type IconArt = keyof typeof iconArt

/**
 * The glyph of each effect a fighter carries in battle, as a path in assets/icones without its
 * extension: the property a buff or a debuff changes, or an effect that is not a property.
 * `pnpm assets` packs them in this order into one row of square cells (`statusSheet`).
 */
export const statusArt = {
  atk: 'boost-dano',
  ski: 'glifos/shiny',
  def: 'boost-defesa',
  basicRate: 'speed',
  energyGain: 'glifos/raio',
  healReceived: 'glifos/vinculo',
  directResistance: 'glifos/escudo',
  shield: 'protecao-ovo',
  hot: 'glifos/mais',
  conversion: 'glifos/explosao',
  immunity: 'glifos/cadeado-fechado',
  control: 'glifos/alerta',
  dot: 'glifos/fogo',
  bleed: 'glifos/caveira',
  taunt: 'glifos/alvo',
} as const satisfies Record<Modifiable, string> & Record<string, string>

export type StatusGlyph = keyof typeof statusArt

/**
 * Where the status glyphs are served and how wide each cell is: twice the 13 px they are drawn
 * at, so a 1x screen halves them cleanly.
 */
export const statusSheet = { file: '/icons/status.webp', cell: 26 } as const

/**
 * The painted egg and DNA vial of each line, as paths in assets/icones without the extension.
 * `pnpm assets` writes them to apps/web/public/eggs/<line>.webp and /dna/<line>.webp. The family
 * each line belongs to is provisional until the game design names one (docs/SPEC.md, Lacunas).
 */
export const lineArt: Readonly<Record<string, { egg: string; dna: string }>> = {
  agumon: { egg: 'ovos/dragon', dna: 'data-dragon' },
  veemon: { egg: 'ovos/dragon', dna: 'data-dragon' },
  monodramon: { egg: 'ovos/dragon', dna: 'data-dragon' },
  dracomon: { egg: 'ovos/dracomon-line', dna: 'data-dragon' },
  guilmon: { egg: 'ovos/devil', dna: 'data-devil' },
  impmon: { egg: 'ovos/devil', dna: 'data-devil' },
  gabumon: { egg: 'ovos/beast', dna: 'data-beast' },
  gabumonblack: { egg: 'ovos/beast', dna: 'data-beast' },
  salamon: { egg: 'ovos/beast', dna: 'data-beast' },
  gaomon: { egg: 'ovos/gaomon-line', dna: 'data-beast' },
  terriermon: { egg: 'ovos/terriermon-line', dna: 'data-beast' },
  patamon: { egg: 'ovos/bird', dna: 'data-bird' },
  hawkmon: { egg: 'ovos/bird', dna: 'data-bird' },
  wormmon: { egg: 'ovos/insectoid', dna: 'data-insectoid' },
  tentomon: { egg: 'ovos/insectoid', dna: 'data-insectoid' },
  palmon: { egg: 'ovos/plant', dna: 'data-plant' },
  gomamon: { egg: 'ovos/aquatic', dna: 'data-aquatic' },
  betamon: { egg: 'ovos/betamon-line', dna: 'data-aquatic' },
  gotsumon: { egg: 'ovos/rock', dna: 'data-rock' },
  goblimon: { egg: 'ovos/rock', dna: 'data-rock' },
}

/**
 * The painted frame of a Digimon's rectangle per affinity, from the game design's sheet kit
 * (`assets/kit-ficha/assets/frames/<art>.png`), with the affinity's badge on its corner and a
 * socket for the element; `pnpm assets` writes each to `apps/web/public/frames/<affinity>.webp`.
 */
export const cardFrameArt = {
  vaccine: 'vaccine',
  data: 'data',
  virus: 'virus',
  free: 'free',
} as const satisfies Record<Affinity, string>

/**
 * The emblem of each affinity, element and subspecies, as a path in `assets/kit-ficha/assets`
 * without its extension. `pnpm assets` writes each to
 * `apps/web/public/emblems/<kind>-<id>.webp`.
 */
export const emblemArt = {
  affinity: {
    vaccine: 'attributes/vaccine',
    data: 'attributes/data',
    virus: 'attributes/virus',
    free: 'attributes/free',
  },
  element: {
    fire: 'elements/fire',
    light: 'elements/light',
    ice: 'elements/ice',
    wind: 'elements/wind',
    lightning: 'elements/lightning',
    earth: 'elements/earth',
    water: 'elements/water',
    wood: 'elements/wood',
    steel: 'elements/steel',
    neutral: 'elements/neutral',
    darkness: 'elements/darkness',
  },
  subspecies: {
    aquatic: 'species/aquatic',
    devil: 'species/devil',
    insect: 'species/insect',
    celestial: 'species/celestial',
    beast: 'species/beast',
    dragon: 'species/dragon',
    plant: 'species/plant',
    rock: 'species/rock',
    bird: 'species/bird',
    fire: 'species/fire',
  },
} as const satisfies {
  affinity: Record<Affinity, string>
  element: Record<Element, string>
  subspecies: Record<Subspecies, string>
}

export type EmblemKind = keyof typeof emblemArt

/** How a move reads at a glance: a basic, a skill on one target, on a whole side, or a support. */
export type MoveKind = 'basic' | 'single' | 'aoe' | 'special'

export const moveKinds = [
  'basic',
  'single',
  'aoe',
  'special',
] as const satisfies readonly MoveKind[]

/**
 * The name each element has in the painted move icons, `assets/icones/golpes/<name>-<kind>.png`.
 * `pnpm assets` writes each to `apps/web/public/moves/<element>-<kind>.webp`.
 */
export const moveArt = {
  fire: 'fire',
  light: 'light',
  ice: 'ice',
  wind: 'wind',
  lightning: 'thunder',
  earth: 'earth',
  water: 'water',
  wood: 'wood',
  steel: 'steel',
  neutral: 'physical',
  darkness: 'darkness',
} as const satisfies Record<Element, string>

/**
 * The sprite sheet of each Tamer in assets/img/tamer. Davis and Ken have none of their own
 * and use a generic one until the art arrives (docs/SPEC.md, Lacunas).
 */
export const tamerArt: Readonly<Record<string, string>> = {
  tai: 'tai_fundador',
  matt: 'matt_fundador',
  tk: 'tk_fundador',
  kari: 'kari_fundador',
  takato: 'taki_camiseta_azul',
  henry: 'hen_camiseta_azul',
  davis: 'starter_male_1',
  ken: 'starter_male_2',
}

/**
 * A stretch of a biome the team walks: where the fight's centre stands at the first stop, in the
 * biome's pixels, how many stops it has and, when it is not the usual diagonal, the step between
 * them. Each was checked by eye: nothing tall stands where the fighters do.
 */
export interface StretchArt {
  start: readonly [x: number, y: number]
  stops: number
  step?: readonly [x: number, y: number]
}

/** One battle's walk when a stretch names none: up-left along the art's 2:1 diagonal. */
export const walkStep = [-150, -75] as const

/**
 * What the walk's art is cut for, and the stage has to draw within: the widest it looks at the
 * map, in art pixels, how far down that look the fight's centre stands, and how many steps past a
 * stretch's ends the team walks while one stretch dissolves into the next.
 */
export const walkFrame = { width: 1024, height: 640, centreY: 0.6, overrun: 1.5 } as const

/**
 * Where each slot stands from the fight's centre, in art pixels, slot 1 in front. Allies stand
 * lower right, their backs to the camera; enemies upper left, facing it. The walk's cut keeps
 * standing objects from covering these spots.
 */
export const fightSpots = {
  ally: [
    [60, 43],
    [145, 4],
    [174, 82],
  ],
  enemy: [
    [-60, -43],
    [-139, -68],
    [-154, 7],
  ],
} as const

/**
 * Where the Tamer stands from the fight's centre, in art pixels: behind its team, further down the
 * way it came. The walk's cut keeps this spot clear too.
 */
export const tamerSpot = [278, 104] as const

/** The art of a map: its biome in assets/mapas, the still window behind it and the walk on it. */
export interface MapArt {
  biome: string
  /** The map pixel the still background centres on. */
  x: number
  y: number
  /** Lifts a dark biome so the Digimon still read against it. */
  brightness?: number
  /** What drifts in the air there: it also tones the dust and the cloud shadows on the ground. */
  air: 'leaves' | 'mist' | 'snow' | 'motes'
  /** The walk between battles: stretches of the biome's painted map, one after the other. */
  stretches: readonly StretchArt[]
}

/**
 * The biome behind each map's battles; `pnpm assets` writes the still window to /maps/<id>.webp
 * and the walk's ground and objects under /maps/<id>/.
 */
export const mapArt: Readonly<Record<string, MapArt>> = {
  forest: {
    biome: 'plantBiome',
    x: 4400,
    y: 3600,
    air: 'leaves',
    stretches: [
      { start: [4550, 3625], stops: 7 },
      { start: [5600, 4600], stops: 6 },
    ],
  },
  // The plateaus above the clouds: most of the biome runs east-west, so its diagonals are short.
  mountain: {
    biome: 'windBiome',
    x: 6050,
    y: 7575,
    air: 'mist',
    stretches: [
      { start: [6350, 7725], stops: 5 },
      { start: [1300, 1560], stops: 4 },
      { start: [2785, 5013], stops: 4, step: [-165, -37] },
    ],
  },
  glacier: {
    biome: 'iceBiome',
    x: 3865,
    y: 4990,
    air: 'snow',
    stretches: [
      { start: [4450, 5500], stops: 8 },
      { start: [3300, 4500], stops: 6 },
    ],
  },
  // The old resource map's biome, left for the Hunts' backdrop.
  cave: {
    biome: 'caveBiome',
    x: 1700,
    y: 5600,
    brightness: 1.3,
    air: 'motes',
    stretches: [{ start: [2250, 5940], stops: 5 }],
  },
}
