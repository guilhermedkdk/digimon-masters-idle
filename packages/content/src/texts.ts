type Names = Readonly<Record<string, string>>

const species: Names = {
  agumon: 'Agumon',
  gabumon: 'Gabumon',
  veemon: 'V-mon',
  wormmon: 'Wormmon',
  guilmon: 'Guilmon',
  terriermon: 'Terriermon',
  patamon: 'Patamon',
  salamon: 'Salamon',
  impmon: 'Impmon',
  greymon: 'Greymon',
  garurumon: 'Garurumon',
  exveemon: 'ExVeemon',
  veedramon: 'Veedramon',
  stingmon: 'Stingmon',
  growlmon: 'Growlmon',
  gargomon: 'Gargomon',
  angemon: 'Angemon',
  gatomon: 'Gatomon',
  blackgatomon: 'BlackGatomon',
  icedevimon: 'IceDevimon',
  metalgreymon: 'MetalGreymon',
  weregarurumon: 'WereGarurumon',
  aeroveedramon: 'AeroVeedramon',
  paildramon: 'Paildramon',
  jewelbeemon: 'JewelBeemon',
  wargrowlmon: 'WarGrowlmon',
  rapidmon: 'Rapidmon',
  holyangemon: 'HolyAngemon',
  angewomon: 'Angewomon',
  ladydevimon: 'LadyDevimon',
  mephistomon: 'Mephistomon',
  palmon: 'Palmon',
  hawkmon: 'Hawkmon',
  tentomon: 'Tentomon',
}

const maps: Names = {
  forest: 'Floresta',
  wind: 'Vento',
  earth: 'Terra',
  cave: 'Caverna',
}

const tamers: Names = {
  tai: 'Tai',
  matt: 'Matt',
  davis: 'Davis',
  ken: 'Ken',
  takato: 'Takato',
  henry: 'Henry',
  tk: 'T.K.',
  kari: 'Kari',
  ai: 'Ai',
  mako: 'Mako',
}

const starterGroups: Names = {
  adventure: 'Adventure',
  adventure02: 'Adventure 02',
  tamers: 'Tamers',
  light: 'Luz',
  impmon: 'Impmon',
}

const chips: Names = {
  'chip-fire': 'Chip de Fogo',
  'chip-ice': 'Chip de Gelo',
  'chip-physical': 'Chip de Físico',
  'chip-earth': 'Chip de Terra',
  'chip-wind': 'Chip de Vento',
  'chip-steel': 'Chip de Aço',
  'chip-light': 'Chip de Luz',
  'chip-thunder': 'Chip de Trovão',
  'chip-darkness': 'Chip de Trevas',
}

/** Every user-facing string, in pt-BR. */
export const texts = {
  gameTitle: 'Digimon Masters Idle',
  fanProject: 'Projeto de fã',
  area: 'Ilha File',
  hub: 'Hub',
  species,
  maps,
  tamers,
  starterGroups,
  chips,
} as const
