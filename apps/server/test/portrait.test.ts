import type { GameState } from '@dmi/protocol'
import { eq } from 'drizzle-orm'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { digimon } from '../src/db/schema'
import { type Browser, newPlayer, startServer, type TestServer } from './harness'

let server: TestServer
let browser: Browser
let initial: GameState

beforeEach(async () => {
  server = await startServer()
  ;({ browser, state: initial } = await newPlayer(server, 'taichi'))
})

afterEach(async () => {
  await server.close()
})

const pick = (portrait: { kind: 'tamer' | 'species'; id: string } | null) =>
  browser.request('PUT', '/api/portrait', { portrait })

test('a new account has no portrait of its own: the plate shows the active Tamer', () => {
  expect(initial.account.portrait).toBeNull()
})

test('the portrait is a Tamer of the account or the species of a Digimon it has', async () => {
  const owned = initial.digimon[0]
  if (!owned) throw new Error('no starter')

  const species = await pick({ kind: 'species', id: owned.species })
  expect(species.json<GameState>().account.portrait).toEqual({ kind: 'species', id: owned.species })

  const tamer = await pick({ kind: 'tamer', id: 'matt' })
  expect(tamer.json<GameState>().account.portrait).toEqual({ kind: 'tamer', id: 'matt' })
  // The choice is the account's, and comes back with every state.
  const later = await browser.request('GET', '/api/me')
  expect(later.json<GameState>().account.portrait).toEqual({ kind: 'tamer', id: 'matt' })

  const back = await pick(null)
  expect(back.json<GameState>().account.portrait).toBeNull()
})

test('a species outside the collection and a Tamer the account lacks are refused', async () => {
  const missing = await pick({ kind: 'species', id: 'metalgreymon' })
  expect(missing.statusCode).toBe(404)
  expect(missing.json()).toEqual({ error: 'digimon-not-found' })

  const stranger = await pick({ kind: 'tamer', id: 'nobody' })
  expect(stranger.statusCode).toBe(404)
  expect(stranger.json()).toEqual({ error: 'tamer-not-found' })

  const shapeless = await browser.request('PUT', '/api/portrait', {
    portrait: { kind: 'upload', id: 'https://example.com/me.png' },
  })
  expect(shapeless.statusCode).toBe(400)
  const state = await browser.request('GET', '/api/me')
  expect(state.json<GameState>().account.portrait).toBeNull()
})

test('a portrait stays after its Digimon leaves the collection', async () => {
  const owned = initial.digimon[0]
  if (!owned) throw new Error('no starter')
  await pick({ kind: 'species', id: owned.species })
  // Leaving the team first, as an evolution or a fusion would have it.
  const rest = initial.farm.team.filter((id) => id !== owned.id)
  await browser.request('PUT', '/api/team', { digimon: rest })
  await server.db.delete(digimon).where(eq(digimon.id, owned.id))

  const state = await browser.request('GET', '/api/me')
  expect(state.json<GameState>().account.portrait).toEqual({ kind: 'species', id: owned.species })
})
