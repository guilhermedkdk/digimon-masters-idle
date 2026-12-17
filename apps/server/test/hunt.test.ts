import { world } from '@dmi/content'
import type { GameState } from '@dmi/protocol'
import { and, eq } from 'drizzle-orm'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { accounts, digimon, farms, inventory, tamers } from '../src/db/schema'
import { type Browser, newPlayer, startServer, type TestServer } from './harness'

let server: TestServer
let browser: Browser
let accountId: string

async function start(options: Parameters<typeof startServer>[0] = {}) {
  server = await startServer(options)
  browser = (await newPlayer(server, 'taichi')).browser
  const [account] = await server.db.select({ id: accounts.id }).from(accounts)
  if (!account) throw new Error('no account')
  accountId = account.id
}

beforeEach(() => start())

afterEach(async () => {
  await server.close()
})

const eqId = (id: string) => eq(digimon.id, id)
const eqItem = (item: string) => and(eq(inventory.accountId, accountId), eq(inventory.item, item))
const me = async () => (await browser.request('GET', '/api/me')).json<GameState>()
const enter = (hunt: string, target: number | 'all') =>
  browser.request('POST', '/api/hunt', { hunt, target })

// An account at the level of the Rookie Hunts, with tickets and a team strong enough for them.
async function ready({ level = 15, tickets = 3, digimonLevel = 60 } = {}) {
  await server.db.update(accounts).set({ level })
  await server.db.update(digimon).set({ level: digimonLevel })
  if (tickets)
    await server.db.insert(inventory).values({ accountId, item: 'ticket', quantity: tickets })
}

// Asks every 5 s, as a client watching the Hunt would, until it ends.
async function watch(): Promise<GameState[]> {
  const states: GameState[] = []
  for (let step = 0; step < 240; step++) {
    server.advance(5000)
    const state = await me()
    states.push(state)
    if (state.hunt?.status === 'ended') return states
  }
  throw new Error('the Hunt never ended')
}

test('the Rookie Hunts open at account level 15, the Champion ones at 60, and entering takes a ticket', async () => {
  // HUNT9 and HUNT8.
  expect((await me()).hunts).toEqual([])
  expect((await enter('hr1', 1)).json()).toEqual({ error: 'hunt-locked' })

  await ready({ tickets: 0 })
  expect((await me()).hunts).toEqual(['hr1', 'hr2', 'hr3'])
  expect((await enter('hr1', 1)).json()).toEqual({ error: 'no-tickets' })
  expect((await enter('hc1', 1)).json()).toEqual({ error: 'hunt-locked' })

  await server.db.update(accounts).set({ level: 60 })
  const state = await me()
  expect(state.hunts).toEqual(['hr1', 'hr2', 'hr3', 'hc1', 'hc2', 'hc3'])
  expect(state.inventory.tickets).toBe(0)
  expect(state.hunt).toBeNull()
})

test('a Hunt fights back to back up to the target, then the team waits in the Hub, healed', async () => {
  await ready({ tickets: 3 })
  const entered = await enter('hr1', 2)
  expect(entered.statusCode).toBe(200)
  const inside = entered.json<GameState>()
  expect(inside.hunt).toMatchObject({
    hunt: 'hr1',
    status: 'hunting',
    target: 2,
    victories: 0,
    startedAt: server.now(),
    nextBattleAt: server.now(),
    battleIndex: 0,
    report: null,
  })
  // Entering leaves the farm (HUNT6).
  expect(inside.farm.status).toBe('stopped')

  const states = await watch()
  const end = states.at(-1)
  if (!end?.hunt) throw new Error('expected the Hunt')

  expect(end.hunt).toMatchObject({ status: 'ended', victories: 2 })
  expect(end.hunt.report).toEqual({
    result: 'target',
    endedAt: expect.any(Number),
    durationMs: (end.hunt.report?.endedAt ?? 0) - inside.now,
    ticketsLeft: 1,
  })
  expect(end.inventory.tickets).toBe(1)
  // HUNT11: 1 to 5 chips and maybe a protection per victory, and nothing else.
  const { chips, protections } = end.hunt.rewards
  expect(chips).toBeGreaterThanOrEqual(2)
  expect(chips).toBeLessThanOrEqual(10)
  expect(end.inventory.chips.evolution ?? 0).toBe(chips)
  expect(end.inventory.protections).toBe(protections)
  expect(states.reduce((sum, each) => sum + (each.sinceLastVisit.chips.evolution ?? 0), 0)).toBe(
    chips,
  )
  expect(end.account).toMatchObject({ level: 15, xp: 0, bits: inside.account.bits })
  expect(end.dna).toEqual(inside.dna)
  // Back to the Hub with everyone healed; no automatic return to the farm (HUNT10, B4).
  expect(end.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)
  expect(end.farm.status).toBe('stopped')
})

