import { randomBytes } from 'node:crypto'
import {
  BOSS_CYCLE_MS,
  bossBattleIndex,
  bossSoon,
  ceilHundredths,
  EGG_LIMIT,
  hasBossClock,
  POTIONS,
  type World,
} from '@dmi/game'
import {
  type AdminCommand,
  adminCommand,
  type SinceLastVisit,
  testAccountRequest,
} from '@dmi/protocol'
import { and, eq, sql } from 'drizzle-orm'
import type { FastifyInstance } from 'fastify'
import type { Deps } from '../app'
import { requireAccount, startSession } from '../auth/sessions'
import type { Database } from '../db/client'
import {
  accounts,
  bossWins,
  digimon,
  dna,
  eggs,
  farms,
  incubations,
  inventory,
  tamers,
} from '../db/schema'
import {
  createAccount,
  eggCount,
  NOTHING_NEW,
  readFarm,
  readState,
  settleAccount,
} from '../game/state'
import { HttpError } from '../http'

/**
 * The admin panel's routes, registered only with ADMIN_TOOLS on. A command rewrites the signed-in
 * account between two settlements at the same instant: the first keeps the farm honest up to now,
 * the second applies what the command made due, like an egg ready to hatch or time spent away.
 */
export function registerAdminRoutes(app: FastifyInstance, deps: Deps) {
  const { db, clock, world, secureCookies } = deps

  app.post('/api/admin/commands', async (request) => {
    const command = adminCommand.parse(request.body)
    const now = clock()
    const accountId = await requireAccount(db, request, now)
    return db.transaction(async (tx) => {
      const before = await settleAccount(tx, accountId, now, world)
      await apply(tx, { accountId, now, world }, command)
      const after = await settleAccount(tx, accountId, now, world)
      return readState(tx, accountId, now, world, merge(before, after))
    })
  })

  app.post('/api/admin/accounts', async (request, reply) => {
    const { starterGroup, tamer } = testAccountRequest.parse(request.body)
    const now = clock()
    // The nickname doubles as the dev-login user, to come back to the account later.
    const nickname = `teste_${randomBytes(4).toString('hex')}`
    const state = await db.transaction(async (tx) => {
      const accountId = await createAccount(
        tx,
        { provider: 'dev', providerUserId: nickname, nickname, starterGroup, tamer },
        now,
        world,
      )
      await startSession(tx, reply, accountId, now, secureCookies)
      return readState(tx, accountId, now, world, NOTHING_NEW)
    })
    return reply.status(201).send(state)
  })
}

interface Target {
  accountId: string
  now: number
  world: World
}

function lineIds(world: World): Set<string> {
  return new Set(Object.values(world.species).map(({ line }) => line))
}

function itemIds(world: World): Set<string> {
  return new Set([
    ...Object.keys(POTIONS).map((kind) => `potion:${kind}`),
    'protection',
    'energy',
    'ticket',
    ...world.chips.map((chip) => `chip:${chip}`),
  ])
}

