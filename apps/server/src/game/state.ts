import { randomUUID } from 'node:crypto'
import {
  bossClocksAfterAbsence,
  type Digimon,
  type Farm,
  type FarmMember,
  formConflicts,
  hasRepeatedForm,
  hatch,
  maxHp,
  OFFLINE_QUOTA_MS,
  ONLINE_GRACE_MS,
  openHunts,
  openMaps,
  POTIONS,
  type PotionKind,
  type SpeciesDef,
  START_BITS,
  START_POTIONS,
  STARTER_ORIGIN,
  serverDay,
  settleFarm,
  settleHunt,
  type World,
} from '@dmi/game'
import type { DigimonView, GameState, MapEarnings, SinceLastVisit } from '@dmi/protocol'
import { and, asc, count, eq, inArray, isNull, like, lte, sql } from 'drizzle-orm'
import type { Database } from '../db/client'
import {
  accounts,
  bossEggs,
  bossWins,
  digimon,
  dna,
  eggs,
  farms,
  hunts,
  identities,
  incubations,
  inventory,
  milestoneClaims,
  presets,
  tamers,
} from '../db/schema'
import { HttpError } from '../http'

type DigimonRow = typeof digimon.$inferSelect

export const NOTHING_NEW: SinceLastVisit = {
  victories: 0,
  bossVictories: 0,
  bossDefeats: 0,
  defeated: false,
  bits: 0,
  dna: {},
  tickets: 0,
  chips: {},
  protections: 0,
  potionsUsed: 0,
  offlineMs: 0,
  eggs: [],
  hatched: [],
}

