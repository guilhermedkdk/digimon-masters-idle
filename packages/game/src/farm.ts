import {
  BOSS_CHIP_CHANCE,
  BOSS_DNA,
  BOSS_MEAN_INTERVAL_MS,
  BOSS_REWARD_MULTIPLIER,
  bitsPerEnemy,
  CHIP_CHANCE,
  DAY_MS,
  DAY_START_MS,
  DNA_CHANCE,
  DROP_SCALE,
  experiencePerEnemy,
  OFFLINE_QUOTA_MS,
  OFFLINE_REWARD,
  POTION_MS,
  POTIONS,
  PROTECTION_CHANCE,
  REST_MS,
  SETTLEMENT_LOOKBACK_MS,
} from './balance'
import { simulateBattle } from './battle'
import { gainExperience } from './progression'
import { createRandom, type Random } from './random'
import { growth, maxHp } from './stats'
import type {
  BattleLog,
  BattleMode,
  BossMember,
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
  if (amount === 0) return
  counts[key] = (counts[key] ?? 0) + amount
}

// When the map's boss shows up: an exponential wait in farm time from the next battle, so it can
// come at any moment (B2). Null on a map without a boss and while the farm is stopped.
function bossTime(
  farm: Pick<Farm, 'nextBossAt' | 'nextBattleAt' | 'battleIndex' | 'status'>,
  map: MapDef,
  seed: string,
): number | null {
  if (!map.boss?.length || farm.status !== 'farming') return null
  if (farm.nextBossAt !== null) return farm.nextBossAt
  const draw = createRandom(`${seed}:boss:${farm.battleIndex}`).next()
  return farm.nextBattleAt + Math.round(-BOSS_MEAN_INTERVAL_MS * Math.log(1 - draw))
}

/** The server day an instant belongs to; the offline quota renews when it turns (PROG18). */
export function serverDay(at: number): number {
  return Math.floor((at - DAY_START_MS) / DAY_MS)
}

const dayStart = (day: number) => day * DAY_MS + DAY_START_MS

