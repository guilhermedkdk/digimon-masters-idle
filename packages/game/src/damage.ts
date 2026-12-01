import {
  AFFINITY_ADVANTAGE,
  FREE_ADVANTAGE,
  MITIGATION_CAP,
  MITIGATION_DEFENSE_EXPONENT,
  MITIGATION_K0,
  MITIGATION_LEVEL_GAP_EXPONENT,
} from './balance'
import { growth } from './stats'
import type { Affinity } from './types'

// Each conventional affinity beats the next one: Vaccine > Virus > Data > Vaccine.
const BEATS = { vaccine: 'virus', virus: 'data', data: 'vaccine' } as const

/**
 * The damage multiplier of one attacker against one target (GDD 12.26). Free attacks the
 * conventional three with an advantage, and every attack on Free is neutral.
 */
export function affinity(input: { attacker: Affinity; target: Affinity }): number {
  const { attacker, target } = input
  if (target === 'free') return 1
  if (attacker === 'free') return FREE_ADVANTAGE
  if (BEATS[attacker] === target) return AFFINITY_ADVANTAGE
  if (BEATS[target] === attacker) return 1 / AFFINITY_ADVANTAGE
  return 1
}

/**
 * The fraction of damage the defender's DEF removes, from 0 up to (never reaching) 0.9.
 * Levels matter: an attacker above the defender faces a larger K_D (formulas 1, M2).
 */
export function mitigation(input: {
  defense: number
  attackerLevel: number
  defenderLevel: number
}): number {
  const defenderGrowth = growth(input.defenderLevel)
  const k =
    MITIGATION_K0 *
    defenderGrowth ** MITIGATION_DEFENSE_EXPONENT *
    (growth(input.attackerLevel) / defenderGrowth) ** MITIGATION_LEVEL_GAP_EXPONENT
  const defense = Math.max(0, input.defense)
  return (MITIGATION_CAP * defense) / (k + defense)
}
