import { experienceToNext } from './balance'
import type { MapDef, Milestone } from './types'

/**
 * The maps an account can farm, in world order: a map opens once the boss it depends on has
 * fallen and the account's highest Tamer level reaches the map's requirement.
 */
export function openMaps(input: {
  maps: readonly MapDef[]
  bossesDefeated: readonly string[]
  tamerLevel: number
}): string[] {
  return input.maps
    .filter(({ unlock }) => {
      const bossDown =
        unlock.afterBossOf === null || input.bossesDefeated.includes(unlock.afterBossOf)
      return bossDown && input.tamerLevel >= unlock.tamerLevel
    })
    .map(({ id }) => id)
}

// Adds experience and rolls levels over; several levels can come from one gain.
export function gainExperience<T extends { level: number; xp: number }>(
  holder: T,
  amount: number,
): T {
  let { level, xp } = holder
  xp += amount
  while (xp >= experienceToNext(level)) {
    xp -= experienceToNext(level)
    level += 1
  }
  return { ...holder, level, xp }
}

/** The milestones of a track that the level has reached and nobody has claimed yet (PROG5). */
export function openMilestones(input: {
  track: readonly Milestone[]
  level: number
  claimed: readonly number[]
}): Milestone[] {
  return input.track.filter(
    (milestone) => milestone.level <= input.level && !input.claimed.includes(milestone.level),
  )
}
