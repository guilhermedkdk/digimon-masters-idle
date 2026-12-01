/** A Digimon's evolution stage in the MVP. */
export type Stage = 'rookie' | 'champion' | 'ultimate'

/** The franchise type that changes damage between an attacker and a target. */
export type Affinity = 'vaccine' | 'data' | 'virus' | 'free'

/** The four combat stats. */
export type StatName = 'hp' | 'atk' | 'ski' | 'def'

/** One number per combat stat. */
export type Stats = Record<StatName, number>
