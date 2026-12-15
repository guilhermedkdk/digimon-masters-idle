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
 * The element and the subspecies of each form. Structural only: no rule reads them, so they live
 * here and not in the engine.
 *
 * PROVISIONAL (docs/SPEC.md, Lacunas; DEV-51): GDD 1.5 approves the table of the 64 forms but its
 * annex never reached the repository. Each entry comes from `elemento` and `tipo` of
 * assets/shared/especies.json, with the seven decisions of GDD 4.2 (CLASS01 to CLASS07) on top.
 * Where the raw type had no place among the ten subspecies, the choice is ours and marked.
 */
export const classification: Readonly<Record<string, Classification>> = {
  agumon: of('fire', 'dragon'),
  greymon: of('fire', 'dragon'),
  // CLASS07.
  metalgreymon: of('fire', 'dragon'),
  gabumon: of('fire', 'beast'),
  garurumon: of('ice', 'beast'),
  // CLASS01.
  weregarurumon: of('ice', 'beast'),
  // CLASS01: the whole Black line is Darkness.
  gabumonblack: of('darkness', 'beast'),
  garurumonblack: of('darkness', 'beast'),
  weregarurumonblack: of('darkness', 'beast'),
  veemon: of('neutral', 'dragon'),
  exveemon: of('neutral', 'dragon'),
  paildramon: of('neutral', 'dragon'),
  wormmon: of('earth', 'insect'),
  // Ours: the raw data keeps Stingmon under another species' type.
  stingmon: of('wind', 'insect'),
  guilmon: of('fire', 'dragon'),
  growlmon: of('fire', 'dragon'),
  // CLASS07.
  wargrowlmon: of('fire', 'dragon'),
  terriermon: of('wind', 'beast'),
  gargomon: of('steel', 'beast'),
  // CLASS03.
  rapidmon: of('steel', 'beast'),
  // CLASS02: the angels are Celestial; Patamon, Salamon and Gatomon stay Beast.
  patamon: of('wind', 'beast'),
  angemon: of('light', 'celestial'),
  magnaangemon: of('light', 'celestial'),
  salamon: of('light', 'beast'),
  gatomon: of('light', 'beast'),
  angewomon: of('light', 'celestial'),
  tentomon: of('lightning', 'insect'),
  kabuterimon: of('lightning', 'insect'),
  megakabuterimon: of('lightning', 'insect'),
  palmon: of('wood', 'plant'),
  togemon: of('wood', 'plant'),
  lillymon: of('wood', 'plant'),
  betamon: of('water', 'aquatic'),
  seadramon: of('water', 'aquatic'),
  // CLASS04.
  megaseadramon: of('lightning', 'aquatic'),
  impmon: of('darkness', 'devil'),
  devimon: of('darkness', 'devil'),
  mephistomon: of('darkness', 'devil'),
  // Ours: the raw type is "Lesser"; Beast follows the line's Etemon.
  goblimon: of('neutral', 'beast'),
  ogremon: of('neutral', 'beast'),
  // CLASS05.
  etemon: of('darkness', 'beast'),
  gotsumon: of('earth', 'rock'),
  golemon: of('earth', 'rock'),
  // CLASS06.
  gogmamon: of('earth', 'rock'),
  icemon: of('ice', 'rock'),
  // Ours: the raw data keeps Meteormon under Insekimon's insect type.
  meteormon: of('earth', 'rock'),
  hawkmon: of('wind', 'bird'),
  aquilamon: of('wind', 'bird'),
  garudamon: of('wind', 'bird'),
  // Ours: the raw type is "Holy", which could also read as Celestial.
  silphymon: of('wind', 'bird'),
  // Ours: the raw types of this line are another species' leftover and "Lesser".
  monodramon: of('neutral', 'dragon'),
  strikedramon: of('fire', 'dragon'),
  cyberdramon: of('steel', 'dragon'),
  dracomon: of('earth', 'dragon'),
  coredramonblue: of('wind', 'dragon'),
  // Ours: the raw type is "Lesser".
  coredramongreen: of('neutral', 'dragon'),
  wingdramon: of('wind', 'dragon'),
  groundramon: of('lightning', 'dragon'),
  gomamon: of('water', 'aquatic'),
  ikkakumon: of('ice', 'aquatic'),
  zudomon: of('ice', 'aquatic'),
  gaomon: of('neutral', 'beast'),
  gaogamon: of('wind', 'beast'),
  machgaogamon: of('wind', 'beast'),
}
