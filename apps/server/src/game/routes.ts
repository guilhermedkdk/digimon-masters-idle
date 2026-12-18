import { randomUUID } from 'node:crypto'
import {
  convertDna,
  EGG_LIMIT,
  evolve,
  formConflicts,
  fuse,
  hasRepeatedForm,
  hatchDurationMs,
  isBossBattle,
  openHunts,
  openMaps,
  openMilestones,
  POTIONS,
  prepareHunt,
  recycleEnergy,
  upgradeEgg,
  type World,
} from '@dmi/game'
import {
  buyPotionsRequest,
  conversionRequest,
  type EvolveResponse,
  evolveRequest,
  farmRequest,
  favoriteRequest,
  fuseRequest,
  type GameState,
  type HatchResponse,
  huntRequest,
  incubateRequest,
  milestoneRequest,
  portraitRequest,
  potionsRequest,
  presetRequest,
  recycleRequest,
  tamerRequest,
  teamRequest,
  type UpgradeResponse,
  upgradeRequest,
} from '@dmi/protocol'
import { and, asc, count, eq, inArray, sql } from 'drizzle-orm'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import { z } from 'zod'
import type { Deps } from '../app'
import { requireAccount, SESSION_COOKIE } from '../auth/sessions'
import type { Database } from '../db/client'
import {
  accounts,
  bossEggs,
  digimon,
  dna,
  eggs,
  farms,
  hunts,
  incubations,
  milestoneClaims,
  NO_EARNINGS,
  presets,
  tamers,
} from '../db/schema'
import { HttpError } from '../http'
import {
  addBits,
  addDna,
  addItem,
  eggCount,
  itemCount,
  potionItem,
  potionStock,
  readState,
  settleAccount,
  storeHp,
  storePotions,
  teamOf,
  toDigimon,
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

// The boss clocks once the battle under way is dropped, by leaving the map or changing the team or
// the Tamer: a boss fight is given up, which zeroes that boss's clock as a defeat would (B7.1).
async function clocksOnDrop(tx: Database, accountId: string, now: number, world: World) {
  const farm = await farmOf(tx, accountId)
  const map = world.maps.find((each) => each.id === farm.map)
  const { [farm.map]: clock = 0, ...others } = farm.bossClocks
  const fighting =
    map !== undefined &&
    farm.status === 'farming' &&
    farm.nextBattleAt <= now &&
    isBossBattle({ map, bossClockMs: clock, battleIndex: farm.battleIndex, seed: farm.id })
  return fighting ? others : farm.bossClocks
}

// The team, the skill order and the Tamer stay as they entered until the Hunt ends (HUNT10).
async function refuseWhileHunting(tx: Database, accountId: string, digimonIds?: readonly string[]) {
  const [hunt] = await tx
    .select({ status: hunts.status })
    .from(hunts)
    .where(eq(hunts.accountId, accountId))
  if (hunt?.status !== 'hunting') return
  if (digimonIds && !(await farmOf(tx, accountId)).team.some((id) => digimonIds.includes(id)))
    return
  throw new HttpError(409, 'hunting')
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

const PRESET_LIMIT = 10 // approved (INV9): presets the account can keep

// Counted per session, across every game route: a player behind a shared address (mobile carriers
// put many people on one) keeps their own budget. The game polls every 30 s and asks once per
// battle, so this only stops a flood, which would hold a pool connection for each settlement.
const GAME_LIMIT = {
  config: {
    rateLimit: {
      max: 300,
      timeWindow: 60_000,
      groupId: 'game',
      keyGenerator: (request: FastifyRequest) => {
        const session = request.cookies[SESSION_COOKIE]
        return session ? `session:${session}` : `address:${request.ip}`
      },
    },
  },
}

// The species of the given Digimon, in the given order; refuses ids the account does not own.
async function speciesOfTeam(tx: Database, accountId: string, ids: readonly string[]) {
  const rows = await tx
    .select({ id: digimon.id, species: digimon.species })
    .from(digimon)
    .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, [...ids])))
  if (rows.length !== ids.length) throw new HttpError(404, 'digimon-not-found')
  return ids.map((id) => rows.find((row) => row.id === id)?.species ?? '')
}

async function spendBits(tx: Database, accountId: string, amount: number) {
  if ((await account(tx, accountId)).bits < amount) throw new HttpError(409, 'not-enough-bits')
  await addBits(tx, accountId, -amount)
}

