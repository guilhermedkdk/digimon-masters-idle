import type { GameState, HatchResponse, UpgradeResponse } from '@dmi/protocol'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { accounts, digimon, eggs, inventory, lineData } from '../src/db/schema'
import { type Browser, newPlayer, startServer, type TestServer } from './harness'

let server: TestServer
let browser: Browser
let accountId: string

beforeEach(async () => {
  server = await startServer()
  browser = (await newPlayer(server, 'taichi')).browser
  // The farm stays at the Hub so these tests see only what they do.
  await browser.request('POST', '/api/hub')
  const [account] = await server.db.select({ id: accounts.id }).from(accounts)
  if (!account) throw new Error('no account')
  accountId = account.id
})

afterEach(async () => {
  await server.close()
})

const state = async (method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, body?: object) =>
  (await browser.request(method, url, body)).json<GameState>()

test('species DNA buys an egg with Bits or converts one-for-one into generic energy', async () => {
  const broke = await browser.request('POST', '/api/exchange', { line: 'agumon', reward: 'egg' })
  expect(broke.json()).toEqual({ error: 'not-enough-dna' })

  await server.db.insert(lineData).values({ accountId, line: 'agumon', amount: 250 })
  const egg = await state('POST', '/api/exchange', { line: 'agumon', reward: 'egg' })
  expect(egg.eggs).toEqual([expect.objectContaining({ line: 'agumon', upgrade: 0 })])
  expect(egg.dna).toEqual({ agumon: 150 })
  expect(egg.account.bits).toBe(0)

  const energy = await state('POST', '/api/exchange', {
    line: 'agumon',
    reward: 'energy',
    quantity: 50,
  })
  expect(energy.inventory.energy).toBe(50)
  expect(energy.dna).toEqual({ agumon: 100 })
})

test('an upgrade spends its generic energy cost, and protection must be in stock', async () => {
  const [egg] = await server.db
    .insert(eggs)
    .values({ accountId, line: 'agumon', grade: 'D' })
    .returning({ id: eggs.id })
  if (!egg) throw new Error('no egg')

  const noItem = await browser.request('POST', `/api/eggs/${egg.id}/upgrade`, { protect: false })
  expect(noItem.json()).toEqual({ error: 'not-enough-energy' })

  await server.db.insert(inventory).values({ accountId, item: 'energy', quantity: 10 })
  const noProtection = await browser.request('POST', `/api/eggs/${egg.id}/upgrade`, {
    protect: true,
  })
  expect(noProtection.json()).toEqual({ error: 'no-protection' })

  const tried = (
    await browser.request('POST', `/api/eggs/${egg.id}/upgrade`, { protect: false })
  ).json<UpgradeResponse>()
  // Up to +4 nothing breaks: the egg is at +1 or still at +0.
  expect(['success', 'failure']).toContain(tried.result.outcome)
  expect(tried.state.eggs[0]?.upgrade).toBe(tried.result.outcome === 'success' ? 1 : 0)
  expect(tried.state.inventory.energy).toBe(0)
})

test('the incubator hatches after the grade time, with a size from the egg range', async () => {
  const [egg] = await server.db
    .insert(eggs)
    .values({ accountId, line: 'gabumon', grade: 'D' })
    .returning({ id: eggs.id })
  if (!egg) throw new Error('no egg')

  const started = await state('POST', '/api/incubator', { egg: egg.id })
  expect(started.eggs).toEqual([])
  expect(started.incubator).toMatchObject({ line: 'gabumon', readyAt: server.now() + 10 * 60_000 })

  const busy = await browser.request('POST', '/api/incubator', { egg: egg.id })
  expect(busy.json()).toEqual({ error: 'incubator-busy' })
  const early = await browser.request('POST', '/api/incubator/collect')
  expect(early.json()).toEqual({ error: 'not-ready' })

  server.advance(10 * 60_000)
  const hatched = (await browser.request('POST', '/api/incubator/collect')).json<HatchResponse>()
  const born = hatched.state.digimon.find(({ id }) => id === hatched.result.digimon)
  expect(born).toMatchObject({ species: 'gabumon', level: 1, origin: { grade: 'D', upgrade: 0 } })
  expect(born?.size).toBeGreaterThanOrEqual(80)
  expect(born?.size).toBeLessThanOrEqual(110)
  expect(hatched.state.incubator).toBeNull()
})

