import { randomUUID } from 'node:crypto'
import {
  convertDna,
  dismissPrice,
  EGG_LIMIT,
  eggPrice,
  evolve,
  fightBoss,
  fuse,
  hatch,
  hatchDurationMs,
  openMaps,
  POTIONS,
  upgradeEgg,
  upgradeEnergyCost,
  type World,
} from '@dmi/game'
import {
  type BossResponse,
  bossRequest,
  buyPotionsRequest,
  evolveRequest,
  exchangeRequest,
  farmRequest,
  fuseRequest,
  type GameState,
  type HatchResponse,
  incubateRequest,
  potionSelectionRequest,
  potionThresholdRequest,
  tamerRequest,
  teamRequest,
  type UpgradeResponse,
  upgradeRequest,
} from '@dmi/protocol'
import { and, count, eq, inArray } from 'drizzle-orm'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import { z } from 'zod'
import type { Deps } from '../app'
import { requireAccount } from '../auth/sessions'
import type { Database } from '../db/client'
import {
  accounts,
  bossWins,
  digimon,
  eggs,
  farms,
  incubations,
  lineData,
  tamers,
} from '../db/schema'
import { HttpError } from '../http'
import {
  addBits,
  addDna,
  addItem,
  itemCount,
  readState,
  settleAccount,
  speciesOf,
  toDigimon,
  unlockGroupTamers,
} from './state'

// What a game route works with: the transaction, the settled account and the request time.
interface Play {
  tx: Database
  accountId: string
  now: number
  world: World
}

const idParams = z.object({ id: z.uuid() })

async function account(tx: Database, accountId: string) {
  const [row] = await tx.select().from(accounts).where(eq(accounts.id, accountId))
  if (!row) throw new HttpError(404, 'account-not-found')
  return row
}

async function farmOf(tx: Database, accountId: string) {
  const [row] = await tx.select().from(farms).where(eq(farms.accountId, accountId))
  if (!row) throw new HttpError(404, 'account-not-found')
  return row
}

async function ownedDigimon(tx: Database, accountId: string, id: string) {
  const [row] = await tx
    .select()
    .from(digimon)
    .where(and(eq(digimon.accountId, accountId), eq(digimon.id, id)))
  if (!row) throw new HttpError(404, 'digimon-not-found')
  return row
}

async function ownedEgg(tx: Database, accountId: string, id: string) {
  const [row] = await tx
    .select()
    .from(eggs)
    .where(and(eq(eggs.accountId, accountId), eq(eggs.id, id)))
  if (!row) throw new HttpError(404, 'egg-not-found')
  return row
}

async function spendBits(tx: Database, accountId: string, amount: number) {
  if ((await account(tx, accountId)).bits < amount) throw new HttpError(409, 'not-enough-bits')
  await addBits(tx, accountId, -amount)
}

async function open(tx: Database, accountId: string, world: World): Promise<string[]> {
  const wins = await tx
    .select({ map: bossWins.map })
    .from(bossWins)
    .where(eq(bossWins.accountId, accountId))
  const levels = await tx
    .select({ level: tamers.level })
    .from(tamers)
    .where(eq(tamers.accountId, accountId))
  return openMaps({
    maps: world.maps,
    bossesDefeated: wins.map(({ map }) => map),
    tamerLevel: Math.max(1, ...levels.map(({ level }) => level)),
  })
}