/** Eggs the account holds outside the incubator. */
export async function eggCount(tx: Database, accountId: string): Promise<number> {
  const [row] = await tx.select({ value: count() }).from(eggs).where(eq(eggs.accountId, accountId))
  return row?.value ?? 0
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
    reserve: row.reserve,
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

export async function addDna(tx: Database, accountId: string, line: string, amount: number) {
  if (amount === 0) return
  await tx
    .insert(dna)
    .values({ accountId, line, amount: Math.max(0, amount) })
    .onConflictDoUpdate({
      target: [dna.accountId, dna.line],
      set: { amount: sql`greatest(0, ${dna.amount} + ${amount})` },
    })
}

/** The inventory item of a potion kind. */
export const potionItem = (kind: PotionKind) => `potion:${kind}`

export async function addBits(tx: Database, accountId: string, amount: number) {
  if (amount === 0) return
  await tx
    .update(accounts)
    .set({ bits: sql`${accounts.bits} + ${amount}` })
    .where(eq(accounts.id, accountId))
}

// An egg whose time has come hatches by itself into the collection, off the team (INV12). The
// size is drawn here, with a seed nobody saw before (docs/DECISIONS.md).
async function hatchReady(tx: Database, accountId: string, now: number): Promise<string[]> {
  const [ready] = await tx
    .select()
    .from(incubations)
    .where(and(eq(incubations.accountId, accountId), lte(incubations.readyAt, now)))
  if (!ready) return []
  const born = hatch({ egg: ready, seed: randomUUID() })
  await tx.delete(incubations).where(eq(incubations.accountId, accountId))
  await tx
    .update(accounts)
    .set({ firstHatchAt: ready.readyAt })
    .where(and(eq(accounts.id, accountId), isNull(accounts.firstHatchAt)))
  await tx.insert(digimon).values({
    accountId,
    species: born.species,
    level: born.level,
    xp: born.xp,
    size: born.size,
    originGrade: ready.grade,
    originUpgrade: ready.upgrade,
  })
  return [born.species]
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
 * The farm team as the rules take it: the rows in slot order, each with its HP, and the skill order
 * as slots. Null when the team is empty.
 */
export function teamOf(
  rows: readonly DigimonRow[],
  farm: { team: readonly string[]; skillOrder: readonly string[] },
  world: World,
) {
  const members = farm.team.flatMap((id) => rows.filter((each) => each.id === id))
  const team = toFarmTeam(
    members.map((each) => ({
      digimon: toDigimon(each),
      hp: Math.min(each.hp ?? Number.POSITIVE_INFINITY, fullHp(world, each)),
    })),
  )
  const skillOrder = farm.skillOrder.flatMap((id) => {
    const slot = SLOTS[members.findIndex((member) => member.id === id)]
    return slot ? [slot] : []
  })
  return team ? { members, team, skillOrder } : null
}

/** The team's HP after the rules changed it; full HP is stored as null. */
export async function storeHp(
  tx: Database,
  world: World,
  members: readonly DigimonRow[],
  team: readonly FarmMember[],
) {
  for (const [index, member] of team.entries()) {
    const stored = members[index]
    if (!stored) continue
    await tx
      .update(digimon)
      .set({
        level: member.digimon.level,
        xp: member.digimon.xp,
        reserve: member.digimon.reserve,
        hp:
          member.hp >= fullHp(world, { ...stored, level: member.digimon.level }) ? null : member.hp,
      })
      .where(eq(digimon.id, stored.id))
  }
}

/** The potions the account holds, by kind. */
export async function potionStock(
  tx: Database,
  accountId: string,
): Promise<Record<PotionKind, number>> {
  const held = await tx
    .select()
    .from(inventory)
    .where(and(eq(inventory.accountId, accountId), like(inventory.item, 'potion:%')))
  return Object.fromEntries(
    (Object.keys(POTIONS) as PotionKind[]).map((kind) => [
      kind,
      held.find((each) => each.item === potionItem(kind))?.quantity ?? 0,
    ]),
  ) as Record<PotionKind, number>
}

/** Stores the potions left, given the stock the rules started from. */
export async function storePotions(
  tx: Database,
  accountId: string,
  before: Record<PotionKind, number>,
  after: Record<PotionKind, number>,
) {
  for (const kind of Object.keys(POTIONS) as PotionKind[]) {
    await addItem(tx, accountId, potionItem(kind), after[kind] - before[kind])
  }
}

// The Hunt under way, settled after the farm, which stays stopped meanwhile (HUNT10). Its battle
// draws come from the Hunt's id and the battle index, so a settlement never pays a victory twice.
async function settleHunting(
  tx: Database,
  accountId: string,
  now: number,
  world: World,
  account: typeof accounts.$inferSelect,
  lastSeenAt: number,
): Promise<{ chips: number; protections: number }> {
  const [row] = await tx.select().from(hunts).where(eq(hunts.accountId, accountId))
  if (row?.status !== 'hunting') return { chips: 0, protections: 0 }
  const [farm] = await tx.select().from(farms).where(eq(farms.accountId, accountId))
  const rows = farm?.team.length
    ? await tx
        .select()
        .from(digimon)
        .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, farm.team)))
    : []
  const fighting = farm ? teamOf(rows, farm, world) : null
  if (!fighting) {
    await tx
      .update(hunts)
      .set({ status: 'ended', endedAt: now, result: 'defeat' })
      .where(eq(hunts.accountId, accountId))
    await tx.update(farms).set({ leftAt: now }).where(eq(farms.accountId, accountId))
    return { chips: 0, protections: 0 }
  }
  const potions = await potionStock(tx, accountId)
  const tickets = await itemCount(tx, accountId, 'ticket')
  const result = settleHunt({
    hunt: {
      hunt: row.hunt,
      team: fighting.team,
      skillOrder: fighting.skillOrder,
      tamer: account.activeTamer,
      potions,
      autoPotion: account.autoPotion,
      potionThreshold: account.potionThreshold / 100,
      tickets,
      target: row.target,
      victories: row.victories,
      nextBattleAt: row.nextBattleAt,
      battleIndex: row.battleIndex,
      lastSeenAt,
    },
    now,
    world,
    seed: row.id,
  })
  await storeHp(tx, world, fighting.members, result.hunt.team)
  await storePotions(tx, accountId, potions, result.hunt.potions)
  // A victory spends its ticket in the same transaction that pays it (HUNT10).
  await addItem(tx, accountId, 'ticket', result.hunt.tickets - tickets)
  const [chip] = world.chips
  if (chip) await addItem(tx, accountId, `chip:${chip}`, result.chips)
  await addItem(tx, accountId, 'protection', result.protections)
  await tx
    .update(hunts)
    .set({
      nextBattleAt: result.hunt.nextBattleAt,
      battleIndex: result.hunt.battleIndex,
      victories: result.hunt.victories,
      chips: row.chips + result.chips,
      protections: row.protections + result.protections,
      ...(result.ended
        ? { status: 'ended' as const, endedAt: result.ended.at, result: result.ended.result }
        : {}),
    })
    .where(eq(hunts.accountId, accountId))
  // Back at the Hub: from here HUNT6 counts the time out of combat.
  if (result.ended) {
    await tx.update(farms).set({ leftAt: result.ended.at }).where(eq(farms.accountId, accountId))
  }
  return { chips: result.chips, protections: result.protections }
}

