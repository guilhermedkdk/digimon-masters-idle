/** What a form is made of, apart from its affinity (GDD 4.2). */
export type Element =
  | 'fire'
  | 'light'
  | 'ice'
  | 'wind'
  | 'lightning'
  | 'earth'
  | 'water'
  | 'wood'
  | 'steel'
  | 'neutral'
  | 'darkness'

/** The kind of creature a form is (GDD 4.2). Celestial took Mutant's place. */
export type Subspecies =
  | 'aquatic'
  | 'devil'
  | 'insect'
  | 'celestial'
  | 'beast'
  | 'dragon'
  | 'plant'
  | 'rock'
  | 'bird'
  | 'fire'

export interface Classification {
  element: Element
  subspecies: Subspecies
}

const of = (element: Element, subspecies: Subspecies): Classification => ({ element, subspecies })

/**
 * The element and the subspecies of each form, from the registry the game design ratified in
 * GDD 1.5 (docs/game-design/DMI_Classificacao_Digimon.md). Structural only: no rule reads them, so
 * they live here and not in the engine (GDD 4.2, Direcionamento 1.6).
 */
export const classification: Readonly<Record<string, Classification>> = {
  agumon: of('fire', 'dragon'),
  greymon: of('fire', 'dragon'),
  // CLASS07.
  metalgreymon: of('fire', 'dragon'),
  gabumon: of('ice', 'beast'),
  garurumon: of('ice', 'beast'),
  // CLASS01.
  weregarurumon: of('ice', 'beast'),
  // CLASS01.
  gabumonblack: of('darkness', 'beast'),
  // CLASS01.
  garurumonblack: of('darkness', 'beast'),
  // CLASS01.
  weregarurumonblack: of('darkness', 'beast'),
  veemon: of('light', 'dragon'),
  exveemon: of('light', 'dragon'),
  paildramon: of('light', 'dragon'),
  wormmon: of('darkness', 'insect'),
  stingmon: of('darkness', 'insect'),
  guilmon: of('fire', 'dragon'),
  growlmon: of('fire', 'dragon'),
  // CLASS07.
  wargrowlmon: of('fire', 'dragon'),
  terriermon: of('wind', 'beast'),
  gargomon: of('wind', 'beast'),
  // CLASS03.
  rapidmon: of('steel', 'beast'),
  patamon: of('wind', 'beast'),
  // CLASS02.
  angemon: of('light', 'celestial'),
  // CLASS02.
  magnaangemon: of('light', 'celestial'),
  salamon: of('light', 'beast'),
  gatomon: of('light', 'beast'),
  // CLASS02.
  angewomon: of('light', 'celestial'),
  tentomon: of('lightning', 'insect'),
  kabuterimon: of('lightning', 'insect'),
  megakabuterimon: of('lightning', 'insect'),
  palmon: of('wood', 'plant'),
  togemon: of('wood', 'plant'),
  lillymon: of('wood', 'plant'),
  betamon: of('water', 'aquatic'),
  seadramon: of('ice', 'aquatic'),
  // CLASS04.
  megaseadramon: of('lightning', 'aquatic'),
  impmon: of('darkness', 'devil'),
  devimon: of('darkness', 'devil'),
  mephistomon: of('darkness', 'devil'),
  goblimon: of('darkness', 'devil'),
  ogremon: of('darkness', 'devil'),
  // CLASS05.
  etemon: of('darkness', 'beast'),
  gotsumon: of('earth', 'rock'),
  golemon: of('earth', 'rock'),
  // CLASS06.
  gogmamon: of('earth', 'rock'),
  icemon: of('ice', 'rock'),
  meteormon: of('earth', 'rock'),
  hawkmon: of('wind', 'bird'),
  aquilamon: of('wind', 'bird'),
  garudamon: of('fire', 'bird'),
  silphymon: of('wind', 'bird'),
  monodramon: of('wind', 'dragon'),
  strikedramon: of('fire', 'dragon'),
  cyberdramon: of('darkness', 'dragon'),
  dracomon: of('fire', 'dragon'),
  coredramonblue: of('fire', 'dragon'),
  coredramongreen: of('fire', 'dragon'),
  wingdramon: of('wind', 'dragon'),
  groundramon: of('earth', 'dragon'),
  gomamon: of('water', 'aquatic'),
  ikkakumon: of('water', 'aquatic'),
  zudomon: of('water', 'aquatic'),
  gaomon: of('wind', 'beast'),
  gaogamon: of('wind', 'beast'),
  machgaogamon: of('wind', 'beast'),
}
