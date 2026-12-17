import {
  cumulativeExperience,
  DIGIMON_EXPERIENCE_CAP,
  experienceToNext,
  MAX_DIGIMON_LEVEL,
} from './balance'
import type { MapDef, Milestone } from './types'

/**
 * The maps an account can farm, in world order: each opens at its account level (PVE20). No boss
 * victory is needed, the responsible's reading until the game design answers (DEV-38).
 */
export function openMaps(input: { maps: readonly MapDef[]; accountLevel: number }): string[] {
  return input.maps
    .filter(({ unlock }) => input.accountLevel >= unlock.accountLevel)
    .map(({ id }) => id)
}

// Adds experience and rolls levels over, the excess kept; several levels can come from one gain
// (XP5). Experience holds two decimals (XP10), so each sum is snapped to hundredths.
export function gainExperience<T extends { level: number; xp: number }>(
  holder: T,
  amount: number,
): T {
  let { level } = holder
  let cents = Math.round((holder.xp + amount) * 100)
  while (cents >= experienceToNext(level) * 100) {
    cents -= experienceToNext(level) * 100
    level += 1
  }
  return { ...holder, level, xp: cents / 100 }
}

/**
 * A Digimon's gainExperience: progression stops at level 100, and every point past C(100), the
 * last credit's share included, goes whole to the reserve (XP3, XP5).
 */
export function gainDigimonExperience<T extends { level: number; xp: number; reserve: number }>(
  holder: T,
  amount: number,
): T {
  const cents =
    Math.round((cumulativeExperience(holder.level) + holder.xp + amount) * 100) -
    DIGIMON_EXPERIENCE_CAP * 100
  if (cents < 0) return gainExperience(holder, amount)
  const reserve = (Math.round(holder.reserve * 100) + cents) / 100
  return { ...holder, level: MAX_DIGIMON_LEVEL, xp: 0, reserve }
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
