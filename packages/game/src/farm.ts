import {
  BOSS_CHIP_CHANCE,
  BOSS_DATA,
  BOSS_MEAN_INTERVAL_MS,
  BOSS_REWARD_MULTIPLIER,
  bitsPerEnemy,
  CHIP_CHANCE,
  DATA_PER_VICTORY,
  experiencePerEnemy,
  OFFLINE_CAP_MS,
  POTION_HEAL,
  PROTECTION_CHANCE,
  REST_MS,
} from './balance'
import { simulateBattle } from './battle'
import { gainExperience } from './progression'
import { createRandom, type Random } from './random'
import { growth, maxHp } from './stats'
import type {
  BattleLog,
  BattleMode,
  Combatant,
  Farm,
  FarmMember,
  MapDef,
  Passive,
  Settlement,
  SpeciesDef,
  Team,
  World,
} from './types'

function speciesOf(world: World, id: string): SpeciesDef {
  const species = world.species[id]
  if (!species) throw new Error(`Unknown species ${id}`)
  return species
}

function mapOf(world: World, id: string): MapDef {
  const map = world.maps.find((each) => each.id === id)
  if (!map) throw new Error(`Unknown map ${id}`)
  return map
}

function toTeam(combatants: Combatant[]): Team | null {
  const [first, second, third] = combatants
  if (!first) return null
  if (!second) return [first]
  if (!third) return [first, second]
  return [first, second, third]
}

// Rebuilds the one-to-three tuple after the members were copied and changed.
function toFarmTeam(members: FarmMember[]): Farm['team'] {
  const [first, second, third] = members
  if (!first) throw new Error('A farm team needs at least one member')
  if (!second) return [first]
  if (!third) return [first, second]
  return [first, second, third]
}

function fullHp(world: World, member: FarmMember): number {
  const { species, level, size } = member.digimon
  return maxHp({ sheet: speciesOf(world, species), level, size })
}

function add(counts: Record<string, number>, key: string, amount: number) {
  counts[key] = (counts[key] ?? 0) + amount
}

// When the map's boss shows up: an exponential wait in farm time from the next battle, so it can
// come at any moment (B2). Null on a map without a boss and while the farm is stopped.
function bossTime(
  farm: Pick<Farm, 'nextBossAt' | 'nextBattleAt' | 'battleIndex' | 'status'>,
  map: MapDef,
  seed: string,
): number | null {
  if (!map.boss || farm.status !== 'farming') return null
  if (farm.nextBossAt !== null) return farm.nextBossAt
  const draw = createRandom(`${seed}:boss:${farm.battleIndex}`).next()
  return farm.nextBattleAt + Math.round(-BOSS_MEAN_INTERVAL_MS * Math.log(1 - draw))
}

// One farm battle: the living members against the boss when it is due, or else an enemy drawn
// from the seed and the battle index. The generator comes back positioned after the enemy draws,
// for the drops of a victory.
function farmBattle(input: {
  world: World
  map: MapDef
  farm: { team: readonly FarmMember[] } & Pick<Farm, 'skillOrder' | 'nextBattleAt'>
  bossAt: number | null
  passive: Passive | undefined
  seed: string
  index: number
}) {
  const slots = input.farm.team.flatMap((member, index) => (member.hp > 0 ? [index + 1] : []))
  const fighters = input.farm.team.filter((member) => member.hp > 0)
  const allies = toTeam(
    fighters.map(({ digimon, hp }) => ({
      sheet: speciesOf(input.world, digimon.species),
      level: digimon.level,
      size: digimon.size,
      hp,
    })),
  )
  if (!allies) return null
  const random = createRandom(`${input.seed}:${input.index}`)
  const tamer = input.passive ? { tamer: input.passive } : {}
  const { boss } = input.map
  if (boss && input.bossAt !== null && input.farm.nextBattleAt >= input.bossAt) {
    // The order counts team slots; on the field the living are renumbered from 1.
    const skillOrder = input.farm.skillOrder
      .filter((slot) => slots.includes(slot))
      .map((slot) => (slots.indexOf(slot) + 1) as 1 | 2 | 3)
    const log = simulateBattle({
      mode: 'boss',
      allies,
      enemies: [{ sheet: speciesOf(input.world, boss.species), level: boss.level, size: 100 }],
      ...tamer,
      skillOrder,
    })
    return { mode: 'boss' as const, fighters, random, enemy: boss, log }
  }
  const species = input.map.enemies[random.integer(0, input.map.enemies.length - 1)] ?? ''
  const level = random.integer(input.map.levels.min, input.map.levels.max)
  const log = simulateBattle({
    mode: 'farm',
    allies,
    enemies: [{ sheet: speciesOf(input.world, species), level, size: 100 }],
    ...tamer,
  })
  return { mode: 'farm' as const, fighters, random, enemy: { species, level }, log }
}

