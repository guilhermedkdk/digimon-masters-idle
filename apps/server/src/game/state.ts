import {
  type Digimon,
  type Farm,
  type FarmMember,
  maxHp,
  openMaps,
  SECOND_TAMER_LEVEL,
  type SpeciesDef,
  settleFarm,
  type World,
} from '@dmi/game'
import type { DigimonView, GameState, SinceLastVisit } from '@dmi/protocol'
import { and, asc, eq, inArray, sql } from 'drizzle-orm'
import type { Database } from '../db/client'
import {
  accounts,
  bossWins,
  digimon,
  eggs,
  farms,
  identities,
  incubations,
  inventory,
  lineData,
  tamers,
} from '../db/schema'
import { HttpError } from '../http'

type DigimonRow = typeof digimon.$inferSelect

export const NOTHING_NEW: SinceLastVisit = {
  victories: 0,
  bossVictories: 0,
  defeated: false,
  bits: 0,
  data: {},
  chips: {},
  protections: 0,
  potionsUsed: 0,
}

export function speciesOf(world: World, id: string): SpeciesDef {
  const species = world.species[id]
  if (!species) throw new Error(`Unknown species ${id}`)
  return species
}

export function toDigimon(row: DigimonRow): Digimon {
  return {
    species: row.species,
    level: row.level,
    xp: row.xp,
    size: row.size,
    origin:
      row.originGrade !== null && row.originUpgrade !== null
        ? { grade: row.originGrade, upgrade: row.originUpgrade }
        : null,
  }
}

export function fullHp(world: World, row: Pick<DigimonRow, 'species' | 'level' | 'size'>): number {
  return maxHp({ sheet: speciesOf(world, row.species), level: row.level, size: row.size })
}

/** Adds (or, with a negative amount, takes) countable items; a quantity never goes below 0. */
export async function addItem(tx: Database, accountId: string, item: string, amount: number) {
  if (amount === 0) return
  await tx
    .insert(inventory)
    .values({ accountId, item, quantity: Math.max(0, amount) })
    .onConflictDoUpdate({
      target: [inventory.accountId, inventory.item],
      set: { quantity: sql`greatest(0, ${inventory.quantity} + ${amount})` },
    })
}

export async function itemCount(tx: Database, accountId: string, item: string): Promise<number> {
  const [row] = await tx
    .select({ quantity: inventory.quantity })
    .from(inventory)
    .where(and(eq(inventory.accountId, accountId), eq(inventory.item, item)))
  return row?.quantity ?? 0
}

export async function addData(tx: Database, accountId: string, line: string, amount: number) {
  if (amount === 0) return
  await tx
    .insert(lineData)
    .values({ accountId, line, amount: Math.max(0, amount) })
    .onConflictDoUpdate({
      target: [lineData.accountId, lineData.line],
      set: { amount: sql`greatest(0, ${lineData.amount} + ${amount})` },
    })
}

export async function addBits(tx: Database, accountId: string, amount: number) {
  if (amount === 0) return
  await tx
    .update(accounts)
    .set({ bits: sql`${accounts.bits} + ${amount}` })
    .where(eq(accounts.id, accountId))
}

/** The other Tamers of the starter group open once the active one reaches the level. */
export async function unlockGroupTamers(tx: Database, accountId: string, world: World) {
  const [account] = await tx.select().from(accounts).where(eq(accounts.id, accountId))
  if (!account) return
  const [active] = await tx
    .select()
    .from(tamers)
    .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, account.activeTamer)))
  const group = world.starterGroups.find(({ id }) => id === account.starterGroup)
  if (!active || !group || active.level < SECOND_TAMER_LEVEL) return
  if (!group.tamers.includes(account.activeTamer)) return
  await tx
    .insert(tamers)
    .values(group.tamers.map((tamer) => ({ accountId, tamer })))
    .onConflictDoNothing()
}

const SLOTS = [1, 2, 3] as const

function toFarmTeam(members: FarmMember[]): Farm['team'] | null {
  const [first, second, third] = members
  if (!first) return null
  if (!second) return [first]
  if (!third) return [first, second]
  return [first, second, third]
}

/**
 * Settles the account's farm and stores what it yielded. Runs inside the transaction of the
 * request, before anything else reads or changes the game: it locks the farm row.
 */
