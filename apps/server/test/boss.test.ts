import type { GameState } from '@dmi/protocol'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { digimon, farms, tamers } from '../src/db/schema'
import { type Browser, newPlayer, startServer, type TestServer } from './harness'

let server: TestServer
let browser: Browser

beforeEach(async () => {
  server = await startServer()
  browser = (await newPlayer(server, 'taichi')).browser
})

afterEach(async () => {
  await server.close()
})

const me = async () => (await browser.request('GET', '/api/me')).json<GameState>()

// A fixed seed, with the boss taking the battle that starts now.
const bossNow = (map: string) =>
  server.db.update(farms).set({
    id: '00000000-0000-4000-8000-000000000001',
    map,
    nextBattleAt: server.now(),
    nextBossAt: server.now(),
  })

test('the forest boss shows up in the farm, pays Data and opens the next maps', async () => {
  await server.db.update(digimon).set({ level: 50 })
  await server.db.update(tamers).set({ level: 10 })
  await bossNow('forest')
  const start = server.now()
  server.advance(60_000)

  const state = await me()
  expect(state.sinceLastVisit.bossVictories).toBe(1)
  // The forest boss is Greymon, of the Agumon line.
  expect(state.data.agumon).toBeGreaterThanOrEqual(50)
  expect(state.bosses).toEqual({ forest: server.now() })
  expect(state.maps).toEqual(['forest', 'wind', 'cave'])
  expect(state.farm).toMatchObject({ status: 'farming', map: 'forest' })
  expect(state.farm.nextBossAt).toBeGreaterThan(start)
})

test('losing to the boss sends the team back to the Hub', async () => {
  // A level-1 pair cannot beat the earth boss, a level-16 Growlmon.
  await bossNow('earth')
  server.advance(5 * 60_000)

  const state = await me()
  expect(state.sinceLastVisit).toMatchObject({ bossVictories: 0, defeated: true })
  expect(state.farm).toMatchObject({ status: 'stopped', nextBossAt: null })
  expect(state.bosses).toEqual({})
  expect(state.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)
})

test('the boss time is drawn once from the farm and drawn again in a new map', async () => {
  const drawn = (await me()).farm.nextBossAt
  expect(drawn).toBeGreaterThanOrEqual(server.now())
  expect((await me()).farm.nextBossAt).toBe(drawn)

  await browser.request('POST', '/api/hub')
  const sent = (await browser.request('PUT', '/api/farm', { map: 'forest' })).json<GameState>()
  expect(sent.farm.nextBossAt).toBeNull()
  expect((await me()).farm.nextBossAt).toBeGreaterThanOrEqual(server.now())
})

test('the other Tamer of the starter group joins at level 10 of the active one', async () => {
  await browser.request('POST', '/api/hub')
  await server.db.update(tamers).set({ level: 10 })

  const state = await me()
  expect(state.tamers.map(({ id }) => id)).toEqual(['matt', 'tai'])
  const switched = (await browser.request('PUT', '/api/tamer', { tamer: 'matt' })).json<GameState>()
  expect(switched.account.activeTamer).toBe('matt')
  const stranger = await browser.request('PUT', '/api/tamer', { tamer: 'davis' })
  expect(stranger.json()).toEqual({ error: 'tamer-not-found' })
})