/** The battle the farm is fighting now, as the next settlement will apply it; null when stopped. */
export function nextFarmBattle(input: { farm: Farm; world: World; seed: string }): {
  mode: BattleMode
  startsAt: number
  index: number
  enemy: { species: string; level: number }
  log: BattleLog
} | null {
  if (input.farm.status !== 'farming') return null
  const map = mapOf(input.world, input.farm.map)
  const battle = farmBattle({
    world: input.world,
    map,
    farm: input.farm,
    bossAt: bossTime(input.farm, map, input.seed),
    passive: input.world.tamers[input.farm.tamer.id]?.passive,
    seed: input.seed,
    index: input.farm.battleIndex,
  })
  if (!battle) return null
  return {
    mode: battle.mode,
    startsAt: input.farm.nextBattleAt,
    index: input.farm.battleIndex,
    enemy: battle.enemy,
    log: battle.log,
  }
}

/**
 * Computes everything the farm earned since the last settlement: the battles that ended by
 * `now`, counting at most the offline cap. A battle still running at `now` is left out and
 * replays identically next time, because each battle's draws come from `seed` and its index.
 * The map's boss takes the battle when its time comes, and the farm goes on after it. When the
 * whole team falls, it returns to the Hub at full HP and the farm stops.
 */
export function settleFarm(input: {
  farm: Farm
  now: number
  world: World
  seed: string
}): Settlement {
  const { world } = input
  const map = mapOf(world, input.farm.map)
  const passive = world.tamers[input.farm.tamer.id]?.passive
  const cutoff = Math.min(input.now, input.farm.lastSettledAt + OFFLINE_CAP_MS)

  const team: FarmMember[] = input.farm.team.map((member) => ({ ...member }))
  let tamer = { ...input.farm.tamer }
  let { nextBattleAt, battleIndex, potions, status } = input.farm
  let nextBossAt = bossTime(input.farm, map, input.seed)
  const report: Omit<Settlement, 'farm'> = {
    victories: 0,
    bossVictories: 0,
    defeated: false,
    bits: 0,
    data: {},
    chips: {},
    protections: 0,
    potionsUsed: 0,
  }

  const backToHub = () => {
    status = 'stopped'
    nextBossAt = null
    for (const member of team) member.hp = fullHp(world, member)
  }
  const dropChip = (random: Random) => {
    const chip = world.chips[random.integer(0, world.chips.length - 1)]
    if (chip) add(report.chips, chip, 1)
  }

  while (status === 'farming' && nextBattleAt < cutoff) {
    const battle = farmBattle({
      world,
      map,
      farm: { team, skillOrder: input.farm.skillOrder, nextBattleAt },
      bossAt: nextBossAt,
      passive,
      seed: input.seed,
      index: battleIndex,
    })
    if (!battle) {
      backToHub()
      break
    }
    const { fighters, random, log } = battle
    const endsAt = nextBattleAt + log.endMs
    if (endsAt > cutoff) break

    battleIndex += 1
    fighters.forEach((member, index) => {
      member.hp = log.end.allies[index] ?? 0
    })
    if (log.outcome === 'defeat') {
      report.defeated = true
      backToHub()
      break
    }

    // An impasse earns nothing (provisional, DEV-05) and the farm moves on to the next battle.
    if (log.outcome === 'victory') {
      const boss = battle.mode === 'boss'
      const enemyGrowth = growth(battle.enemy.level)
      const worth = boss ? BOSS_REWARD_MULTIPLIER : 1
      const experience = worth * experiencePerEnemy(enemyGrowth)
      for (const member of fighters) {
        if (member.hp > 0) member.digimon = gainExperience(member.digimon, experience)
      }
      tamer = gainExperience(tamer, experience)
      report.bits += worth * bitsPerEnemy(enemyGrowth)
      const line = speciesOf(world, battle.enemy.species).line
      if (boss) {
        report.bossVictories += 1
        add(report.data, line, BOSS_DATA)
        if (random.integer(1, 1000) <= BOSS_CHIP_CHANCE) dropChip(random)
      } else {
        report.victories += 1
        if (map.reward === 'data') {
          add(report.data, line, DATA_PER_VICTORY)
        } else {
          if (random.integer(1, 1000) <= CHIP_CHANCE) dropChip(random)
          if (random.integer(1, 1000) <= PROTECTION_CHANCE) report.protections += 1
        }
      }
    }

    // Between battles, each member under the threshold drinks one potion.
    for (const member of team) {
      const full = fullHp(world, member)
      if (member.hp <= 0 || member.hp >= input.farm.potionThreshold * full || potions <= 0) {
        continue
      }
      member.hp = Math.min(full, member.hp + Math.round(POTION_HEAL * full))
      potions -= 1
      report.potionsUsed += 1
    }
    nextBattleAt = endsAt + REST_MS
    if (battle.mode === 'boss') {
      nextBossAt = bossTime(
        { nextBossAt: null, nextBattleAt, battleIndex, status },
        map,
        input.seed,
      )
    }
  }

  // Time beyond the offline cap is lost: the next battle starts now, and the boss still waits the
  // farm time it had left.
  if (status === 'farming' && cutoff < input.now && nextBattleAt < input.now) {
    if (nextBossAt !== null) nextBossAt += input.now - nextBattleAt
    nextBattleAt = input.now
  }

  return {
    ...report,
    farm: {
      ...input.farm,
      team: toFarmTeam(team),
      tamer,
      potions,
      lastSettledAt: input.now,
      nextBattleAt,
      battleIndex,
      nextBossAt,
      status,
    },
  }
}
