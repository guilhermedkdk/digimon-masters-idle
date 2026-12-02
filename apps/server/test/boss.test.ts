import type { BossResponse, GameState } from '@dmi/protocol'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { digimon, tamers } from '../src/db/schema'
import { type Browser, newPlayer, startServer, type TestServer } from './harness'

let server: TestServer
let browser: Browser

beforeEach(async () => {
  server = await startServer()
  browser = (await newPlayer(server, 'taichi')).browser
  await browser.request('POST', '/api/hub')
})

afterEach(async () => {
  await server.close()
})

test('beating the forest boss pays Data, records the win and starts the cooldown', async () => {
  await server.db.update(digimon).set({ level: 50 })

  const fight = (await browser.request('POST', '/api/boss', { map: 'forest' })).json<BossResponse>()
  expect(fight.result.victory).toBe(true)
  // Boss mode runs the energy bar, even when the boss falls before it fills.
  expect(fight.result.log.events.some((event) => event.kind === 'energy')).toBe(true)
  // The forest boss is Greymon, of the Agumon line.
  expect(fight.state.data).toEqual({ agumon: 50 })
  expect(fight.state.bosses).toEqual({ forest: server.now() })
  expect(fight.state.account.bits).toBeGreaterThan(0)

  const again = await browser.request('POST', '/api/boss', { map: 'forest' })
  expect(again.json()).toEqual({ error: 'boss-cooldown' })
  server.advance(3_600_000)
  expect((await browser.request('POST', '/api/boss', { map: 'forest' })).statusCode).toBe(200)
})

test('a lost boss battle changes nothing but the attempt', async () => {
  const fight = (await browser.request('POST', '/api/boss', { map: 'forest' })).json<BossResponse>()

  expect(fight.result.victory).toBe(false)
  expect(fight.state.data).toEqual({})
  expect(fight.state.bosses).toEqual({})
})

test('the next maps open with the boss down and the Tamer level reached', async () => {
  await server.db.update(digimon).set({ level: 50 })
  await browser.request('POST', '/api/boss', { map: 'forest' })
  await server.db.update(tamers).set({ level: 10 })

  const state = (await browser.request('GET', '/api/me')).json<GameState>()
  expect(state.maps).toEqual(['forest', 'wind', 'cave'])
  const locked = await browser.request('POST', '/api/boss', { map: 'earth' })
  expect(locked.json()).toEqual({ error: 'map-locked' })
})

test('the other Tamer of the starter group joins at level 10 of the active one', async () => {
  await server.db.update(tamers).set({ level: 10 })

  const state = (await browser.request('GET', '/api/me')).json<GameState>()
  expect(state.tamers.map(({ id }) => id)).toEqual(['matt', 'tai'])
  const switched = (await browser.request('PUT', '/api/tamer', { tamer: 'matt' })).json<GameState>()
  expect(switched.account.activeTamer).toBe('matt')
  const stranger = await browser.request('PUT', '/api/tamer', { tamer: 'davis' })
  expect(stranger.json()).toEqual({ error: 'tamer-not-found' })
})