test('while hunting, the team, the Tamer, a preset and the map stay locked', async () => {
  // HUNT10.
  await ready()
  const state = (await enter('hr1', 'all')).json<GameState>()
  const team = state.farm.team
  await browser.request('POST', '/api/presets', { name: 'Hunt' })

  const refusals = [
    await browser.request('PUT', '/api/team', { digimon: [...team].reverse() }),
    await browser.request('PUT', '/api/tamer', { tamer: 'matt' }),
    await browser.request('PUT', '/api/farm', { map: 'forest' }),
    await browser.request('POST', '/api/hub'),
    await enter('hr2', 1),
  ]
  const [preset] = (await me()).presets
  refusals.push(await browser.request('POST', `/api/presets/${preset?.id}/apply`))

  for (const refusal of refusals) expect(refusal.json()).toEqual({ error: 'hunting' })
  expect((await me()).hunt?.status).toBe('hunting')
})

test('giving up ends the Hunt in the Hub, the battle under way spending no ticket', async () => {
  await ready({ tickets: 3 })
  await enter('hr1', 'all')
  server.advance(1000)

  const left = await browser.request('POST', '/api/hunt/give-up')

  const state = left.json<GameState>()
  expect(state.hunt).toMatchObject({ status: 'ended', victories: 0 })
  expect(state.hunt?.report).toMatchObject({ result: 'gaveUp', durationMs: 1000, ticketsLeft: 3 })
  expect(state.inventory.tickets).toBe(3)
  expect(state.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)
  expect((await browser.request('POST', '/api/hunt/give-up')).json()).toEqual({
    error: 'not-hunting',
  })
  // The team is free again.
  expect((await browser.request('PUT', '/api/farm', { map: 'forest' })).statusCode).toBe(200)
})

test('a defeat ends the Hunt without spending a ticket or paying anything', async () => {
  // A level-5 pair cannot beat Tentomon and Terriermon at level 20 and 120%.
  await ready({ tickets: 2, digimonLevel: 5 })
  await enter('hr1', 'all')

  const end = (await watch()).at(-1)

  expect(end?.hunt).toMatchObject({ victories: 0, rewards: { chips: 0, protections: 0 } })
  expect(end?.hunt?.report?.result).toBe('defeat')
  expect(end?.inventory.tickets).toBe(2)
  expect(end?.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)
})

test('a disconnection ends the Hunt at the battles that ended within 20 s of the last request', async () => {
  // HUNT10, with the server's link of 20 s (provisional, DEV-46).
  await ready({ tickets: 50 })
  const entered = (await enter('hr1', 'all')).json<GameState>()
  server.advance(10 * 60_000)

  const state = await me()

  const victories = state.hunt?.victories ?? -1
  expect(victories).toBeGreaterThan(0)
  expect(state.hunt?.report).toMatchObject({
    result: 'disconnected',
    endedAt: entered.now + 20_000,
    ticketsLeft: 50 - victories,
  })
  expect(state.inventory.tickets).toBe(50 - victories)
})

test('the entry revives the fallen with 1 HP and drinks toward full HP, the largest potion first', async () => {
  // HUNT10 and ECO10: with two Small potions, the fallen front member gets both.
  await ready()
  const [first, second] = (await me()).farm.team
  if (!first || !second) throw new Error('expected a pair')
  await server.db.update(digimon).set({ hp: 0 }).where(eqId(first))
  await server.db.update(digimon).set({ hp: 10 }).where(eqId(second))
  await server.db.update(inventory).set({ quantity: 2 }).where(eqItem('potion:small'))

  const state = (await enter('hr1', 1)).json<GameState>()

  const hp = (id: string) => state.digimon.find((each) => each.id === id)?.hp
  expect([hp(first), hp(second)]).toEqual([201, 10])
  expect(state.inventory.potions.small).toBe(0)
})

test('a farm boss victory rolls for a ticket', async () => {
  // HUNT8: one roll per victory; a world where every roll hits shows the credit.
  await server.close()
  await start({
    world: { ...world, maps: world.maps.map((map) => ({ ...map, ticketChance: 100_000 })) },
  })
  await server.db.update(digimon).set({ level: 50 })
  await server.db.update(tamers).set({ level: 10 })
  await server.db.update(farms).set({
    id: '00000000-0000-4000-8000-000000000003',
    nextBattleAt: server.now(),
    bossClocks: { forest: 10 * 60_000 },
  })
  server.advance(60_000)

  const state = await me()

  expect(state.sinceLastVisit).toMatchObject({ bossVictories: 1, tickets: 1 })
  expect(state.inventory.tickets).toBe(1)
})

test('a Hunt longer than 10 min keeps the farm boss clocks: it counts as combat (HUNT6)', async () => {
  // Strong enough, with potions to spare, to keep winning past 10 min.
  await ready({ tickets: 500, digimonLevel: 100 })
  await server.db.insert(inventory).values({ accountId, item: 'potion:ultimate', quantity: 5000 })
  await server.db.update(farms).set({ bossClocks: { forest: 5 * 60_000 } })
  await enter('hr1', 'all')
  for (let step = 0; step < 66; step++) {
    server.advance(10_000)
    await me()
  }
  expect((await me()).hunt?.status).toBe('hunting')
  await browser.request('POST', '/api/hunt/give-up')

  expect((await me()).farm.bossClocks.forest).toBe(5 * 60_000)
})
