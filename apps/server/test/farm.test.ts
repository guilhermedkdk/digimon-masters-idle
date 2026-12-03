import type { GameState } from '@dmi/protocol'
import { eq } from 'drizzle-orm'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { accounts, digimon, farms } from '../src/db/schema'
import { newPlayer, startServer, type TestServer } from './harness'

let server: TestServer
const HOUR = 3_600_000

beforeEach(async () => {
  server = await startServer()
})

afterEach(async () => {
  await server.close()
})

// Fixes the farm seed so the battles of a test are always the same.
async function fixSeed() {
  await server.db.update(farms).set({ id: '00000000-0000-4000-8000-000000000001' })
}

test('time away pays the farm on the next request, and only once', async () => {
  const { browser } = await newPlayer(server, 'taichi')
  await fixSeed()
  server.advance(10 * 60_000)

  const first = (await browser.request('GET', '/api/me')).json<GameState>()
  expect(first.sinceLastVisit.victories).toBeGreaterThan(0)
  expect(first.account.bits).toBe(1_000 + first.sinceLastVisit.bits)
  for (const line of Object.keys(first.dna)) expect(['agumon', 'gabumon', 'veemon']).toContain(line)
  expect(first.digimon.every(({ xp, level }) => xp > 0 || level > 1)).toBe(true)

  const again = (await browser.request('GET', '/api/me')).json<GameState>()
  expect(again.sinceLastVisit.victories).toBe(0)
  expect(again.dna).toEqual(first.dna)
})

test('changing the team restarts the battle with the new members', async () => {
  const { browser, state } = await newPlayer(server, 'taichi')
  const [agumon] = state.digimon
  if (!agumon) throw new Error('no starter')

  const changed = await browser.request('PUT', '/api/team', { digimon: [agumon.id] })
  expect(changed.json<GameState>().farm).toMatchObject({
    team: [agumon.id],
    nextBattleAt: server.now(),
  })

  const unknown = await browser.request('PUT', '/api/team', {
    digimon: ['00000000-0000-4000-8000-0000000000ff'],
  })
  expect(unknown.json()).toEqual({ error: 'digimon-not-found' })
})

test('the Hub stops the farm and heals every Digimon', async () => {
  const { browser } = await newPlayer(server, 'taichi')
  await server.db.update(digimon).set({ hp: 10 })

  const hub = (await browser.request('POST', '/api/hub')).json<GameState>()
  expect(hub.farm.status).toBe('stopped')
  expect(hub.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)

  server.advance(HOUR)
  const later = (await browser.request('GET', '/api/me')).json<GameState>()
  expect(later.sinceLastVisit.victories).toBe(0)

  const back = (await browser.request('PUT', '/api/farm', { map: 'forest' })).json<GameState>()
  expect(back.farm).toMatchObject({ map: 'forest', status: 'farming', nextBattleAt: server.now() })
})

test('a locked map refuses the farm', async () => {
  const { browser } = await newPlayer(server, 'taichi')
  const locked = await browser.request('PUT', '/api/farm', { map: 'wind' })

  expect(locked.statusCode).toBe(409)
  expect(locked.json()).toEqual({ error: 'map-locked' })
})

test('each potion has its approved price and the account selects one for auto potion', async () => {
  const { browser } = await newPlayer(server, 'taichi')
  await browser.request('POST', '/api/hub')

  const broke = await browser.request('POST', '/api/shop/potions', {
    potion: 'ultimate',
    quantity: 5,
  })
  expect(broke.json()).toEqual({ error: 'not-enough-bits' })

  await server.db.update(accounts).set({ bits: 150 })
  const bought = (
    await browser.request('POST', '/api/shop/potions', { potion: 'small', quantity: 5 })
  ).json<GameState>()
  expect(bought.inventory.potions.small).toBe(25)
  expect(bought.account.bits).toBe(0)

  const threshold = (
    await browser.request('PUT', '/api/potions/threshold', { threshold: 30 })
  ).json<GameState>()
  expect(threshold.account.potionThreshold).toBe(30)
  const selected = (
    await browser.request('PUT', '/api/potions/selection', { potion: 'medium' })
  ).json<GameState>()
  expect(selected.account.potion).toBe('medium')
})

test('farming stores HP between requests and a fall of the whole team stops the farm', async () => {
  const { browser } = await newPlayer(server, 'taichi')
  await fixSeed()
  // A level-1 pair cannot hold the line against the earth map forever.
  await server.db.update(farms).set({ map: 'earth' })
  server.advance(HOUR)

  const state = (await browser.request('GET', '/api/me')).json<GameState>()
  expect(state.sinceLastVisit.defeated).toBe(true)
  expect(state.farm.status).toBe('stopped')
  expect(state.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)
  const [row] = await server.db.select().from(farms).where(eq(farms.map, 'earth'))
  expect(row?.status).toBe('stopped')
})