// One farm battle: the living members against the boss when it is due and the farm is online, or
// else an enemy drawn from the seed and the battle index. The generator comes back positioned
// after the enemy draws, for the drops of a victory.
function farmBattle(input: {
  world: World
  map: MapDef
  farm: { team: readonly FarmMember[] } & Pick<Farm, 'skillOrder' | 'nextBattleAt'>
  bossAt: number | null
  online: boolean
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
  const boss = input.map.boss
  if (
    boss?.length &&
    input.online &&
    input.bossAt !== null &&
    input.farm.nextBattleAt >= input.bossAt
  ) {
    // The order counts team slots; on the field the living are renumbered from 1.
    const skillOrder = input.farm.skillOrder
      .filter((slot) => slots.includes(slot))
      .map((slot) => (slots.indexOf(slot) + 1) as 1 | 2 | 3)
    const enemies = toTeam(
      boss.map((member) => ({
        sheet: speciesOf(input.world, member.species),
        level: member.level,
        size: member.size,
      })),
    )
    if (!enemies) throw new Error(`Map ${input.map.id} has an empty boss`)
    const log = simulateBattle({ mode: 'boss', allies, enemies, ...tamer, skillOrder })
    return { mode: 'boss' as const, fighters, random, enemies: boss, log }
  }
  const species = input.map.enemies[random.integer(0, input.map.enemies.length - 1)] ?? ''
  const level = random.integer(input.map.levels.min, input.map.levels.max)
  const log = simulateBattle({
    mode: 'farm',
    allies,
    enemies: [{ sheet: speciesOf(input.world, species), level, size: 100 }],
    ...tamer,
  })
  const enemies: BossMember[] = [{ species, level, size: 100 }]
  return { mode: 'farm' as const, fighters, random, enemies, log }
}

/**
 * The battle the farm is fighting now, as the next settlement will apply it; null when stopped.
 * The player watching it is online, so the boss can show up.
 */
export function nextFarmBattle(input: { farm: Farm; world: World; seed: string }): {
  mode: BattleMode
  startsAt: number
  index: number
  enemies: readonly BossMember[]
  log: BattleLog
} | null {
  if (input.farm.status !== 'farming') return null
  const map = mapOf(input.world, input.farm.map)
  const battle = farmBattle({
    world: input.world,
    map,
    farm: input.farm,
    bossAt: bossTime(input.farm, map, input.seed),
    online: true,
    passive: input.world.tamers[input.farm.tamer.id]?.passive,
    seed: input.seed,
    index: input.farm.battleIndex,
  })
  if (!battle) return null
  return {
    mode: battle.mode,
    startsAt: input.farm.nextBattleAt,
    index: input.farm.battleIndex,
    enemies: battle.enemies,
    log: battle.log,
  }
}

/**
 * Computes everything the farm earned since the last settlement: the battles that ended by `now`.
 * A battle still running at `now` is left out and replays identically next time, because each
 * battle's draws come from `seed` and its index.
 *
 * A battle that starts after `onlineUntil` is offline: it pays half, meets no boss and spends the
 * daily quota, after which the farm waits for the next server day (PROG12 to PROG18). The map's
 * boss takes an online battle when its time comes, and the farm goes on after it. When the whole
 * team falls, it returns to the Hub at full HP and the farm stops.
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

  const team: FarmMember[] = input.farm.team.map((member) => ({ ...member }))
  let tamer = { ...input.farm.tamer }
  let account = { ...input.farm.account }
  let stock = input.farm.potion.stock
  let offline = { ...input.farm.offline }
  let { nextBattleAt, battleIndex, status } = input.farm
  let nextBossAt = bossTime(input.farm, map, input.seed)
  // Farm time older than the lookback is lost, and the boss waits the same farm time.
  const oldest = input.now - SETTLEMENT_LOOKBACK_MS
  if (status === 'farming' && nextBattleAt < oldest) {
    if (nextBossAt !== null) nextBossAt += oldest - nextBattleAt
    nextBattleAt = oldest
  }
  const report: Omit<Settlement, 'farm'> = {
    victories: 0,
    bossVictories: 0,
    defeated: false,
    bits: 0,
    dna: {},
    chips: {},
    protections: 0,
    potionsUsed: 0,
    offlineMs: 0,
  }

  // Offline rewards pay half; the fractions add up inside the settlement instead of being lost per
  // battle (provisional, DEV-17).
  const carried = new Map<string, number>()
  const pay = (key: string, amount: number, factor: number) => {
    if (factor === 1) return amount
    const total = (carried.get(key) ?? 0) + amount * factor
    const whole = Math.floor(total)
    carried.set(key, total - whole)
    return whole
  }
  const spendOffline = (online: boolean, from: number, until: number) => {
    if (online) return
    offline.usedMs += until - from
    report.offlineMs += until - from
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

  while (status === 'farming' && nextBattleAt < input.now) {
    const online = nextBattleAt < input.farm.onlineUntil
    if (!online) {
      const day = serverDay(nextBattleAt)
      if (day !== offline.day) offline = { day, usedMs: 0 }
      if (offline.usedMs >= OFFLINE_QUOTA_MS) {
        // Out of quota, the farm waits for the next day, and the boss waits the same farm time.
        const resume = Math.min(dayStart(day + 1), input.now)
        if (nextBossAt !== null) nextBossAt += resume - nextBattleAt
        nextBattleAt = resume
        continue
      }
    }
    const battle = farmBattle({
      world,
      map,
      farm: { team, skillOrder: input.farm.skillOrder, nextBattleAt },
      bossAt: nextBossAt,
      online,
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
    if (endsAt > input.now) break

    battleIndex += 1
    fighters.forEach((member, index) => {
      member.hp = log.end.allies[index] ?? 0
    })
    if (log.outcome === 'defeat') {
      spendOffline(online, nextBattleAt, endsAt)
      report.defeated = true
      backToHub()
      break
    }

    // An impasse earns nothing (provisional, DEV-05) and the farm moves on to the next battle.
    if (log.outcome === 'victory') {
      const boss = battle.mode === 'boss'
      const factor = online ? 1 : OFFLINE_REWARD
      const keep = () => online || random.next() < OFFLINE_REWARD
      const worth = boss ? BOSS_REWARD_MULTIPLIER : 1
      // Each standing member earns the whole reward; the Tamer and the account earn it once per
      // member (XP9, GDD 12.46). Bits and DNA come once per enemy (ECO14).
      const eligible = fighters.filter((member) => member.hp > 0)
      for (const enemy of battle.enemies) {
        const enemyGrowth = growth(enemy.level)
        const experience = worth * experiencePerEnemy(enemyGrowth)
        for (const member of eligible) {
          const amount = pay(`xp:${team.indexOf(member)}`, experience, factor)
          member.digimon = gainExperience(member.digimon, amount)
        }
        tamer = gainExperience(tamer, pay('tamer', eligible.length * experience, factor))
        account = gainExperience(account, pay('account', eligible.length * experience, factor))
        report.bits += pay('bits', worth * bitsPerEnemy(enemyGrowth), factor)
        const line = speciesOf(world, enemy.species).line
        const drops = boss ? BOSS_REWARD_MULTIPLIER : 1
        const hit = (chance: number) => random.integer(1, DROP_SCALE) <= chance
        if (map.reward === 'dna') {
          const found = boss ? BOSS_DNA : hit(DNA_CHANCE) ? 1 : 0
          add(report.dna, line, pay(`dna:${line}`, found, factor))
          if (boss && hit(BOSS_CHIP_CHANCE) && keep()) dropChip(random)
        } else {
          for (let roll = 0; roll < drops; roll++) {
            if (hit(CHIP_CHANCE) && keep()) dropChip(random)
            if (hit(PROTECTION_CHANCE) && keep()) report.protections += 1
          }
        }
      }
      if (boss) report.bossVictories += 1
      else report.victories += 1
    }

    // Between battles, every member under the threshold drinks one potion each turn, until it is
    // over the threshold or the stock runs out; the rest lasts as long as the longest sequence.
    let turns = 0
    if (input.farm.autoPotion) {
      const { heal, share } = POTIONS[input.farm.potion.kind]
      while (stock > 0) {
        const thirsty = team.filter(
          (member) =>
            member.hp > 0 && member.hp < input.farm.potionThreshold * fullHp(world, member),
        )
        if (!thirsty.length) break
        for (const member of thirsty) {
          if (stock <= 0) break
          const full = fullHp(world, member)
          member.hp = Math.min(full, member.hp + Math.round(heal + share * full))
          stock -= 1
          report.potionsUsed += 1
        }
        turns += 1
      }
    }
    const restEnds = endsAt + Math.max(REST_MS, turns * POTION_MS)
    spendOffline(online, nextBattleAt, restEnds)
    nextBattleAt = restEnds
    if (battle.mode === 'boss') {
      nextBossAt = bossTime(
        { nextBossAt: null, nextBattleAt, battleIndex, status },
        map,
        input.seed,
      )
    }
  }

  return {
    ...report,
    farm: {
      ...input.farm,
      team: toFarmTeam(team),
      tamer,
      account,
      potion: { ...input.farm.potion, stock },
      offline,
      lastSettledAt: input.now,
      nextBattleAt,
      battleIndex,
      nextBossAt,
      status,
    },
  }
}