export function registerGameRoutes(app: FastifyInstance, deps: Deps) {
  const { db, clock, world } = deps

  // Every game route settles the farm first, in the same transaction as its own work.
  async function play<T = undefined>(
    request: FastifyRequest,
    work?: (play: Play) => Promise<T>,
  ): Promise<{ state: GameState; result: T | undefined }> {
    const now = clock()
    const accountId = await requireAccount(db, request, now)
    return db.transaction(async (tx) => {
      const sinceLastVisit = await settleAccount(tx, accountId, now, world)
      const result = work ? await work({ tx, accountId, now, world }) : undefined
      return { state: await readState(tx, accountId, now, world, sinceLastVisit), result }
    })
  }

  const stateOnly = async <T>(request: FastifyRequest, work?: (play: Play) => Promise<T>) =>
    (await play(request, work)).state

  app.get('/api/me', (request) => stateOnly(request))

  app.put('/api/team', (request) =>
    stateOnly(request, async ({ tx, accountId, now }) => {
      const { digimon: ids } = teamRequest.parse(request.body)
      if (new Set(ids).size !== ids.length) throw new HttpError(409, 'duplicate-digimon')
      const owned = await tx
        .select({ id: digimon.id })
        .from(digimon)
        .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, ids)))
      if (owned.length !== ids.length) throw new HttpError(404, 'digimon-not-found')
      // The battle in progress is dropped; the new team starts fighting now.
      await tx
        .update(farms)
        .set({ team: ids, nextBattleAt: now })
        .where(eq(farms.accountId, accountId))
    }),
  )

  app.put('/api/tamer', (request) =>
    stateOnly(request, async ({ tx, accountId, now }) => {
      const { tamer } = tamerRequest.parse(request.body)
      const [owned] = await tx
        .select()
        .from(tamers)
        .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, tamer)))
      if (!owned) throw new HttpError(404, 'tamer-not-found')
      await tx.update(accounts).set({ activeTamer: tamer }).where(eq(accounts.id, accountId))
      await tx.update(farms).set({ nextBattleAt: now }).where(eq(farms.accountId, accountId))
    }),
  )

  app.put('/api/farm', (request) =>
    stateOnly(request, async ({ tx, accountId, now, world }) => {
      const { map } = farmRequest.parse(request.body)
      if (!(await open(tx, accountId, world)).includes(map)) throw new HttpError(409, 'map-locked')
      await tx
        .update(farms)
        .set({ map, status: 'farming', nextBattleAt: now })
        .where(eq(farms.accountId, accountId))
    }),
  )

  // The Hub has no combat: going there stops the farm and heals every Digimon.
  app.post('/api/hub', (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      await tx.update(farms).set({ status: 'stopped' }).where(eq(farms.accountId, accountId))
      await tx.update(digimon).set({ hp: null }).where(eq(digimon.accountId, accountId))
    }),
  )

  app.put('/api/potions/threshold', (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { threshold } = potionThresholdRequest.parse(request.body)
      await tx
        .update(accounts)
        .set({ potionThreshold: threshold })
        .where(eq(accounts.id, accountId))
    }),
  )

  app.post('/api/shop/potions', (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { potion, quantity } = buyPotionsRequest.parse(request.body)
      await spendBits(tx, accountId, quantity * POTIONS[potion].price)
      await addItem(tx, accountId, `potion:${potion}`, quantity)
    }),
  )

  app.put('/api/potions/selection', (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { potion } = potionSelectionRequest.parse(request.body)
      await tx.update(accounts).set({ potion }).where(eq(accounts.id, accountId))
    }),
  )

  app.post('/api/exchange', (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const conversion = exchangeRequest.parse(request.body)
      const { line, reward } = conversion
      if (reward === 'egg') {
        const [eggCount] = await tx
          .select({ value: count() })
          .from(eggs)
          .where(eq(eggs.accountId, accountId))
        if ((eggCount?.value ?? 0) >= EGG_LIMIT) throw new HttpError(409, 'egg-limit')
      }
      const [row] = await tx
        .select({ amount: lineData.amount })
        .from(lineData)
        .where(and(eq(lineData.accountId, accountId), eq(lineData.line, line)))
      const current = await account(tx, accountId)
      const result = convertDna({
        line,
        dna: row?.amount ?? 0,
        bits: current.bits,
        reward,
        ...(conversion.reward === 'energy' ? { quantity: conversion.quantity } : {}),
        seed: randomUUID(),
      })
      if (result.kind === 'refused') {
        throw new HttpError(
          409,
          result.reason === 'notEnoughBits' ? 'not-enough-bits' : 'not-enough-dna',
        )
      }
      await addDna(tx, accountId, line, result.dna - (row?.amount ?? 0))
      await addBits(tx, accountId, result.bits - current.bits)
      if (result.kind === 'egg') await tx.insert(eggs).values({ accountId, ...result.egg })
      else await addItem(tx, accountId, 'energy', result.energy)
    }),
  )

  app.post('/api/eggs/:id/upgrade', async (request): Promise<UpgradeResponse> => {
    const { id } = idParams.parse(request.params)
    const { protect } = upgradeRequest.parse(request.body)
    const { state, result } = await play(request, async ({ tx, accountId }) => {
      const egg = await ownedEgg(tx, accountId, id)
      const energyCost = upgradeEnergyCost(egg.upgrade)
      if ((await itemCount(tx, accountId, 'energy')) < energyCost) {
        throw new HttpError(409, 'not-enough-energy')
      }
      if (protect && (await itemCount(tx, accountId, 'protection')) < 1) {
        throw new HttpError(409, 'no-protection')
      }
      const attempt = upgradeEgg({ egg, protect, seed: randomUUID() })
      if (attempt.outcome === 'refused') throw new HttpError(409, 'egg-maxed')
      await addItem(tx, accountId, 'energy', -energyCost)
      if (attempt.outcome === 'destroyed') {
        await tx.delete(eggs).where(eq(eggs.id, id))
      } else {
        await tx.update(eggs).set({ upgrade: attempt.egg.upgrade }).where(eq(eggs.id, id))
        // Protection is spent only when it stopped a destruction.
        if (attempt.outcome === 'protected') await addItem(tx, accountId, 'protection', -1)
      }
      return { outcome: attempt.outcome }
    })
    if (!result) throw new Error('upgrade produced no result')
    return { state, result }
  })

  app.post('/api/eggs/:id/sell', (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { id } = idParams.parse(request.params)
      const egg = await ownedEgg(tx, accountId, id)
      await tx.delete(eggs).where(eq(eggs.id, id))
      await addBits(tx, accountId, eggPrice(egg.grade))
    }),
  )

  app.post('/api/incubator', (request) =>
    stateOnly(request, async ({ tx, accountId, now }) => {
      const { egg: id } = incubateRequest.parse(request.body)
      const [busy] = await tx.select().from(incubations).where(eq(incubations.accountId, accountId))
      if (busy) throw new HttpError(409, 'incubator-busy')
      const egg = await ownedEgg(tx, accountId, id)
      await tx.delete(eggs).where(eq(eggs.id, id))
      await tx.insert(incubations).values({
        accountId,
        line: egg.line,
        grade: egg.grade,
        upgrade: egg.upgrade,
        startedAt: now,
        readyAt: now + hatchDurationMs(egg.grade),
      })
    }),
  )

  // Cancelling gives the egg back as it was.
  app.delete('/api/incubator', (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const [incubation] = await tx
        .select()
        .from(incubations)
        .where(eq(incubations.accountId, accountId))
      if (!incubation) throw new HttpError(404, 'incubator-empty')
      const [eggCount] = await tx
        .select({ value: count() })
        .from(eggs)
        .where(eq(eggs.accountId, accountId))
      if ((eggCount?.value ?? 0) >= EGG_LIMIT) throw new HttpError(409, 'egg-limit')
      await tx.delete(incubations).where(eq(incubations.accountId, accountId))
      const { line, grade, upgrade } = incubation
      await tx.insert(eggs).values({ accountId, line, grade, upgrade })
    }),
  )

  app.post('/api/incubator/collect', async (request): Promise<HatchResponse> => {
    const { state, result } = await play(request, async ({ tx, accountId, now }) => {
      const [incubation] = await tx
        .select()
        .from(incubations)
        .where(eq(incubations.accountId, accountId))
      if (!incubation) throw new HttpError(404, 'incubator-empty')
      if (now < incubation.readyAt) throw new HttpError(409, 'not-ready')
      // The size is drawn here, on the server, with a seed nobody saw before (docs/DECISIONS.md).
      const born = hatch({ egg: incubation, seed: randomUUID() })
      await tx.delete(incubations).where(eq(incubations.accountId, accountId))
      const [row] = await tx
        .insert(digimon)
        .values({
          accountId,
          species: born.species,
          level: born.level,
          xp: born.xp,
          size: born.size,
          originGrade: incubation.grade,
          originUpgrade: incubation.upgrade,
        })
        .returning({ id: digimon.id })
      if (!row) throw new Error('hatch insert returned nothing')
      return { digimon: row.id }
    })
    if (!result) throw new Error('hatch produced no result')
    return { state, result }
  })

  app.post('/api/digimon/:id/evolve', (request) =>
    stateOnly(request, async ({ tx, accountId, world }) => {
      const { id } = idParams.parse(request.params)
      const { to } = evolveRequest.parse(request.body)
      const row = await ownedDigimon(tx, accountId, id)
      const edge = world.evolutions.find(
        ({ from, to: target }) => from === row.species && target === to,
      )
      if (!edge) throw new HttpError(409, 'no-such-evolution')
      const result = evolve({
        digimon: toDigimon(row),
        evolution: edge,
        chips: await itemCount(tx, accountId, `chip:${edge.chip}`),
      })
      if (result.kind === 'refused')
        throw new HttpError(409, result.reason === 'levelTooLow' ? 'level-too-low' : 'missing-chip')
      await addItem(tx, accountId, `chip:${result.chip}`, -1)
      // A new species changes max HP, so evolving leaves the Digimon at full HP (provisional).
      await tx
        .update(digimon)
        .set({ species: result.digimon.species, hp: null })
        .where(eq(digimon.id, id))
    }),
  )

  app.post('/api/fusion', async (request): Promise<HatchResponse> => {
    const { first, second } = fuseRequest.parse(request.body)
    const { state, result } = await play(request, async ({ tx, accountId, world }) => {
      if (first === second) throw new HttpError(409, 'same-digimon')
      const rows = [
        await ownedDigimon(tx, accountId, first),
        await ownedDigimon(tx, accountId, second),
      ]
      const team = (await farmOf(tx, accountId)).team
      if (rows.some(({ id }) => team.includes(id))) throw new HttpError(409, 'in-team')
      const [a, b] = rows
      if (!a || !b) throw new HttpError(404, 'digimon-not-found')
      const recipe = world.recipes.find(
        ({ parents: [x, y] }) =>
          (x === a.species && y === b.species) || (x === b.species && y === a.species),
      )
      if (!recipe) throw new HttpError(409, 'no-recipe')
      const fused = fuse({
        first: toDigimon(a),
        second: toDigimon(b),
        recipe,
        bits: (await account(tx, accountId)).bits,
      })
      if (fused.kind === 'refused') {
        throw new HttpError(
          409,
          fused.reason === 'notEnoughBits' ? 'not-enough-bits' : 'level-too-low',
        )
      }
      await tx.delete(digimon).where(inArray(digimon.id, [a.id, b.id]))
      await tx.update(accounts).set({ bits: fused.bits }).where(eq(accounts.id, accountId))
      const [row] = await tx
        .insert(digimon)
        .values({
          accountId,
          species: fused.digimon.species,
          level: fused.digimon.level,
          size: fused.digimon.size,
        })
        .returning({ id: digimon.id })
      if (!row) throw new Error('fusion insert returned nothing')
      return { digimon: row.id }
    })
    if (!result) throw new Error('fusion produced no result')
    return { state, result }
  })

  app.post('/api/digimon/:id/dismiss', (request) =>
    stateOnly(request, async ({ tx, accountId, world }) => {
      const { id } = idParams.parse(request.params)
      const row = await ownedDigimon(tx, accountId, id)
      if ((await farmOf(tx, accountId)).team.includes(id)) throw new HttpError(409, 'in-team')
      await tx.delete(digimon).where(eq(digimon.id, id))
      await addBits(
        tx,
        accountId,
        dismissPrice({ level: row.level, stage: speciesOf(world, row.species).stage }),
      )
    }),
  )

  app.post('/api/boss', async (request): Promise<BossResponse> => {
    const { map } = bossRequest.parse(request.body)
    const { state, result } = await play(request, async ({ tx, accountId, now, world }) => {
      if (!(await open(tx, accountId, world)).includes(map)) throw new HttpError(409, 'map-locked')
      const { team: ids } = await farmOf(tx, accountId)
      const rows = ids.length
        ? await tx
            .select()
            .from(digimon)
            .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, ids)))
        : []
      const members = ids.flatMap((id) => rows.filter((row) => row.id === id))
      const { activeTamer } = await account(tx, accountId)
      const [tamer] = await tx
        .select()
        .from(tamers)
        .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, activeTamer)))
      if (!tamer) throw new Error(`account ${accountId} has no active Tamer`)
      const [win] = await tx
        .select()
        .from(bossWins)
        .where(and(eq(bossWins.accountId, accountId), eq(bossWins.map, map)))

      const fight = fightBoss({
        team: members.map(toDigimon),
        tamer: { id: tamer.tamer, level: tamer.level, xp: tamer.xp },
        map,
        world,
        lastWinAt: win?.lastWinAt ?? null,
        now,
      })
      if (fight.kind === 'refused') {
        throw new HttpError(409, fight.reason === 'cooldown' ? 'boss-cooldown' : 'no-boss')
      }
      if (fight.victory) {
        for (const [index, member] of fight.team.entries()) {
          const row = members[index]
          if (row)
            await tx
              .update(digimon)
              .set({ level: member.level, xp: member.xp })
              .where(eq(digimon.id, row.id))
        }
        await tx
          .update(tamers)
          .set({ level: fight.tamer.level, xp: fight.tamer.xp })
          .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, tamer.tamer)))
        for (const [line, amount] of Object.entries(fight.dna))
          await addDna(tx, accountId, line, amount)
        await addBits(tx, accountId, fight.bits)
        await tx
          .insert(bossWins)
          .values({ accountId, map, lastWinAt: now })
          .onConflictDoUpdate({
            target: [bossWins.accountId, bossWins.map],
            set: { lastWinAt: now },
          })
        await unlockGroupTamers(tx, accountId, world)
      }
      return { victory: fight.victory, log: fight.log }
    })
    if (!result) throw new Error('boss fight produced no result')
    return { state, result }
  })
}
