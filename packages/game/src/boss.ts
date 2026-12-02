import {
  BOSS_COOLDOWN_MS,
  BOSS_DATA,
  BOSS_REWARD_MULTIPLIER,
  bitsPerEnemy,
  experiencePerEnemy,
} from './balance'
import { simulateBattle } from './battle'
import { gainExperience } from './progression'
import { growth } from './stats'
import type { BattleLog, Combatant, Digimon, TamerState, Team, World } from './types'

/** What a boss attempt did, or why it could not start. */
export type BossResult =
  | { kind: 'refused'; reason: 'noBoss' | 'cooldown' | 'noTeam' }
  | {
      kind: 'fought'
      log: BattleLog
      victory: boolean
      team: Digimon[]
      tamer: TamerState
      data: Record<string, number>
      bits: number
    }

function toTeam(combatants: Combatant[]): Team | null {
  const [first, second, third] = combatants
  if (!first) return null
  if (!second) return [first]
  if (!third) return [first, second]
  return [first, second, third]
}

/**
 * The player-started battle against a map's boss, with the energy bar and skills on. The team
 * enters at full HP and losing costs only the attempt. A victory pays Data of the boss's line,
 * experience and bits, and starts the cooldown counted from `lastWinAt`.
 */
export function fightBoss(input: {
  team: readonly Digimon[]
  tamer: TamerState
  map: string
  world: World
  lastWinAt: number | null
  now: number
  /** The team slots in the order their skills run (C16); field order when omitted. */
  skillOrder?: readonly (1 | 2 | 3)[]
}): BossResult {
  const { world } = input
  const boss = world.maps.find((map) => map.id === input.map)?.boss
  if (!boss) return { kind: 'refused', reason: 'noBoss' }
  if (input.lastWinAt !== null && input.now < input.lastWinAt + BOSS_COOLDOWN_MS) {
    return { kind: 'refused', reason: 'cooldown' }
  }
  const sheetOf = (id: string) => {
    const species = world.species[id]
    if (!species) throw new Error(`Unknown species ${id}`)
    return species
  }
  const allies = toTeam(
    input.team.map((digimon) => ({
      sheet: sheetOf(digimon.species),
      level: digimon.level,
      size: digimon.size,
    })),
  )
  if (!allies) return { kind: 'refused', reason: 'noTeam' }

  const passive = world.tamers[input.tamer.id]?.passive
  const log = simulateBattle({
    mode: 'boss',
    allies,
    enemies: [{ sheet: sheetOf(boss.species), level: boss.level, size: 100 }],
    ...(passive ? { tamer: passive } : {}),
    ...(input.skillOrder ? { skillOrder: input.skillOrder } : {}),
  })
  const victory = log.outcome === 'victory'
  if (!victory) {
    return {
      kind: 'fought',
      log,
      victory,
      team: [...input.team],
      tamer: input.tamer,
      data: {},
      bits: 0,
    }
  }

  const bossGrowth = growth(boss.level)
  const experience = BOSS_REWARD_MULTIPLIER * experiencePerEnemy(bossGrowth)
  return {
    kind: 'fought',
    log,
    victory,
    team: input.team.map((digimon, index) =>
      (log.end.allies[index] ?? 0) > 0 ? gainExperience(digimon, experience) : digimon,
    ),
    tamer: gainExperience(input.tamer, experience),
    data: { [sheetOf(boss.species).line]: BOSS_DATA },
    bits: BOSS_REWARD_MULTIPLIER * bitsPerEnemy(bossGrowth),
  }
}
