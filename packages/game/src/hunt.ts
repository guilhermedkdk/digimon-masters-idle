import {
  DROP_SCALE,
  HUNT_CHIP_ODDS,
  HUNT_LINK_MS,
  HUNT_PROTECTION_CHANCE,
  REST_MS,
} from './balance'
import { advancedBattle, drinkPotions, fullHp } from './farm'
import { createRandom, type Random } from './random'
import type {
  BattleLog,
  BossMember,
  Farm,
  FarmMember,
  Hunt,
  HuntDef,
  HuntResult,
  HuntSettlement,
  PotionKind,
  World,
} from './types'

function huntOf(world: World, id: string): HuntDef {
  const hunt = world.hunts.find((each) => each.id === id)
  if (!hunt) throw new Error(`Unknown Hunt ${id}`)
  return hunt
}

function toTeam(members: FarmMember[]): Farm['team'] {
  const [first, second, third] = members
  if (!first) throw new Error('A Hunt team needs at least one member')
  if (!second) return [first]
  if (!third) return [first, second]
  return [first, second, third]
}

/** The Hunts the account level opens: three Rookie at 15, three Champion at 60 (HUNT9). */
export function openHunts(input: { hunts: readonly HuntDef[]; accountLevel: number }): string[] {
  return input.hunts
    .filter(({ unlock }) => input.accountLevel >= unlock.accountLevel)
    .map(({ id }) => id)
}

/**
 * The entry of a Hunt: the fallen come back with 1 HP, then the team drinks toward full HP whatever
 * the usual threshold, the largest potion first and in field order. A short stock still lets the
 * team in (HUNT10, ECO10).
 */
export function prepareHunt(input: {
  team: readonly FarmMember[]
  potions: Record<PotionKind, number>
  world: World
}): { team: Farm['team']; potions: Record<PotionKind, number>; potionsUsed: number } {
  const team = input.team.map((member) => ({ ...member, hp: Math.max(1, member.hp) }))
  const potions = { ...input.potions }
  const potionsUsed = drinkPotions(input.world, team, potions, 1)
  return { team: toTeam(team), potions, potionsUsed }
}

function huntBattle(hunt: Hunt, world: World, seed: string, index: number) {
  const def = huntOf(world, hunt.hunt)
  return advancedBattle({
    world,
    team: hunt.team,
    skillOrder: hunt.skillOrder,
    enemies: def.boss,
    enemySkillOrder: def.skillOrder,
    passive: world.tamers[hunt.tamer]?.passive,
    seed: `${seed}:${index}:battle`,
  })
}

/** The Hunt battle being fought now, as the next settlement will apply it. */
export function nextHuntBattle(input: { hunt: Hunt; world: World; seed: string }): {
  startsAt: number
  index: number
  enemies: readonly BossMember[]
  log: BattleLog
} | null {
  const log = huntBattle(input.hunt, input.world, input.seed, input.hunt.battleIndex)
  if (!log) return null
  return {
    startsAt: input.hunt.nextBattleAt,
    index: input.hunt.battleIndex,
    enemies: huntOf(input.world, input.hunt.hunt).boss,
    log,
  }
}

function chipsFound(random: Random): number {
  let roll = random.integer(1, DROP_SCALE)
  for (const { amount, chance } of HUNT_CHIP_ODDS) {
    roll -= chance
    if (roll <= 0) return amount
  }
  return 1
}

/**
 * Settles the Hunt battles that ended by `now`, back to back with the farm's 2 s rest between
 * them. Each victory spends one ticket and rolls its chips and protection (HUNT8, HUNT11); a
 * battle still running replays identically next time, since its draws come from `seed` and its
 * index. The sequence ends at the target, the last ticket, a defeat or an impasse, and at a
 * disconnection: only a battle that ends within `HUNT_LINK_MS` of the last request counts
 * (provisional, DEV-46). At the end the team is back at full HP (HUNT10).
 */
export function settleHunt(input: {
  hunt: Hunt
  now: number
  world: World
  seed: string
}): HuntSettlement {
  const { world } = input
  const team: FarmMember[] = input.hunt.team.map((member) => ({ ...member }))
  const potions = { ...input.hunt.potions }
  let { tickets, victories, battleIndex, nextBattleAt } = input.hunt
  const linkUntil = input.hunt.lastSeenAt + HUNT_LINK_MS
  const counted = Math.min(input.now, linkUntil)
  const report = { victories: 0, chips: 0, protections: 0, potionsUsed: 0 }
  let ended: HuntSettlement['ended'] = null
  const end = (result: HuntResult, at: number) => {
    ended = { result, at }
    for (const member of team) member.hp = fullHp(world, member)
  }

  while (!ended && nextBattleAt < counted) {
    const log = huntBattle({ ...input.hunt, team: toTeam(team) }, world, input.seed, battleIndex)
    if (!log) {
      end('defeat', nextBattleAt)
      break
    }
    const endsAt = nextBattleAt + log.endMs
    if (endsAt > counted) break

    const fighters = team.filter((member) => member.hp > 0)
    fighters.forEach((member, index) => {
      member.hp = log.end.allies[index] ?? 0
    })
    if (log.outcome === 'defeat') {
      end('defeat', endsAt)
      break
    }
    if (log.outcome === 'impasse') {
      // Provisional (DEV-46): the sequence counts victories only, so a battle with no winner ends it.
      end('impasse', endsAt)
      break
    }
    const random = createRandom(`${input.seed}:${battleIndex}`)
    battleIndex += 1
    victories += 1
    tickets -= 1
    report.victories += 1
    report.chips += chipsFound(random)
    if (random.integer(1, DROP_SCALE) <= HUNT_PROTECTION_CHANCE) report.protections += 1
    if (input.hunt.target !== null && victories >= input.hunt.target) {
      end('target', endsAt)
      break
    }
    if (tickets < 1) {
      end('tickets', endsAt)
      break
    }
    // Between victories the HP carries over and the usual potions apply; the fallen stay out
    // (HUNT10; the simulator's convention, provisional DEV-46).
    if (input.hunt.autoPotion) {
      report.potionsUsed += drinkPotions(world, team, potions, input.hunt.potionThreshold)
    }
    nextBattleAt = endsAt + REST_MS
  }
  if (!ended && input.now > linkUntil) end('disconnected', linkUntil)

  return {
    ...report,
    ended,
    hunt: {
      ...input.hunt,
      team: toTeam(team),
      potions,
      tickets,
      victories,
      battleIndex,
      nextBattleAt,
    },
  }
}
