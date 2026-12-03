import {
  bitsPerEnemy,
  CHIP_CHANCE,
  DNA_PER_VICTORY,
  DROP_CHANCE_SCALE,
  experiencePerEnemy,
  OFFLINE_CAP_MS,
  POTIONS,
  PROTECTION_CHANCE,
  REST_MS,
} from './balance'
import { simulateBattle } from './battle'
import { gainExperience } from './progression'
import { createRandom } from './random'
import { growth, maxHp } from './stats'
import type {
  Combatant,
  Farm,
  FarmMember,
  MapDef,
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

/**
 * Computes everything the farm earned since the last settlement: the battles that ended by
 * `now`, counting at most the offline cap. A battle still running at `now` is left out and
 * replays identically next time, because each battle's draws come from `seed` and its index.
 * When the whole team falls, it returns to the Hub at full HP and the farm stops.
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
  let { nextBattleAt, battleIndex, status } = input.farm
  let potionQuantity = input.farm.potion.quantity
  const report: Omit<Settlement, 'farm'> = {
    victories: 0,
    defeated: false,
    bits: 0,
    dna: {},
    chips: {},
    protections: 0,
    potionsUsed: 0,
  }

  const backToHub = () => {
    status = 'stopped'
    for (const member of team) member.hp = fullHp(world, member)
  }

  while (status === 'farming' && nextBattleAt < cutoff) {
    const fighters = team.filter((member) => member.hp > 0)
    const allies = toTeam(
      fighters.map(({ digimon, hp }) => ({
        sheet: speciesOf(world, digimon.species),
        level: digimon.level,
        size: digimon.size,
        hp,
      })),
    )
    if (!allies) {
      backToHub()
      break
    }

    const random = createRandom(`${input.seed}:${battleIndex}`)
    const enemyId = map.enemies[random.integer(0, map.enemies.length - 1)] ?? ''
    const enemyLevel = random.integer(map.levels.min, map.levels.max)
    const log = simulateBattle({
      mode: 'farm',
      allies,
      enemies: [{ sheet: speciesOf(world, enemyId), level: enemyLevel, size: 100 }],
      ...(passive ? { tamer: passive } : {}),
    })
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

    report.victories += 1
    const enemyGrowth = growth(enemyLevel)
    const experience = experiencePerEnemy(enemyGrowth)
    for (const member of fighters) {
      if (member.hp > 0) member.digimon = gainExperience(member.digimon, experience)
    }
    tamer = gainExperience(tamer, experience)
    report.bits += bitsPerEnemy(enemyGrowth)
    if (map.reward === 'dna') {
      add(report.dna, speciesOf(world, enemyId).line, DNA_PER_VICTORY)
    } else {
      if (random.integer(1, DROP_CHANCE_SCALE) <= CHIP_CHANCE) {
        const chip = world.chips[random.integer(0, world.chips.length - 1)]
        if (chip) add(report.chips, chip, 1)
      }
      if (random.integer(1, DROP_CHANCE_SCALE) <= PROTECTION_CHANCE) report.protections += 1
    }

    // Between battles, each member under the threshold drinks one potion.
    for (const member of team) {
      const full = fullHp(world, member)
      if (member.hp <= 0 || member.hp >= input.farm.potionThreshold * full || potionQuantity <= 0) {
        continue
      }
      const heal = POTIONS[input.farm.potion.kind].heal
      const amount = heal.kind === 'flat' ? heal.amount : Math.round(heal.amount * full)
      member.hp = Math.min(full, member.hp + amount)
      potionQuantity -= 1
      report.potionsUsed += 1
    }
    nextBattleAt = endsAt + REST_MS
  }

  // Time beyond the offline cap is lost: the next battle starts now.
  if (status === 'farming' && cutoff < input.now && nextBattleAt < input.now) {
    nextBattleAt = input.now
  }

  return {
    ...report,
    farm: {
      ...input.farm,
      team: toFarmTeam(team),
      tamer,
      potion: { ...input.farm.potion, quantity: potionQuantity },
      lastSettledAt: input.now,
      nextBattleAt,
      battleIndex,
      status,
    },
  }
}