// The farm row and its account as the engine reads them.
function engineFarm(input: {
  row: typeof farms.$inferSelect
  account: typeof accounts.$inferSelect
  tamer: typeof tamers.$inferSelect
  team: Farm['team']
  skillOrder: Farm['skillOrder']
  potions: Farm['potions']
  lastSeenAt: number
}): Farm {
  const { row, account, tamer, lastSeenAt } = input
  return {
    map: row.map,
    team: input.team,
    skillOrder: input.skillOrder,
    tamer: { id: tamer.tamer, level: tamer.level, xp: tamer.xp },
    account: { level: account.level, xp: account.xp },
    potions: input.potions,
    autoPotion: account.autoPotion,
    potionThreshold: account.potionThreshold / 100,
    firstHatchAt: account.firstHatchAt,
    lastSettledAt: row.settledAt,
    lastSeenAt,
    onlineUntil: lastSeenAt + ONLINE_GRACE_MS,
    offline: { day: row.offlineDay, usedMs: row.offlineUsedMs },
    nextBattleAt: row.nextBattleAt,
    battleIndex: row.battleIndex,
    bossClocks: row.bossClocks,
    leftAt: row.leftAt,
    status: row.status,
  }
}

/**
 * The account's farm as the engine reads it, with its seed; null when the team cannot fight. Read
 * it right after a settlement, which already fixed the team.
 */