async function open(tx: Database, accountId: string, world: World): Promise<string[]> {
  const [account] = await tx
    .select({ level: accounts.level })
    .from(accounts)
    .where(eq(accounts.id, accountId))
  return openMaps({ maps: world.maps, accountLevel: account?.level ?? 1 })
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

  app.get('/api/me', GAME_LIMIT, (request) => stateOnly(request))

  app.put('/api/team', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, now, world }) => {
      const { digimon: ids, skillOrder = ids } = teamRequest.parse(request.body)
      await refuseWhileHunting(tx, accountId)
      if (new Set(ids).size !== ids.length) throw new HttpError(409, 'duplicate-digimon')
      if (hasRepeatedForm(await speciesOfTeam(tx, accountId, ids), world.species)) {
        throw new HttpError(409, 'repeated-form')
      }
      // The battle in progress is dropped; the new team starts fighting now.
      const bossClocks = await clocksOnDrop(tx, accountId, now, world)
      await tx
        .update(farms)
        .set({ team: ids, skillOrder, nextBattleAt: now, bossClocks })
        .where(eq(farms.accountId, accountId))
    }),
  )

  app.put('/api/tamer', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, now, world }) => {
      const { tamer } = tamerRequest.parse(request.body)
      await refuseWhileHunting(tx, accountId)
      const [owned] = await tx
        .select()
        .from(tamers)
        .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, tamer)))
      if (!owned) throw new HttpError(404, 'tamer-not-found')
      await tx.update(accounts).set({ activeTamer: tamer }).where(eq(accounts.id, accountId))
      const bossClocks = await clocksOnDrop(tx, accountId, now, world)
      await tx
        .update(farms)
        .set({ nextBattleAt: now, bossClocks })
        .where(eq(farms.accountId, accountId))
    }),
  )

  // PROVISIONAL (docs/SPEC.md, Lacunas): the portrait is checked when picked and kept after its
  // Digimon leaves the collection.
  app.put('/api/portrait', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { portrait } = portraitRequest.parse(request.body)
      if (portrait?.kind === 'tamer') {
        const [owned] = await tx
          .select({ tamer: tamers.tamer })
          .from(tamers)
          .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, portrait.id)))
        if (!owned) throw new HttpError(404, 'tamer-not-found')
      }
      if (portrait?.kind === 'species') {
        const [owned] = await tx
          .select({ id: digimon.id })
          .from(digimon)
          .where(and(eq(digimon.accountId, accountId), eq(digimon.species, portrait.id)))
          .limit(1)
        if (!owned) throw new HttpError(404, 'digimon-not-found')
      }
      await tx.update(accounts).set({ portrait }).where(eq(accounts.id, accountId))
    }),
  )

  app.put('/api/farm', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, now, world }) => {
      const { map } = farmRequest.parse(request.body)
      await refuseWhileHunting(tx, accountId)
      if (!(await open(tx, accountId, world)).includes(map)) throw new HttpError(409, 'map-locked')
      const bossClocks = await clocksOnDrop(tx, accountId, now, world)
      const [here] = await tx
        .select({ map: farms.map })
        .from(farms)
        .where(eq(farms.accountId, accountId))
      await tx
        .update(farms)
        // Each map keeps its own boss clock; the settlement already reset them after an absence.
        // Its earnings start over only on another map: the Hub and back keeps them.
        .set({
          map,
          status: 'farming',
          nextBattleAt: now,
          leftAt: null,
          bossClocks,
          ...(here?.map === map ? {} : { earnings: NO_EARNINGS }),
        })
        .where(eq(farms.accountId, accountId))
    }),
  )

  // The Hub has no combat: going there stops the farm and heals every Digimon.
  app.post('/api/hub', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, now, world }) => {
      await refuseWhileHunting(tx, accountId)
      const bossClocks = await clocksOnDrop(tx, accountId, now, world)
      await tx
        .update(farms)
        .set({ status: 'stopped', leftAt: sql`coalesce(${farms.leftAt}, ${now})`, bossClocks })
        .where(eq(farms.accountId, accountId))
      await tx.update(digimon).set({ hp: null }).where(eq(digimon.accountId, accountId))
    }),
  )

  // A Hunt takes the farm team out of the map, as the Hub does, and spends a ticket per victory
  // only (HUNT8 to HUNT10).
  app.post('/api/hunt', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, now, world }) => {
      const { hunt, target } = huntRequest.parse(request.body)
      await refuseWhileHunting(tx, accountId)
      const owner = await account(tx, accountId)
      if (!openHunts({ hunts: world.hunts, accountLevel: owner.level }).includes(hunt)) {
        throw new HttpError(409, 'hunt-locked')
      }
      if ((await itemCount(tx, accountId, 'ticket')) < 1) throw new HttpError(409, 'no-tickets')
      const farm = await farmOf(tx, accountId)
      const rows = farm.team.length
        ? await tx
            .select()
            .from(digimon)
            .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, farm.team)))
        : []
      const fighting = teamOf(rows, farm, world)
      if (!fighting) throw new HttpError(409, 'empty-team')
      const bossClocks = await clocksOnDrop(tx, accountId, now, world)
      // A Hunt is a combat zone, so its time does not count toward HUNT6's ten minutes out of
      // combat; the count starts when the team is back at the Hub.
      await tx
        .update(farms)
        .set({ status: 'stopped', leftAt: null, bossClocks })
        .where(eq(farms.accountId, accountId))
      const potions = await potionStock(tx, accountId)
      const prepared = prepareHunt({ team: fighting.team, potions, world })
      await storeHp(tx, world, fighting.members, prepared.team)
      await storePotions(tx, accountId, potions, prepared.potions)
      const entry = {
        id: randomUUID(),
        hunt,
        target: target === 'all' ? null : target,
        status: 'hunting' as const,
        startedAt: now,
        nextBattleAt: now,
        battleIndex: 0,
        victories: 0,
        chips: 0,
        protections: 0,
        endedAt: null,
        result: null,
      }
      await tx
        .insert(hunts)
        .values({ accountId, ...entry })
        .onConflictDoUpdate({ target: hunts.accountId, set: entry })
    }),
  )

  // Giving up ends the sequence in the Hub: the battle under way gives nothing and spends no ticket
  // (HUNT8, HUNT10).
  app.post('/api/hunt/give-up', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, now }) => {
      const ended = await tx
        .update(hunts)
        .set({ status: 'ended', endedAt: now, result: 'gaveUp' })
        .where(and(eq(hunts.accountId, accountId), eq(hunts.status, 'hunting')))
        .returning({ id: hunts.id })
      if (!ended.length) throw new HttpError(409, 'not-hunting')
      await tx.update(farms).set({ leftAt: now }).where(eq(farms.accountId, accountId))
      const farm = await farmOf(tx, accountId)
      if (farm.team.length) {
        await tx
          .update(digimon)
          .set({ hp: null })
          .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, farm.team)))
      }
    }),
  )

  app.put('/api/potions', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { threshold, auto } = potionsRequest.parse(request.body)
      await tx
        .update(accounts)
        .set({
          ...(threshold !== undefined ? { potionThreshold: threshold } : {}),
          ...(auto !== undefined ? { autoPotion: auto } : {}),
        })
        .where(eq(accounts.id, accountId))
    }),
  )

  app.post('/api/shop/potions', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { potion, quantity } = buyPotionsRequest.parse(request.body)
      await spendBits(tx, accountId, quantity * POTIONS[potion].price)
      await addItem(tx, accountId, potionItem(potion), quantity)
    }),
  )

  app.post('/api/conversion', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const conversion = conversionRequest.parse(request.body)
      // A full egg inventory refuses before anything is spent (INV17).
      if (conversion.reward === 'egg' && (await eggCount(tx, accountId)) >= EGG_LIMIT) {
        throw new HttpError(409, 'egg-limit')
      }
      const [row] = await tx
        .select({ amount: dna.amount })
        .from(dna)
        .where(and(eq(dna.accountId, accountId), eq(dna.line, conversion.line)))
      const held = row?.amount ?? 0
      const bits = (await account(tx, accountId)).bits
      const result = convertDna({ ...conversion, dna: held, bits, seed: randomUUID() })
      if (result.kind === 'refused') {
        throw new HttpError(
          409,
          result.reason === 'notEnoughDna' ? 'not-enough-dna' : 'not-enough-bits',
        )
      }
      await addDna(tx, accountId, conversion.line, result.dna - held)
      if (result.kind === 'egg') {
        await addBits(tx, accountId, result.bits - bits)
        await tx.insert(eggs).values({ accountId, ...result.egg })
      } else {
        await addItem(tx, accountId, 'energy', result.energy)
      }
    }),
  )

  app.post('/api/eggs/:id/upgrade', GAME_LIMIT, async (request): Promise<UpgradeResponse> => {
    const { id } = idParams.parse(request.params)
    const { protect } = upgradeRequest.parse(request.body)
    const { state, result } = await play(request, async ({ tx, accountId }) => {
      const egg = await ownedEgg(tx, accountId, id)
      if (protect && (await itemCount(tx, accountId, 'protection')) < 1) {
        throw new HttpError(409, 'no-protection')
      }
      const energy = await itemCount(tx, accountId, 'energy')
      const attempt = upgradeEgg({ egg, energy, protect, seed: randomUUID() })
      if (attempt.outcome === 'refused') {
        throw new HttpError(409, attempt.reason === 'maxed' ? 'egg-maxed' : 'not-enough-energy')
      }
      await addItem(tx, accountId, 'energy', attempt.energy - energy)
      if (attempt.outcome === 'destroyed') {
        await tx.delete(eggs).where(eq(eggs.id, id))
      } else {
        await tx.update(eggs).set({ upgrade: attempt.egg.upgrade }).where(eq(eggs.id, id))
        // Protection is spent only when it stopped a break (ECO24).
        if (attempt.outcome === 'protected') await addItem(tx, accountId, 'protection', -1)
      }
      return { outcome: attempt.outcome }
    })
    if (!result) throw new Error('upgrade produced no result')
    return { state, result }
  })

  // Recycled eggs give energy by grade; a favorite is kept out of it (INV3, INV4, INV8).
  app.post('/api/eggs/recycle', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { eggs: ids } = recycleRequest.parse(request.body)
      const rows = await tx
        .select()
        .from(eggs)
        .where(and(eq(eggs.accountId, accountId), inArray(eggs.id, ids)))
      if (rows.length !== new Set(ids).size) throw new HttpError(404, 'egg-not-found')
      if (rows.some((row) => row.favorite)) throw new HttpError(409, 'favorite')
      await tx.delete(eggs).where(inArray(eggs.id, ids))
      await addItem(tx, accountId, 'energy', recycleEnergy(rows))
    }),
  )

  app.put('/api/eggs/:id/favorite', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { id } = idParams.parse(request.params)
      const { favorite } = favoriteRequest.parse(request.body)
      await ownedEgg(tx, accountId, id)
      await tx.update(eggs).set({ favorite }).where(eq(eggs.id, id))
    }),
  )

  // Once in, an egg stays until it hatches by itself (INV12).
  app.post('/api/incubator', GAME_LIMIT, (request) =>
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

  app.post('/api/digimon/:id/evolve', GAME_LIMIT, async (request): Promise<EvolveResponse> => {
    const { id } = idParams.parse(request.params)
    const { to } = evolveRequest.parse(request.body)
    const { state, result } = await play(request, async ({ tx, accountId, world }) => {
      await refuseWhileHunting(tx, accountId, [id])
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
      await addItem(tx, accountId, `chip:${result.chip}`, -result.chipCost)
      // A new species changes max HP, so evolving leaves the Digimon at full HP (provisional).
      await tx
        .update(digimon)
        .set({ species: result.digimon.species, hp: null })
        .where(eq(digimon.id, id))
      return { removed: await settleRepeatedForms(tx, accountId, world) }
    })
    if (!result) throw new Error('evolution produced no result')
    return { state, result }
  })

  // A Jogress takes its parents out of the team and of every preset (J11); the new Digimon joins
  // the collection and the player puts it in the team by hand.
  app.post('/api/fusion', GAME_LIMIT, async (request): Promise<HatchResponse> => {
    const { first, second } = fuseRequest.parse(request.body)
    const { state, result } = await play(request, async ({ tx, accountId, now, world }) => {
      if (first === second) throw new HttpError(409, 'same-digimon')
      await refuseWhileHunting(tx, accountId, [first, second])
      const [a, b] = [
        await ownedDigimon(tx, accountId, first),
        await ownedDigimon(tx, accountId, second),
      ]
      const recipe = world.recipes.find(
        ({ parents: [x, y] }) =>
          (x === a.species && y === b.species) || (x === b.species && y === a.species),
      )
      if (!recipe) throw new HttpError(409, 'no-recipe')
      const chipItem = `chip:${recipe.chip}`
      const fused = fuse({
        first: toDigimon(a),
        second: toDigimon(b),
        recipe,
        chips: await itemCount(tx, accountId, chipItem),
      })
      if (fused.kind === 'refused') {
        throw new HttpError(409, fused.reason === 'missingChip' ? 'missing-chip' : 'level-too-low')
      }
      const parents = [a.id, b.id]
      const farm = await farmOf(tx, accountId)
      if (parents.some((id) => farm.team.includes(id))) {
        const team = farm.team.filter((id) => !parents.includes(id))
        await tx
          .update(farms)
          .set({
            team,
            skillOrder: farm.skillOrder.filter((id) => !parents.includes(id)),
            ...(team.length
              ? {}
              : { status: 'stopped' as const, leftAt: sql`coalesce(${farms.leftAt}, ${now})` }),
          })
          .where(eq(farms.accountId, accountId))
      }
      // A preset that held a parent stays as it was, blocked until edited (J11, INV14).
      await tx.delete(digimon).where(inArray(digimon.id, parents))
      await addItem(tx, accountId, chipItem, -recipe.chipCost)
      const [row] = await tx
        .insert(digimon)
        .values({
          accountId,
          species: fused.digimon.species,
          level: fused.digimon.level,
          xp: fused.digimon.xp,
          reserve: fused.digimon.reserve,
          size: fused.digimon.size,
          originGrade: fused.digimon.origin?.grade ?? null,
          originUpgrade: fused.digimon.origin?.upgrade ?? null,
          provenance: [a, b].map((parent) => ({
            species: parent.species,
            level: parent.level,
            xp: parent.xp,
            size: parent.size,
            grade: parent.originGrade,
            upgrade: parent.originUpgrade,
          })),
        })
        .returning({ id: digimon.id })
      if (!row) throw new Error('fusion insert returned nothing')
      return { digimon: row.id }
    })
    if (!result) throw new Error('fusion produced no result')
    return { state, result }
  })

  app.put('/api/digimon/:id/favorite', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { id } = idParams.parse(request.params)
      const { favorite } = favoriteRequest.parse(request.body)
      await ownedDigimon(tx, accountId, id)
      await tx.update(digimon).set({ favorite }).where(eq(digimon.id, id))
    }),
  )

  app.post('/api/boss-eggs/claim', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const room = EGG_LIMIT - (await eggCount(tx, accountId))
      if (room <= 0) throw new HttpError(409, 'egg-limit')
      const oldest = await tx
        .select()
        .from(bossEggs)
        .where(eq(bossEggs.accountId, accountId))
        .orderBy(asc(bossEggs.seq))
        .limit(room)
      if (!oldest.length) return
      await tx.delete(bossEggs).where(
        inArray(
          bossEggs.id,
          oldest.map(({ id }) => id),
        ),
      )
      await tx
        .insert(eggs)
        .values(oldest.map(({ line, grade }) => ({ accountId, line, grade, upgrade: 0 })))
    }),
  )

  app.post('/api/milestones', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, world }) => {
      const { track, level } = milestoneRequest.parse(request.body)
      const owner = await account(tx, accountId)
      const tamerRow =
        track === 'account'
          ? null
          : (
              await tx
                .select()
                .from(tamers)
                .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, track)))
            )[0]
      if (track !== 'account' && !tamerRow) throw new HttpError(404, 'tamer-not-found')
      const claimed = await tx
        .select({ level: milestoneClaims.level })
        .from(milestoneClaims)
        .where(and(eq(milestoneClaims.accountId, accountId), eq(milestoneClaims.track, track)))
      const milestone = openMilestones({
        track: track === 'account' ? world.tracks.account : world.tracks.tamer,
        level: tamerRow ? tamerRow.level : owner.level,
        claimed: claimed.map((each) => each.level),
      }).find((each) => each.level === level)
      if (!milestone) throw new HttpError(409, 'milestone-closed')
      const partner = tamerRow ? world.tamers[tamerRow.tamer]?.partner : undefined
      if (milestone.partnerEgg && partner) {
        // An egg reward waits, unclaimed, until the egg inventory has room (INV17).
        if ((await eggCount(tx, accountId)) >= EGG_LIMIT) throw new HttpError(409, 'egg-limit')
        await tx
          .insert(eggs)
          .values({ accountId, line: partner, grade: milestone.partnerEgg, upgrade: 0 })
      }
      await addBits(tx, accountId, milestone.bits)
      if (milestone.potions) {
        await addItem(tx, accountId, potionItem(milestone.potions.kind), milestone.potions.count)
      }
      const [chip] = world.chips
      if (chip) await addItem(tx, accountId, `chip:${chip}`, milestone.chips)
      await addItem(tx, accountId, 'protection', milestone.protections)
      await tx.insert(milestoneClaims).values({ accountId, track, level })
    }),
  )

  app.post('/api/presets', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { name } = presetRequest.parse(request.body)
      const [held] = await tx
        .select({ value: count() })
        .from(presets)
        .where(eq(presets.accountId, accountId))
      if ((held?.value ?? 0) >= PRESET_LIMIT) throw new HttpError(409, 'preset-limit')
      const owner = await account(tx, accountId)
      const farm = await farmOf(tx, accountId)
      await tx.insert(presets).values({
        accountId,
        name,
        team: farm.team,
        skillOrder: farm.skillOrder,
        tamer: owner.activeTamer,
        potionThreshold: owner.potionThreshold,
        autoPotion: owner.autoPotion,
      })
    }),
  )

  // A preset goes back in play like a new team, outside the battle that was running (INV14).
  app.post('/api/presets/:id/apply', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId, now, world }) => {
      const { id } = idParams.parse(request.params)
      await refuseWhileHunting(tx, accountId)
      const [preset] = await tx
        .select()
        .from(presets)
        .where(and(eq(presets.accountId, accountId), eq(presets.id, id)))
      if (!preset) throw new HttpError(404, 'preset-not-found')
      const species = await speciesOfTeam(tx, accountId, preset.team).catch(() => null)
      if (!species || hasRepeatedForm(species, world.species))
        throw new HttpError(409, 'preset-invalid')
      const [tamer] = await tx
        .select()
        .from(tamers)
        .where(and(eq(tamers.accountId, accountId), eq(tamers.tamer, preset.tamer)))
      if (!tamer) throw new HttpError(409, 'preset-invalid')
      const bossClocks = await clocksOnDrop(tx, accountId, now, world)
      await tx
        .update(farms)
        .set({ team: preset.team, skillOrder: preset.skillOrder, nextBattleAt: now, bossClocks })
        .where(eq(farms.accountId, accountId))
      await tx
        .update(accounts)
        .set({
          activeTamer: preset.tamer,
          potionThreshold: preset.potionThreshold,
          autoPotion: preset.autoPotion,
        })
        .where(eq(accounts.id, accountId))
    }),
  )

  // Editing a preset saves the current team and settings into it, under the same name; it is how a
  // preset blocked by a Jogress or an evolution gets fixed (INV14).
  app.put('/api/presets/:id', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { id } = idParams.parse(request.params)
      const owner = await account(tx, accountId)
      const farm = await farmOf(tx, accountId)
      const updated = await tx
        .update(presets)
        .set({
          team: farm.team,
          skillOrder: farm.skillOrder,
          tamer: owner.activeTamer,
          potionThreshold: owner.potionThreshold,
          autoPotion: owner.autoPotion,
        })
        .where(and(eq(presets.accountId, accountId), eq(presets.id, id)))
        .returning({ id: presets.id })
      if (!updated.length) throw new HttpError(404, 'preset-not-found')
    }),
  )

  app.delete('/api/presets/:id', GAME_LIMIT, (request) =>
    stateOnly(request, async ({ tx, accountId }) => {
      const { id } = idParams.parse(request.params)
      await tx.delete(presets).where(and(eq(presets.accountId, accountId), eq(presets.id, id)))
    }),
  )
}

// After an evolution, a form past its limit in the team pushes the loser out; the others keep their
// order and close the gap (INV13, H24; the gap is provisional, DEV-19).
async function settleRepeatedForms(
  tx: Database,
  accountId: string,
  world: World,
): Promise<string[]> {
  const farm = await farmOf(tx, accountId)
  const rows = await tx
    .select()
    .from(digimon)
    .where(and(eq(digimon.accountId, accountId), inArray(digimon.id, farm.team)))
  const removed = formConflicts(
    farm.team.flatMap((id) => {
      const row = rows.find((each) => each.id === id)
      return row ? [{ id, ...toDigimon(row) }] : []
    }),
    world.species,
  )
  if (removed.length) {
    await tx
      .update(farms)
      .set({
        team: farm.team.filter((id) => !removed.includes(id)),
        skillOrder: farm.skillOrder.filter((id) => !removed.includes(id)),
      })
      .where(eq(farms.accountId, accountId))
  }
  return removed
}