export async function settleAccount(
  tx: Database,
  accountId: string,
  now: number,
  world: World,
): Promise<SinceLastVisit> {
  const [row] = await tx.select().from(farms).where(eq(farms.accountId, accountId)).for('update')
  if (!row) throw new Error(`account ${accountId} has no farm`)
  const [account] = await tx.select().from(accounts).where(eq(accounts.id, accountId))
  const [tamer] = account
    ? await tx
        .select()
        .from(tamers)
        .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, account.activeTamer)))
    : []
  if (!account || !tamer) throw new Error(`account ${accountId} has no active Tamer`)

  const rows = row.team.length
    ? await tx
        .select()
        .from(digimon)
        .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, row.team)))
    : []
  const members = row.team.flatMap((id) => rows.filter((each) => each.id === id))
  const team = toFarmTeam(
    members.map((each) => ({ digimon: toDigimon(each), hp: each.hp ?? fullHp(world, each) })),
  )
  if (!team) {
    await tx
      .update(farms)
      .set({ status: 'stopped', settledAt: now, nextBossAt: null })
      .where(eq(farms.accountId, accountId))
    return NOTHING_NEW
  }
  const skillOrder = row.skillOrder.flatMap((id) => {
    const slot = SLOTS[members.findIndex((member) => member.id === id)]
    return slot ? [slot] : []
  })

  const potions = await itemCount(tx, accountId, 'potion')
  const result = settleFarm({
    farm: {
      map: row.map,
      team,
      skillOrder,
      tamer: { id: tamer.tamer, level: tamer.level, xp: tamer.xp },
      potions,
      potionThreshold: account.potionThreshold / 100,
      lastSettledAt: row.settledAt,
      nextBattleAt: row.nextBattleAt,
      battleIndex: row.battleIndex,
      nextBossAt: row.nextBossAt,
      status: row.status,
    },
    now,
    world,
    seed: row.id,
  })

  for (const [index, member] of result.farm.team.entries()) {
    const stored = members[index]
    if (!stored) continue
    await tx
      .update(digimon)
      .set({
        level: member.digimon.level,
        xp: member.digimon.xp,
        hp:
          member.hp >= fullHp(world, { ...stored, level: member.digimon.level }) ? null : member.hp,
      })
      .where(eq(digimon.id, stored.id))
  }
  await tx
    .update(tamers)
    .set({ level: result.farm.tamer.level, xp: result.farm.tamer.xp })
    .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, tamer.tamer)))
  await tx
    .update(farms)
    .set({
      status: result.farm.status,
      settledAt: result.farm.lastSettledAt,
      nextBattleAt: result.farm.nextBattleAt,
      battleIndex: result.farm.battleIndex,
      nextBossAt: result.farm.nextBossAt,
    })
    .where(eq(farms.accountId, accountId))
  // The first win opens the maps behind this boss; later ones only move its date.
  if (result.bossVictories > 0) {
    await tx
      .insert(bossWins)
      .values({ accountId, map: row.map, lastWinAt: now })
      .onConflictDoUpdate({
        target: [bossWins.accountId, bossWins.map],
        set: { lastWinAt: now },
      })
  }

  await addItem(tx, accountId, 'potion', -result.potionsUsed)
  await addItem(tx, accountId, 'protection', result.protections)
  for (const [chip, count] of Object.entries(result.chips))
    await addItem(tx, accountId, `chip:${chip}`, count)
  for (const [line, amount] of Object.entries(result.data))
    await addData(tx, accountId, line, amount)
  await addBits(tx, accountId, result.bits)
  await unlockGroupTamers(tx, accountId, world)

  const { victories, bossVictories, defeated, bits, data, chips, protections, potionsUsed } = result
  return { victories, bossVictories, defeated, bits, data, chips, protections, potionsUsed }
}