test('cancelling the incubator gives the egg back, and eggs sell for bits', async () => {
  const [egg] = await server.db
    .insert(eggs)
    .values({ accountId, line: 'gabumon', grade: 'B', upgrade: 3 })
    .returning({ id: eggs.id })
  if (!egg) throw new Error('no egg')
  await state('POST', '/api/incubator', { egg: egg.id })

  const cancelled = await state('DELETE', '/api/incubator')
  expect(cancelled.incubator).toBeNull()
  const [back] = cancelled.eggs
  expect(back).toMatchObject({ line: 'gabumon', grade: 'B', upgrade: 3 })

  const sold = await state('POST', `/api/eggs/${back?.id}/sell`)
  expect(sold.eggs).toEqual([])
  // Provisional: 10 × (position of B + 1) = 30 bits.
  expect(sold.account.bits).toBe(1_030)
})

test('evolving needs the level and the chip, and spends the chip', async () => {
  const me = await state('GET', '/api/me')
  const agumon = me.digimon.find(({ species }) => species === 'agumon')
  if (!agumon) throw new Error('no agumon')

  const low = await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, { to: 'greymon' })
  expect(low.json()).toEqual({ error: 'level-too-low' })

  await server.db.update(digimon).set({ level: 40 })
  const noChip = await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, {
    to: 'greymon',
  })
  expect(noChip.json()).toEqual({ error: 'missing-chip' })

  await server.db.insert(inventory).values({ accountId, item: 'chip:chip-fire', quantity: 1 })
  const evolved = await state('POST', `/api/digimon/${agumon.id}/evolve`, { to: 'greymon' })
  expect(evolved.digimon.find(({ id }) => id === agumon.id)).toMatchObject({
    species: 'greymon',
    level: 40,
  })
  expect(evolved.inventory.chips).toEqual({})

  const wrong = await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, {
    to: 'garurumon',
  })
  expect(wrong.json()).toEqual({ error: 'no-such-evolution' })
})

test('a fusion consumes both Champions out of the team and costs bits', async () => {
  const parents = await server.db
    .insert(digimon)
    .values([
      { accountId, species: 'exveemon', level: 100, size: 120 },
      { accountId, species: 'stingmon', level: 110, size: 151 },
    ])
    .returning({ id: digimon.id })
  const [first, second] = parents
  if (!first || !second) throw new Error('no parents')

  await server.db.update(accounts).set({ bits: 0 })
  const broke = await browser.request('POST', '/api/fusion', { first: first.id, second: second.id })
  expect(broke.json()).toEqual({ error: 'not-enough-bits' })

  await server.db.update(accounts).set({ bits: 1500 })
  const fused = (
    await browser.request('POST', '/api/fusion', { first: first.id, second: second.id })
  ).json<HatchResponse>()
  expect(fused.state.digimon.find(({ id }) => id === fused.result.digimon)).toMatchObject({
    species: 'paildramon',
    level: 105,
    size: 135,
    origin: null,
  })
  expect(fused.state.digimon.some(({ id }) => id === first.id || id === second.id)).toBe(false)
  expect(fused.state.account.bits).toBe(500)
})

test('a team member cannot be fused or dismissed; anyone else can be dismissed for bits', async () => {
  const me = await state('GET', '/api/me')
  const [member] = me.farm.team
  const inTeam = await browser.request('POST', `/api/digimon/${member}/dismiss`)
  expect(inTeam.json()).toEqual({ error: 'in-team' })

  const [extra] = await server.db
    .insert(digimon)
    .values({ accountId, species: 'patamon', level: 1, size: 100 })
    .returning({ id: digimon.id })
  const dismissed = await state('POST', `/api/digimon/${extra?.id}/dismiss`)
  expect(dismissed.digimon.some(({ id }) => id === extra?.id)).toBe(false)
  // Provisional: round(20 × G(1) × 1) = 20 bits.
  expect(dismissed.account.bits).toBe(1_020)
})

test('cancelling the incubator never takes the eggs past the limit', async () => {
  const [hatching] = await server.db
    .insert(eggs)
    .values({ accountId, line: 'agumon', grade: 'D' })
    .returning({ id: eggs.id })
  await state('POST', '/api/incubator', { egg: hatching?.id })
  await server.db
    .insert(eggs)
    .values(Array.from({ length: 100 }, () => ({ accountId, line: 'agumon', grade: 'D' as const })))

  const cancel = await browser.request('DELETE', '/api/incubator')
  expect(cancel.json()).toEqual({ error: 'egg-limit' })
})