export async function readFarm(
  tx: Database,
  accountId: string,
  now: number,
  world: World,
): Promise<{ farm: Farm; seed: string } | null> {
  const [row] = await tx.select().from(farms).where(eq(farms.accountId, accountId))
  const [account] = await tx.select().from(accounts).where(eq(accounts.id, accountId))
  if (!row || !account) return null
  const [tamer] = await tx
    .select()
    .from(tamers)
    .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, account.activeTamer)))
  const rows = row.team.length
    ? await tx
        .select()
        .from(digimon)
        .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, row.team)))
    : []
  const fighting = teamOf(rows, row, world)
  if (!tamer || !fighting) return null
  const potions = await potionStock(tx, accountId)
  const lastSeenAt = account.lastSeenAt ?? now
  const { team, skillOrder } = fighting
  return {
    farm: engineFarm({ row, account, tamer, team, skillOrder, potions, lastSeenAt }),
    seed: row.id,
  }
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
  const hatched = await hatchReady(tx, accountId, now)
  const [account] = await tx.select().from(accounts).where(eq(accounts.id, accountId))
  const [tamer] = account
    ? await tx
        .select()
        .from(tamers)
        .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, account.activeTamer)))
    : []
  if (!account || !tamer) throw new Error(`account ${accountId} has no active Tamer`)
  // This request is the player showing up; the farm was online until a while after the last one.
  await tx.update(accounts).set({ lastSeenAt: now }).where(eq(accounts.id, accountId))

  const rows = row.team.length
    ? await tx
        .select()
        .from(digimon)
        .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, row.team)))
    : []
  // A team saved before INV7, or before a species left the world, may pass a form's limit: the same
  // tie-break as after an evolution applies.
  const repeated = formConflicts(
    row.team
      .flatMap((id) => rows.filter((each) => each.id === id))
      .map((each) => ({
        ...toDigimon(each),
        id: each.id,
      })),
    world.species,
  )
  if (repeated.length) {
    row.team = row.team.filter((id) => !repeated.includes(id))
    row.skillOrder = row.skillOrder.filter((id) => !repeated.includes(id))
    await tx
      .update(farms)
      .set({ team: row.team, skillOrder: row.skillOrder })
      .where(eq(farms.accountId, accountId))
  }
  const fighting = teamOf(rows, row, world)
  const lastSeenAt = account.lastSeenAt ?? row.settledAt
  if (!fighting) {
    const leftAt = row.leftAt ?? now
    const bossClocks = bossClocksAfterAbsence(
      { bossClocks: row.bossClocks, lastSeenAt, status: 'stopped', leftAt },
      now,
    )
    await tx
      .update(farms)
      .set({ status: 'stopped', settledAt: now, leftAt, bossClocks })
      .where(eq(farms.accountId, accountId))
    return { ...NOTHING_NEW, hatched }
  }
  const { members, team, skillOrder } = fighting
  const potions = await potionStock(tx, accountId)
  const result = settleFarm({
    farm: engineFarm({ row, account, tamer, team, skillOrder, potions, lastSeenAt }),
    now,
    world,
    seed: row.id,
  })

  await storeHp(tx, world, members, result.farm.team)
  await tx
    .update(tamers)
    .set({ level: result.farm.tamer.level, xp: result.farm.tamer.xp })
    .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, tamer.tamer)))
  await tx
    .update(accounts)
    .set({ level: result.farm.account.level, xp: result.farm.account.xp })
    .where(eq(accounts.id, accountId))
  await tx
    .update(farms)
    .set({
      status: result.farm.status,
      settledAt: result.farm.lastSettledAt,
      nextBattleAt: result.farm.nextBattleAt,
      battleIndex: result.farm.battleIndex,
      bossClocks: result.farm.bossClocks,
      leftAt: result.farm.leftAt,
      offlineDay: result.farm.offline.day,
      offlineUsedMs: result.farm.offline.usedMs,
      earnings: addEarnings(row.earnings, result),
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

  await storePotions(tx, accountId, potions, result.farm.potions)
  await addItem(tx, accountId, 'ticket', result.tickets)
  for (const [line, amount] of Object.entries(result.dna)) await addDna(tx, accountId, line, amount)
  await addBits(tx, accountId, result.bits)
  // Every boss egg waits in the queue, even with room among the eggs (HUNT2, INV17).
  if (result.eggs.length) {
    await tx.insert(bossEggs).values(result.eggs.map((egg) => ({ accountId, ...egg })))
  }

  const hunted = await settleHunting(tx, accountId, now, world, account, lastSeenAt)
  const [chip] = world.chips
  const { farm: _, ...report } = result
  return {
    ...report,
    chips: chip && hunted.chips ? { [chip]: hunted.chips } : {},
    protections: hunted.protections,
    hatched,
  }
}

function addEarnings(
  earnings: MapEarnings,
  paid: Omit<MapEarnings, 'eggs'> & { eggs: readonly unknown[] },
): MapEarnings {
  const dna = { ...earnings.dna }
  for (const [line, amount] of Object.entries(paid.dna)) dna[line] = (dna[line] ?? 0) + amount
  return {
    victories: earnings.victories + paid.victories,
    bossVictories: earnings.bossVictories + paid.bossVictories,
    bits: earnings.bits + paid.bits,
    dna,
    tickets: earnings.tickets + paid.tickets,
    eggs: earnings.eggs + paid.eggs.length,
  }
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
  const queued = await tx
    .select({ id: bossEggs.id, line: bossEggs.line, grade: bossEggs.grade })
    .from(bossEggs)
    .where(eq(bossEggs.accountId, accountId))
    .orderBy(asc(bossEggs.seq))
  const [incubation] = await tx
    .select()
    .from(incubations)
    .where(eq(incubations.accountId, accountId))
  const [hunt] = await tx.select().from(hunts).where(eq(hunts.accountId, accountId))
  const items = await tx.select().from(inventory).where(eq(inventory.accountId, accountId))
  const dnaRows = await tx.select().from(dna).where(eq(dna.accountId, accountId))
  const wins = await tx.select().from(bossWins).where(eq(bossWins.accountId, accountId))
  const claims = await tx
    .select()
    .from(milestoneClaims)
    .where(eq(milestoneClaims.accountId, accountId))
  const presetRows = await tx
    .select()
    .from(presets)
    .where(eq(presets.accountId, accountId))
    .orderBy(asc(presets.seq))

  const countsWith = (prefix: string) =>
    Object.fromEntries(
      items
        .filter(({ item, quantity }) => item.startsWith(prefix) && quantity > 0)
        .map(({ item, quantity }) => [item.slice(prefix.length), quantity]),
    )
  const count = (item: string) => items.find((each) => each.item === item)?.quantity ?? 0
  const claimed = (track: string) =>
    claims.filter((each) => each.track === track).map(({ level }) => level)

  return {
    now,
    account: {
      nickname: account.nickname,
      level: account.level,
      xp: account.xp,
      bits: account.bits,
      activeTamer: account.activeTamer,
      portrait: account.portrait,
      potionThreshold: account.potionThreshold,
      autoPotion: account.autoPotion,
      firstHatchAt: account.firstHatchAt,
    },
    tamers: tamerRows.map(({ tamer, level, xp }) => ({ id: tamer, level, xp })),
    digimon: digimonRows.map((row): DigimonView => {
      const full = fullHp(world, row)
      return {
        id: row.id,
        ...toDigimon(row),
        // Off the team, HP stored before VIT1 or a species migration can exceed the new max.
        hp: Math.min(row.hp ?? full, full),
        maxHp: full,
        favorite: row.favorite,
      }
    }),
    eggs: eggRows.map(({ id, line, grade, upgrade, favorite }) => ({
      id,
      line,
      grade,
      upgrade,
      favorite,
    })),
    bossEggs: queued,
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
      potions: Object.fromEntries(
        (Object.keys(POTIONS) as PotionKind[]).map((kind) => [kind, count(potionItem(kind))]),
      ) as Record<PotionKind, number>,
      protections: count('protection'),
      chips: countsWith('chip:'),
      energy: count('energy'),
      tickets: count('ticket'),
    },
    dna: Object.fromEntries(
      dnaRows.filter(({ amount }) => amount > 0).map(({ line, amount }) => [line, amount]),
    ),
    farm: {
      id: farm.id,
      map: farm.map,
      team: farm.team,
      skillOrder: farm.skillOrder,
      status: farm.status,
      nextBattleAt: farm.nextBattleAt,
      battleIndex: farm.battleIndex,
      bossClocks: farm.bossClocks,
      leftAt: farm.leftAt,
      earnings: farm.earnings,
    },
    offline: {
      usedMs: farm.offlineDay === serverDay(now) ? farm.offlineUsedMs : 0,
      quotaMs: OFFLINE_QUOTA_MS,
    },
    maps: openMaps({ maps: world.maps, accountLevel: account.level }),
    hunts: openHunts({ hunts: world.hunts, accountLevel: account.level }),
    hunt: hunt
      ? {
          id: hunt.id,
          hunt: hunt.hunt,
          status: hunt.status,
          target: hunt.target,
          victories: hunt.victories,
          startedAt: hunt.startedAt,
          nextBattleAt: hunt.nextBattleAt,
          battleIndex: hunt.battleIndex,
          rewards: { chips: hunt.chips, protections: hunt.protections },
          report:
            hunt.status === 'ended' && hunt.endedAt !== null && hunt.result !== null
              ? {
                  result: hunt.result,
                  endedAt: hunt.endedAt,
                  durationMs: hunt.endedAt - hunt.startedAt,
                  ticketsLeft: count('ticket'),
                }
              : null,
        }
      : null,
    bosses: Object.fromEntries(wins.map(({ map, lastWinAt }) => [map, lastWinAt])),
    milestones: {
      account: claimed('account'),
      tamers: Object.fromEntries(tamerRows.map(({ tamer }) => [tamer, claimed(tamer)])),
    },
    presets: presetRows.map(
      ({ id, name, team, skillOrder, tamer, potionThreshold, autoPotion }) => {
        // A preset applies whole or not at all: every Digimon still owned, no form past its limit
        // and its Tamer in the account (INV14).
        const species = team.map((each) => digimonRows.find((row) => row.id === each)?.species)
        const valid =
          species.every((each) => each !== undefined) &&
          !hasRepeatedForm(species as string[], world.species) &&
          tamerRows.some((row) => row.tamer === tamer)
        return { id, name, team, skillOrder, tamer, potionThreshold, autoPotion, valid }
      },
    ),
    sinceLastVisit,
  }
}

/**
 * A new account from a pending signup: the chosen starter group and Tamer active, the other
 * Tamers too in the alpha, the starting bits and potions, and a farm already running in the first
 * map.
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
    .values({
      nickname: input.nickname,
      starterGroup: group.id,
      activeTamer: input.tamer,
      bits: START_BITS,
      lastSeenAt: now,
    })
    .returning({ id: accounts.id })
  if (!account) throw new Error('account insert returned nothing')
  await tx.insert(identities).values({
    provider: input.provider,
    providerUserId: input.providerUserId,
    accountId: account.id,
  })
  // The alpha opens every Tamer from the start (PROG10; the responsible's decision). At launch the
  // account gets only the chosen one.
  await tx
    .insert(tamers)
    .values(Object.keys(world.tamers).map((tamer) => ({ accountId: account.id, tamer })))
  await addItem(tx, account.id, potionItem('small'), START_POTIONS)
  const starters = await tx
    .insert(digimon)
    .values(
      group.digimon.map((species) => ({
        accountId: account.id,
        species,
        level: group.level,
        size: 100,
        originGrade: STARTER_ORIGIN.grade,
        originUpgrade: STARTER_ORIGIN.upgrade,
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
