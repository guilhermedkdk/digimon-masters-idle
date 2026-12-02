/**
 * The id of each species in assets/shared/especies.json and assets/img, where it differs from
 * the content id: the data swapped some ids (docs/DECISIONS.md).
 */
export const speciesArt: Readonly<Record<string, string>> = {
  stingmon: 'dinohumon',
  jewelbeemon: 'stingmon',
  gargomon: 'galgomon',
}

/**
 * The sprite sheet of each Tamer in assets/img/tamer. Davis, Ken, Ai and Mako have none of
 * their own and use a generic one until the art arrives (docs/SPEC.md, Lacunas).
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
  ai: 'starter_female_1',
  mako: 'starter_male_1',
}
