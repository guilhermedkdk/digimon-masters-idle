import {
  alphaExperiencePerEnemy,
  BOSS_ABSENCE_MS,
  BOSS_CHANCE,
  BOSS_CYCLE_MS,
  BOSS_START_ENERGY,
  bitsPerEnemy,
  DAY_MS,
  DAY_START_MS,
  DNA_ODDS,
  DROP_SCALE,
  experiencePerEnemy,
  FARM_BOSS,
  OFFLINE_QUOTA_MS,
  OFFLINE_REWARD,
  OUT_OF_COMBAT_MS,
  POTIONS,
  REST_MS,
  SETTLEMENT_LOOKBACK_MS,
} from './balance'
import { simulateBattle } from './battle'
import { drawGrade } from './eggs'
import { gainDigimonExperience, gainExperience } from './progression'
import { createRandom, type Random } from './random'
import { maxHp } from './stats'
import type {
  BattleLog,
  BattleMode,
  BossMember,
  Combatant,
  Farm,
  FarmMember,
  MapDef,
  Passive,
  PotionKind,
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

/** A member's max HP at its level and size. */
export function fullHp(world: World, member: FarmMember): number {
  const { species, level, size } = member.digimon
  return maxHp({ sheet: speciesOf(world, species), level, size })
}

function add(counts: Record<string, number>, key: string, amount: number) {
  if (amount === 0) return
  counts[key] = (counts[key] ?? 0) + amount
}

// Whether the map's boss takes this battle: online, after a full cycle of farm time, on a 66%
// roll of the battle's own seed. Hit or miss, the roll starts a new cycle. Only Farm maps keep the
// clock (HUNT5).
/** Whether the map runs a boss clock: a Farm map with a boss does (HUNT5). */
export function hasBossClock(map: MapDef): boolean {
  return Boolean(map.boss?.length)
}

function bossRolls(clockMs: number, map: MapDef, online: boolean): boolean {
  return hasBossClock(map) && online && clockMs >= BOSS_CYCLE_MS
}

function bossShowsUp(index: number, seed: string): boolean {
  return createRandom(`${seed}:boss:${index}`).integer(1, DROP_SCALE) <= BOSS_CHANCE
}

/**
 * Whether the farm's battle at `battleIndex`, fought online, is the map's boss: the clock full and
 * the roll a hit (HUNT5). Leaving the map during that battle gives the boss up (B7.1).
 */
export function isBossBattle(input: {
  map: MapDef
  bossClockMs: number
  battleIndex: number
  seed: string
}): boolean {
  return bossRolls(input.bossClockMs, input.map, true) && bossShowsUp(input.battleIndex, input.seed)
}

/**
 * The first battle index from `from` on whose roll brings the boss, once the map's clock is full.
 * Moving the farm there summons the boss without waiting for the roll.
 */
export function bossBattleIndex(seed: string, from: number): number {
  let index = from
  while (!bossShowsUp(index, seed)) index += 1
  return index
}

/**
 * The farm sent out now with its boss due in `leadMs` of farming: the clock that far from full and
 * the battle index whose roll, when the clock fills, is a hit. The admin's way to watch the boss
 * come as it would, without waiting the whole cycle. Each candidate index is played out battle by
 * battle with the player online, the same steps the settlements will take.
 */
export function bossSoon(input: {
  farm: Farm
  world: World
  seed: string
  now: number
  leadMs: number
}): Farm {
  const { world, seed } = input
  const map = mapOf(world, input.farm.map)
  const start: Farm = {
    ...input.farm,
    status: 'farming',
    leftAt: null,
    nextBattleAt: input.now,
    bossClocks: { ...input.farm.bossClocks, [map.id]: BOSS_CYCLE_MS - input.leadMs },
  }
  const hits = (from: number) => {
    let farm: Farm = { ...start, battleIndex: from }
    for (let step = 0; step < 1_000; step++) {
      const battle = nextFarmBattle({ farm, world, seed })
      if (!battle) return false
      if ((farm.bossClocks[map.id] ?? 0) >= BOSS_CYCLE_MS) return battle.mode === 'boss'
      const at = battle.startsAt + battle.log.endMs
      farm = settleFarm({
        farm: { ...farm, lastSeenAt: at, onlineUntil: at + 1 },
        now: at,
        world,
        seed,
      }).farm
      if (farm.status !== 'farming') return false
    }
    return false
  }
  for (let from = input.farm.battleIndex + 1; from < input.farm.battleIndex + 64; from++) {
    if (hits(from)) return { ...start, battleIndex: from }
  }
  return { ...start, battleIndex: input.farm.battleIndex + 1 }
}

function dnaFound(random: Random): number {
  let roll = random.integer(1, DROP_SCALE)
  for (const { amount, chance } of DNA_ODDS) {
    roll -= chance
    if (roll <= 0) return amount
  }
  return 1
}

/** The server day an instant belongs to; the offline quota renews when it turns (PROG18). */
export function serverDay(at: number): number {
  return Math.floor((at - DAY_START_MS) / DAY_MS)
}

const dayStart = (day: number) => day * DAY_MS + DAY_START_MS

// The enemies of a common battle: how many by the map's weights, distinct species in a drawn
// formation, all at one level drawn from the map's range (PVE5, PVE6, PVE14, PVE20).
function commonEnemies(map: MapDef, hatched: boolean, random: Random): BossMember[] {
  const weights = map.encounters
    ? hatched
      ? map.encounters.afterHatch
      : map.encounters.beforeHatch
    : [1]
  let roll = random.integer(
    1,
    weights.reduce((sum, weight) => sum + weight, 0),
  )
  let count = 1
  for (const [index, weight] of weights.entries()) {
    roll -= weight
    if (roll <= 0) {
      count = index + 1
      break
    }
  }
  const level = random.integer(map.levels.min, map.levels.max)
  const pool = [...map.enemies]
  const enemies: BossMember[] = []
  while (enemies.length < count && pool.length) {
    const [species = ''] = pool.splice(random.integer(0, pool.length - 1), 1)
    enemies.push({ species, level, size: 100 })
  }
  return enemies
}

/**
 * A fight with skills against a set encounter, both bars starting at 60 (B1, B6): a Farm boss or a
 * Hunt. Only the living members fight; null when none is left.
 */
export function advancedBattle(input: {
  world: World
  team: readonly FarmMember[]
  skillOrder: readonly (1 | 2 | 3)[]
  enemies: readonly BossMember[]
  enemySkillOrder?: readonly (1 | 2 | 3)[]
  passive: Passive | undefined
  seed: string
}): BattleLog | null {
  const slots = input.team.flatMap((member, index) => (member.hp > 0 ? [index + 1] : []))
  const allies = toTeam(allyCombatants(input.world, input.team))
  if (!allies) return null
  // The order counts team slots; on the field the living are renumbered from 1.
  const skillOrder = input.skillOrder
    .filter((slot) => slots.includes(slot))
    .map((slot) => (slots.indexOf(slot) + 1) as 1 | 2 | 3)
  const enemies = toTeam(
    input.enemies.map((member) => ({
      species: member.species,
      sheet: speciesOf(input.world, member.species),
      level: member.level,
      size: member.size,
    })),
  )
  if (!enemies) throw new Error('An encounter needs at least one enemy')
  return simulateBattle({
    mode: 'boss',
    allies,
    enemies,
    ...(input.passive ? { tamer: input.passive } : {}),
    skillOrder,
    startEnergy: BOSS_START_ENERGY,
    ...(input.enemySkillOrder ? { enemySkillOrder: input.enemySkillOrder } : {}),
    seed: input.seed,
  })
}

// The living members as fighters, in slot order.
function allyCombatants(world: World, team: readonly FarmMember[]): Combatant[] {
  return team
    .filter((member) => member.hp > 0)
    .map(({ digimon, hp }) => ({
      species: digimon.species,
      sheet: speciesOf(world, digimon.species),
      level: digimon.level,
      size: digimon.size,
      ...(digimon.origin ? { grade: digimon.origin.grade } : {}),
      hp,
    }))
}

/**
 * Potions between battles: in slot order, each living member drinks at once until it reaches the
 * threshold or the stock runs out, always the largest potion left (ECO10). Changes the team and the
 * stock in place and returns how many it drank. A fractional heal goes up to the next whole HP
 * (provisional, DEV-41).
 */
export function drinkPotions(
  world: World,
  team: FarmMember[],
  potions: Record<PotionKind, number>,
  threshold: number,
): number {
  let used = 0
  for (const member of team) {
    const full = fullHp(world, member)
    while (member.hp > 0 && member.hp < threshold * full) {
      const kind = (Object.keys(POTIONS) as PotionKind[]).find((each) => potions[each] > 0)
      if (!kind) break
      const { heal, share } = POTIONS[kind]
      member.hp = Math.min(full, Math.ceil(member.hp + heal + share * full))
      potions[kind] -= 1
      used += 1
    }
  }
  return used
}

const hatchedBy = (farm: Pick<Farm, 'firstHatchAt'>, at: number) =>
  farm.firstHatchAt !== null && at >= farm.firstHatchAt

// One farm battle: the living members against the boss when it shows up, or else common enemies
// drawn from the seed and the battle index. The generator comes back positioned after the enemy
// draws, for the drops of a victory.
function farmBattle(input: {
  world: World
  map: MapDef
  farm: { team: readonly FarmMember[] } & Pick<Farm, 'skillOrder'>
  boss: boolean
  hatched: boolean
  passive: Passive | undefined
  seed: string
  index: number
}) {
  const fighters = input.farm.team.filter((member) => member.hp > 0)
  const allies = toTeam(allyCombatants(input.world, input.farm.team))
  if (!allies) return null
  const random = createRandom(`${input.seed}:${input.index}`)
  // The battle draws from a stream of its own, so the draws of the farm keep their values.
  const battleSeed = `${input.seed}:${input.index}:battle`
  const tamer = input.passive ? { tamer: input.passive } : {}
  const boss = input.map.boss
  if (boss?.length && input.boss) {
    const log = advancedBattle({
      world: input.world,
      team: input.farm.team,
      skillOrder: input.farm.skillOrder,
      enemies: boss,
      ...(input.map.bossSetup ? { enemySkillOrder: input.map.bossSetup.skillOrder } : {}),
      passive: input.passive,
      seed: battleSeed,
    })
    if (!log) return null
    return { mode: 'boss' as const, fighters, random, enemies: boss, log }
  }
  const enemies = commonEnemies(input.map, input.hatched, random)
  const team = toTeam(
    enemies.map(({ species, level, size }) => ({
      species,
      sheet: speciesOf(input.world, species),
      level,
      size,
    })),
  )
  if (!team) throw new Error(`Map ${input.map.id} has no enemies`)
  const log = simulateBattle({ mode: 'farm', allies, enemies: team, ...tamer, seed: battleSeed })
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
    boss:
      bossRolls(input.farm.bossClocks[map.id] ?? 0, map, true) &&
      bossShowsUp(input.farm.battleIndex, input.seed),
    hatched: hatchedBy(input.farm, input.farm.nextBattleAt),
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
 * The boss clocks left at `now`: more than a minute without a request, or ten minutes out of combat,
 * resets every map's clock, not only the one left (HUNT6).
 */
export function bossClocksAfterAbsence(
  farm: Pick<Farm, 'bossClocks' | 'lastSeenAt' | 'status' | 'leftAt'>,
  now: number,
): Record<string, number> {
  const offline = now - farm.lastSeenAt > BOSS_ABSENCE_MS
  const outOfCombat =
    farm.status === 'stopped' && farm.leftAt !== null && now - farm.leftAt > OUT_OF_COMBAT_MS
  return offline || outOfCombat ? {} : farm.bossClocks
}

/**
 * Computes everything the farm earned since the last settlement: the battles that ended by `now`.
 * A battle still running at `now` is left out and replays identically next time, because each
 * battle's draws come from `seed` and its index.
 *
 * A battle that starts after `onlineUntil` is offline: it pays half, meets no boss and spends the
 * daily quota, after which the farm waits for the next server day (the responsible's decision for
 * the alpha, DEV-40). Every full cycle of online farm time on a Farm map rolls for its boss
 * (HUNT5). When the whole team falls, to common enemies or to the boss, it returns to the Hub at
 * full HP and the farm stops (B7.1).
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
  const potions = { ...input.farm.potions }
  let offline = { ...input.farm.offline }
  let { nextBattleAt, battleIndex, status, leftAt } = input.farm
  let clocks = { ...input.farm.bossClocks }
  let bossClockMs = clocks[map.id] ?? 0
  // Farm time older than the lookback is lost, offline by then, so the boss clocks start over.
  const oldest = input.now - SETTLEMENT_LOOKBACK_MS
  if (status === 'farming' && nextBattleAt < oldest) {
    clocks = {}
    bossClockMs = 0
    nextBattleAt = oldest
  }
  const report: Omit<Settlement, 'farm'> = {
    victories: 0,
    bossVictories: 0,
    bossDefeats: 0,
    defeated: false,
    bits: 0,
    dna: {},
    tickets: 0,
    potionsUsed: 0,
    offlineMs: 0,
    eggs: [],
  }

  // Offline rewards pay half; the fractions add up inside the settlement instead of being lost per
  // battle, down to the unit of each reward: hundredths of experience, whole bits and DNA
  // (provisional, DEV-40).
  const carried = new Map<string, number>()
  const pay = (key: string, amount: number, factor: number, unit = 1) => {
    if (factor === 1) return amount
    const total = (carried.get(key) ?? 0) + amount * factor
    const paid = Math.floor(Math.round(total * 1e6) / 1e6 / unit) * unit
    carried.set(key, total - paid)
    return Math.round(paid * 100) / 100
  }
  const spendOffline = (online: boolean, from: number, until: number) => {
    if (online) return
    offline.usedMs += until - from
    report.offlineMs += until - from
  }

  // Leaving combat pauses the map's clock; only a long absence resets it (HUNT6).
  const backToHub = (at: number) => {
    status = 'stopped'
    leftAt = at
    for (const member of team) member.hp = fullHp(world, member)
  }

  while (status === 'farming' && nextBattleAt < input.now) {
    const online = nextBattleAt < input.farm.onlineUntil
    if (!online) {
      // Time away resets the cycles even when the spent quota leaves no battle to fight (HUNT6).
      clocks = {}
      bossClockMs = 0
      const day = serverDay(nextBattleAt)
      if (day !== offline.day) offline = { day, usedMs: 0 }
      if (offline.usedMs >= OFFLINE_QUOTA_MS) {
        // Out of quota, the farm waits for the next day.
        nextBattleAt = Math.min(dayStart(day + 1), input.now)
        continue
      }
    }
    const rolls = bossRolls(bossClockMs, map, online)
    const index = battleIndex
    const battle = farmBattle({
      world,
      map,
      farm: { team, skillOrder: input.farm.skillOrder },
      boss: rolls && bossShowsUp(battleIndex, input.seed),
      hatched: hatchedBy(input.farm, nextBattleAt),
      passive,
      seed: input.seed,
      index,
    })
    if (!battle) {
      backToHub(nextBattleAt)
      break
    }
    const { fighters, random, log } = battle
    const endsAt = nextBattleAt + log.endMs
    if (endsAt > input.now) break

    battleIndex += 1
    fighters.forEach((member, index) => {
      member.hp = log.end.allies[index] ?? 0
    })
    if (log.outcome === 'defeat' && battle.mode === 'farm') {
      spendOffline(online, nextBattleAt, endsAt)
      report.defeated = true
      // The roll happened, so its cycle starts over even in defeat (HUNT5).
      if (rolls) bossClockMs = 0
      backToHub(endsAt)
      break
    }
    if (log.outcome === 'defeat') {
      // A boss defeat sends the team to the Hub, everyone revived and healed, with that boss's
      // clock back to zero; the player sends the team out again (B7.1).
      report.bossDefeats += 1
      bossClockMs = 0
      backToHub(endsAt)
      break
    }

    // An impasse earns nothing (provisional, DEV-05) and the farm moves on to the next battle.
    if (log.outcome === 'victory') {
      const farmBoss = battle.mode === 'boss'
      const factor = online ? 1 : OFFLINE_REWARD
      const experienceWorth = farmBoss ? FARM_BOSS.experience : 1
      const bitsWorth = farmBoss ? FARM_BOSS.bits : 1
      // Every member that started the battle earns the whole reward, even if it fell in it; the
      // Tamer and the account earn it once (XP9, BAL2). The Digimon earn the XP-Alpha; the Tamer
      // and the account keep the XP-B (provisional, DEV-47). Bits and DNA come once per enemy
      // (ECO14), and a boss member draws its bits as a common enemy before the multiplier (HUNT3).
      for (const enemy of battle.enemies) {
        const experience = experienceWorth * experiencePerEnemy(enemy.level)
        const digimonExperience = experienceWorth * alphaExperiencePerEnemy(enemy.level)
        for (const member of fighters) {
          const amount = pay(`xp:${team.indexOf(member)}`, digimonExperience, factor, 0.01)
          const before = fullHp(world, member)
          member.digimon = gainDigimonExperience(member.digimon, amount)
          // A level up keeps the share of HP (VIT1); HP stays whole for now (DEV-41).
          const after = fullHp(world, member)
          if (after !== before) member.hp = Math.ceil((after * member.hp) / before)
        }
        tamer = gainExperience(tamer, pay('tamer', experience, factor, 0.01))
        account = gainExperience(account, pay('account', experience, factor, 0.01))
        report.bits += pay('bits', bitsWorth * bitsPerEnemy(enemy.level, random), factor)
        const { line } = speciesOf(world, enemy.species)
        const hit = (chance: number) => random.integer(1, DROP_SCALE) <= chance
        if (farmBoss) {
          // An evolved member pays DNA and eggs of its Rookie line, at the same odds (PVE23).
          add(report.dna, line, FARM_BOSS.dna)
          if (hit(FARM_BOSS.eggChance)) report.eggs.push({ line, grade: drawGrade(random) })
        } else {
          add(report.dna, line, pay(`dna:${line}`, dnaFound(random), factor))
        }
      }
      if (farmBoss) {
        report.bossVictories += 1
        // One ticket roll per victory of the pair, apart from the egg and DNA draws (HUNT8).
        const ticket = createRandom(`${input.seed}:${index}:ticket`)
        if (ticket.integer(1, DROP_SCALE) <= map.ticketChance) report.tickets += 1
      } else report.victories += 1
    }

    // A member that fell in a battle its team survived is back with full HP for the next one; only
    // the fall of the whole team ends the farm. The responsible's decision of 2026-12-05 overrides
    // the approved B5 until game design revises it (DEV-28).
    for (const member of team) if (member.hp <= 0) member.hp = fullHp(world, member)

    if (input.farm.autoPotion) {
      report.potionsUsed += drinkPotions(world, team, potions, input.farm.potionThreshold)
    }
    const restEnds = endsAt + REST_MS
    spendOffline(online, nextBattleAt, restEnds)
    // A roll starts a new cycle, the boss fight does not count and offline time resets the clock
    // (HUNT5, HUNT6).
    if (rolls || !online) bossClockMs = 0
    if (!online) clocks = {}
    if (online && battle.mode === 'farm' && hasBossClock(map))
      bossClockMs += restEnds - nextBattleAt
    nextBattleAt = restEnds
  }

  if (bossClockMs > 0) clocks[map.id] = bossClockMs
  else delete clocks[map.id]
  clocks = bossClocksAfterAbsence(
    { bossClocks: clocks, lastSeenAt: input.farm.lastSeenAt, status, leftAt },
    input.now,
  )

  return {
    ...report,
    farm: {
      ...input.farm,
      team: toFarmTeam(team),
      tamer,
      account,
      potions,
      offline,
      lastSettledAt: input.now,
      nextBattleAt,
      battleIndex,
      bossClocks: clocks,
      leftAt,
      status,
    },
  }
}