async function apply(tx: Database, { accountId, now, world }: Target, command: AdminCommand) {
  const mine = eq(farms.accountId, accountId)
  switch (command.kind) {
    case 'bits':
      await tx.update(accounts).set({ bits: command.bits }).where(eq(accounts.id, accountId))
      return
    case 'accountLevel':
      await tx
        .update(accounts)
        .set({ level: command.level, xp: 0 })
        .where(eq(accounts.id, accountId))
      return
    case 'tamerLevel': {
      const updated = await tx
        .update(tamers)
        .set({ level: command.level, xp: 0 })
        .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, command.tamer)))
        .returning({ tamer: tamers.tamer })
      if (!updated.length) throw new HttpError(404, 'tamer-not-found')
      return
    }
    case 'item':
      if (!itemIds(world).has(command.item)) throw new HttpError(404, 'item-not-found')
      await tx
        .insert(inventory)
        .values({ accountId, item: command.item, quantity: command.quantity })
        .onConflictDoUpdate({
          target: [inventory.accountId, inventory.item],
          set: { quantity: command.quantity },
        })
      return
    case 'dna':
      if (!lineIds(world).has(command.line)) throw new HttpError(404, 'line-not-found')
      await tx
        .insert(dna)
        .values({ accountId, line: command.line, amount: command.amount })
        .onConflictDoUpdate({ target: [dna.accountId, dna.line], set: { amount: command.amount } })
      return
    case 'addDigimon':
      if (!world.species[command.species]) throw new HttpError(404, 'species-not-found')
      await tx.insert(digimon).values({
        accountId,
        species: command.species,
        level: command.level,
        size: ceilHundredths(command.size),
        originGrade: command.grade,
        originUpgrade: command.upgrade,
      })
      return
    case 'editDigimon': {
      // A new level or size changes max HP, so the Digimon comes back at full HP.
      const updated = await tx
        .update(digimon)
        .set({
          ...(command.level !== undefined ? { level: command.level, xp: 0 } : {}),
          ...(command.size !== undefined ? { size: ceilHundredths(command.size) } : {}),
          hp: null,
        })
        .where(and(eq(digimon.accountId, accountId), eq(digimon.id, command.digimon)))
        .returning({ id: digimon.id })
      if (!updated.length) throw new HttpError(404, 'digimon-not-found')
      return
    }
    case 'addEggs':
      if (!lineIds(world).has(command.line)) throw new HttpError(404, 'line-not-found')
      if ((await eggCount(tx, accountId)) + command.count > EGG_LIMIT) {
        throw new HttpError(409, 'egg-limit')
      }
      await tx.insert(eggs).values(
        Array.from({ length: command.count }, () => ({
          accountId,
          line: command.line,
          grade: command.grade,
          upgrade: command.upgrade,
        })),
      )
      return
    case 'hatchNow': {
      const updated = await tx
        .update(incubations)
        .set({ readyAt: now })
        .where(eq(incubations.accountId, accountId))
        .returning({ line: incubations.line })
      if (!updated.length) throw new HttpError(409, 'incubator-empty')
      return
    }
    case 'bossNow': {
      const [farm] = await tx.select().from(farms).where(mine)
      if (!farm) throw new HttpError(404, 'account-not-found')
      if (!farm.team.length) throw new HttpError(409, 'no-team')
      const map = world.maps.find(({ id }) => id === farm.map)
      if (!map || !hasBossClock(map)) {
        throw new HttpError(409, 'no-boss')
      }
      // A full clock and a battle index whose roll hits: the battle that starts now is the boss.
      await tx
        .update(farms)
        .set({
          status: 'farming',
          leftAt: null,
          nextBattleAt: now,
          battleIndex: bossBattleIndex(farm.id, farm.battleIndex),
          bossClocks: { ...farm.bossClocks, [farm.map]: BOSS_CYCLE_MS },
        })
        .where(mine)
      return
    }
    case 'bossSoon': {
      const [row] = await tx.select().from(farms).where(mine)
      const map = world.maps.find(({ id }) => id === row?.map)
      if (!map || !hasBossClock(map)) throw new HttpError(409, 'no-boss')
      const read = await readFarm(tx, accountId, now, world)
      if (!read) throw new HttpError(409, 'no-team')
      const soon = bossSoon({ ...read, world, now, leadMs: command.seconds * 1_000 })
      await tx
        .update(farms)
        .set({
          status: soon.status,
          leftAt: soon.leftAt,
          nextBattleAt: soon.nextBattleAt,
          battleIndex: soon.battleIndex,
          bossClocks: soon.bossClocks,
        })
        .where(mine)
      return
    }
    case 'defeatBoss':
      if (!world.maps.some(({ id }) => id === command.map))
        throw new HttpError(404, 'map-not-found')
      await tx
        .insert(bossWins)
        .values({ accountId, map: command.map, lastWinAt: now })
        .onConflictDoUpdate({
          target: [bossWins.accountId, bossWins.map],
          set: { lastWinAt: now },
        })
      return
    case 'absence': {
      const ms = command.minutes * 60_000
      await tx
        .update(farms)
        .set({
          settledAt: sql`${farms.settledAt} - ${ms}`,
          nextBattleAt: sql`${farms.nextBattleAt} - ${ms}`,
          leftAt: sql`${farms.leftAt} - ${ms}`,
        })
        .where(mine)
      await tx
        .update(accounts)
        .set({ lastSeenAt: sql`${accounts.lastSeenAt} - ${ms}` })
        .where(eq(accounts.id, accountId))
      await tx
        .update(incubations)
        .set({
          startedAt: sql`${incubations.startedAt} - ${ms}`,
          readyAt: sql`${incubations.readyAt} - ${ms}`,
        })
        .where(eq(incubations.accountId, accountId))
      return
    }
    case 'resetOffline':
      await tx.update(farms).set({ offlineUsedMs: 0 }).where(mine)
      return
    default: {
      const unknown: never = command
      throw new Error(`Unknown admin command ${JSON.stringify(unknown)}`)
    }
  }
}

// The report of both settlements of a command, so the client's session earnings stay whole.
function merge(first: SinceLastVisit, second: SinceLastVisit): SinceLastVisit {
  const sum = (a: Record<string, number>, b: Record<string, number>) => {
    const total = { ...a }
    for (const [key, value] of Object.entries(b)) total[key] = (total[key] ?? 0) + value
    return total
  }
  return {
    victories: first.victories + second.victories,
    bossVictories: first.bossVictories + second.bossVictories,
    defeated: first.defeated || second.defeated,
    bossDefeats: first.bossDefeats + second.bossDefeats,
    bits: first.bits + second.bits,
    dna: sum(first.dna, second.dna),
    tickets: first.tickets + second.tickets,
    chips: sum(first.chips, second.chips),
    protections: first.protections + second.protections,
    potionsUsed: first.potionsUsed + second.potionsUsed,
    offlineMs: first.offlineMs + second.offlineMs,
    eggs: [...first.eggs, ...second.eggs],
    hatched: [...first.hatched, ...second.hatched],
  }
}
