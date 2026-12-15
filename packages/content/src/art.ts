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
  'affinity-vaccine': 'elementos/vacina',
  'affinity-data': 'elementos/data',
  'affinity-virus': 'elementos/virus',
  'affinity-free': 'elementos/free',
} as const

export type IconArt = keyof typeof iconArt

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
 * The painted frame of a Digimon's rectangle per affinity, from `assets/molduras/<art>.png`;
 * `pnpm assets` writes each to `apps/web/public/frames/<affinity>.webp`.
 */
export const cardFrameArt = {
  vaccine: 'vaccine',
  data: 'data',
  virus: 'virus',
  free: 'free',
} as const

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

/** A window of a biome in assets/mapas: the biome and the map pixel the window centres on. */
export interface MapArt {
  biome: string
  x: number
  y: number
  /** Lifts a dark biome so the Digimon still read against it. */
  brightness?: number
  /**
   * The walk between battles: the top-left corner of a flat square of the biome's ground (1024 px
   * unless `size` says less), made endless, and the objects that line the way, by their name in
   * assets/mapas/objetos: the biome's own at its size, others at theirs up to a cap, recoloured to
   * `tint` when it is given; `details` are the small things lying flat on the ground.
   */
  walk: {
    x: number
    y: number
    size?: number
    decor: readonly string[]
    details?: readonly string[]
    tint?: string
  }
}

/** The stretch of biome painted behind each map's battles; `pnpm assets` writes /maps/<id>.webp. */
export const mapArt: Readonly<Record<string, MapArt>> = {
  forest: {
    biome: 'plantBiome',
    x: 4400,
    y: 3600,
    // One plain grass tile: the forest floor everywhere else carries the shadows of its trees.
    walk: {
      x: 0,
      y: 6656,
      size: 512,
      decor: [
        'mx_pil_08',
        'mx_wood_1',
        'mx_wood_2',
        'mx_wood3',
        'mx_mm',
        'mx_074_38',
        'mx_074_39',
        'mx_074_42',
      ],
      details: ['0001204', 'mx_075-풀01', 'mx_vwo25', '0001016', '0001018', '0000079'],
    },
  },
  mountain: {
    biome: 'steelBiome',
    x: 2400,
    y: 5150,
    // One plain stone tile: the wider squares all hold a wall, a pit or a stair. Only the whole
    // walls and pillars of the biome stand alone; the rocks and ruins come from other biomes.
    walk: {
      x: 8192,
      y: 2048,
      size: 512,
      tint: '#a9acc8',
      decor: [
        'aco_mi_01',
        'aco_mi_02',
        'aco_mi_08',
        'aco_mi_09',
        'mx_mm_2',
        'mx_074_36',
        'mx_075-돌01',
        '0001002',
        '0000079',
        '0001003',
        'mx_075-인02',
        'mx_075-바지03',
        'mx_075-바02',
      ],
      details: ['0000079', '0001006', 'mx_vwo25'],
    },
  },
  glacier: {
    biome: 'iceBiome',
    x: 3865,
    y: 4990,
    walk: {
      x: 6144,
      y: 6240,
      decor: ['0001049', 'mx_obj_r_01', 'mx_obj_r_02', 'mx_obj_r_03', 'mx_obj_r_04', 'mx_obj_r_05'],
      details: ['mx_obj_r_04'],
    },
  },
  // The old resource map's window, left for the Hunts' backdrop.
  cave: {
    biome: 'caveBiome',
    x: 1700,
    y: 5600,
    brightness: 1.3,
    walk: {
      x: 1188,
      y: 5088,
      decor: ['0000104', '0000111', '0001243', '0001230', '0001229', '0000748'],
    },
  },
}
