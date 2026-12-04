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

// A fixed seed whose boss roll hits on the battle that starts now, a full cycle in (HUNT5).
const bossNow = (map: string) =>
  server.db.update(farms).set({
    id: '00000000-0000-4000-8000-000000000003',
    map,
    nextBattleAt: server.now(),
    bossClockMs: 10 * 60_000,
  })

test('the forest boss shows up in the farm, pays DNA and opens the next maps', async () => {
  await server.db.update(digimon).set({ level: 50 })
  await server.db.update(tamers).set({ level: 10 })
  await bossNow('forest')
  server.advance(60_000)

  const state = await me()
  expect(state.sinceLastVisit.bossVictories).toBe(1)
  // The forest boss is Goblimon and Impmon (PVE13): 5 DNA of each line (HUNT2).
  expect(state.dna.goblimon).toBeGreaterThanOrEqual(5)
  expect(state.dna.impmon).toBeGreaterThanOrEqual(5)
  expect(state.bosses).toEqual({ forest: server.now() })
  expect(state.maps).toEqual(['forest', 'wind', 'cave'])
  expect(state.farm).toMatchObject({ status: 'farming', map: 'forest' })
  // The clock counts again from the boss, a battle or two of the minute.
  expect(state.farm.bossClockMs).toBeGreaterThan(0)
  expect(state.farm.bossClockMs).toBeLessThan(60_000)
})

test('losing to the boss sends the team back to the Hub', async () => {
  // A level-5 pair cannot beat the earth boss, a level-16 Growlmon.
  await bossNow('earth')
  server.advance(5 * 60_000)

  const state = await me()
  expect(state.sinceLastVisit).toMatchObject({ bossVictories: 0, defeated: true })
  expect(state.farm).toMatchObject({ status: 'stopped', bossClockMs: 0 })
  expect(state.bosses).toEqual({})
  expect(state.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)
})

test('the boss clock runs with the online farm and starts over when the farm is sent again', async () => {
  // HUNT6 and DEV-25 (provisional): the clock belongs to the map and resets when the farm leaves.
  // A starter pair falls in the first minutes of Map 1 (DEV-22), so the team is strong here.
  await server.db.update(digimon).set({ level: 50 })
  server.advance(60_000)
  const running = (await me()).farm.bossClockMs
  expect(running).toBeGreaterThan(0)

  const sent = (await browser.request('PUT', '/api/farm', { map: 'forest' })).json<GameState>()
  expect(sent.farm).toMatchObject({ map: 'forest', bossClockMs: 0 })
})

test('the alpha opens every Tamer from the start, and any of them can be active', async () => {
  // PROG10, in the test profile the responsible chose for the alpha.
  await browser.request('POST', '/api/hub')
  const state = await me()
  expect(state.tamers).toHaveLength(8)
  const switched = (
    await browser.request('PUT', '/api/tamer', { tamer: 'davis' })
  ).json<GameState>()
  expect(switched.account.activeTamer).toBe('davis')
  const stranger = await browser.request('PUT', '/api/tamer', { tamer: 'ai' })
  expect(stranger.json()).toEqual({ error: 'tamer-not-found' })
})