/** Everything the client shows, read after the request's own work. */
export async function readState(
  tx: Database,
  accountId: string,
  now: number,
  world: World,
  sinceLastVisit: SinceLastVisit,
): Promise<GameState> {
  const [account] = await tx.select().from(accounts).where(eq(accounts.id, accountId))
  const [farm] = await tx.select().from(farms).where(eq(farms.accountId, accountId))
  if (!account || !farm) throw new HttpError(404, 'account-not-found')

  const tamerRows = await tx
    .select()
    .from(tamers)
    .where(eq(tamers.accountId, accountId))
    .orderBy(asc(tamers.tamer))
  const digimonRows = await tx
    .select()
    .from(digimon)
    .where(eq(digimon.accountId, accountId))
    .orderBy(asc(digimon.seq))
  const eggRows = await tx
    .select()
    .from(eggs)
    .where(eq(eggs.accountId, accountId))
    .orderBy(asc(eggs.seq))
  const [incubation] = await tx
    .select()
    .from(incubations)
    .where(eq(incubations.accountId, accountId))
  const items = await tx.select().from(inventory).where(eq(inventory.accountId, accountId))
  const data = await tx.select().from(lineData).where(eq(lineData.accountId, accountId))
  const wins = await tx.select().from(bossWins).where(eq(bossWins.accountId, accountId))

  const countsWith = (prefix: string) =>
    Object.fromEntries(
      items
        .filter(({ item, quantity }) => item.startsWith(prefix) && quantity > 0)
        .map(({ item, quantity }) => [item.slice(prefix.length), quantity]),
    )
  const highestTamerLevel = Math.max(1, ...tamerRows.map(({ level }) => level))

  return {
    now,
    account: {
      nickname: account.nickname,
      bits: account.bits,
      activeTamer: account.activeTamer,
      potionThreshold: account.potionThreshold,
    },
    tamers: tamerRows.map(({ tamer, level, xp }) => ({ id: tamer, level, xp })),
    digimon: digimonRows.map((row): DigimonView => {
      const full = fullHp(world, row)
      return { id: row.id, ...toDigimon(row), hp: row.hp ?? full, maxHp: full }
    }),
    eggs: eggRows.map(({ id, line, grade, upgrade }) => ({ id, line, grade, upgrade })),
    incubator: incubation
      ? {
          line: incubation.line,
          grade: incubation.grade,
          upgrade: incubation.upgrade,
          startedAt: incubation.startedAt,
          readyAt: incubation.readyAt,
        }
      : null,
    inventory: {
      potions: items.find(({ item }) => item === 'potion')?.quantity ?? 0,
      protections: items.find(({ item }) => item === 'protection')?.quantity ?? 0,
      chips: countsWith('chip:'),
      upgradeItems: countsWith('upgrade:'),
    },
    data: Object.fromEntries(
      data.filter(({ amount }) => amount > 0).map(({ line, amount }) => [line, amount]),
    ),
    farm: {
      id: farm.id,
      map: farm.map,
      team: farm.team,
      skillOrder: farm.skillOrder,
      status: farm.status,
      nextBattleAt: farm.nextBattleAt,
      battleIndex: farm.battleIndex,
      nextBossAt: farm.nextBossAt,
    },
    maps: openMaps({
      maps: world.maps,
      bossesDefeated: wins.map(({ map }) => map),
      tamerLevel: highestTamerLevel,
    }),
    bosses: Object.fromEntries(wins.map(({ map, lastWinAt }) => [map, lastWinAt])),
    sinceLastVisit,
  }
}

/**
 * A new account from a pending signup: the chosen starter group and Tamer, and a farm already
 * running in the first map.
 */
export async function createAccount(
  tx: Database,
  input: {
    provider: string
    providerUserId: string
    nickname: string
    starterGroup: string
    tamer: string
  },
  now: number,
  world: World,
): Promise<string> {
  const group = world.starterGroups.find(({ id }) => id === input.starterGroup)
  const [firstMap] = world.maps
  if (!group?.tamers.includes(input.tamer)) throw new HttpError(400, 'invalid-starter')
  if (!firstMap) throw new Error('the world has no map')

  const [account] = await tx
    .insert(accounts)
    .values({ nickname: input.nickname, starterGroup: group.id, activeTamer: input.tamer })
    .returning({ id: accounts.id })
  if (!account) throw new Error('account insert returned nothing')
  await tx.insert(identities).values({
    provider: input.provider,
    providerUserId: input.providerUserId,
    accountId: account.id,
  })
  await tx.insert(tamers).values({ accountId: account.id, tamer: input.tamer })
  const starters = await tx
    .insert(digimon)
    .values(
      group.digimon.map((species) => ({
        accountId: account.id,
        species,
        level: group.level,
        size: 100,
      })),
    )
    .returning({ id: digimon.id })
  await tx.insert(farms).values({
    accountId: account.id,
    map: firstMap.id,
    team: starters.map(({ id }) => id),
    skillOrder: starters.map(({ id }) => id),
    status: 'farming',
    settledAt: now,
    nextBattleAt: now,
  })
  return account.id
}
