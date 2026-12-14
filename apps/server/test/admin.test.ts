import type { AdminCommand, GameState } from '@dmi/protocol'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { farms } from '../src/db/schema'
import { type Browser, newPlayer, startServer, type TestServer } from './harness'

let server: TestServer
let browser: Browser

beforeEach(async () => {
  server = await startServer({ adminTools: true })
  browser = (await newPlayer(server, 'taichi')).browser
})

afterEach(async () => {
  await server.close()
})

const admin = (command: AdminCommand) => browser.request('POST', '/api/admin/commands', command)
const state = async (command: AdminCommand) => (await admin(command)).json<GameState>()
const me = async () => (await browser.request('GET', '/api/me')).json<GameState>()

test('without ADMIN_TOOLS the admin routes do not exist', async () => {
  const plain = await startServer()
  const { browser: player } = await newPlayer(plain, 'plain')
  const response = await player.request('POST', '/api/admin/commands', { kind: 'hatchNow' })
  expect(response.statusCode).toBe(404)
  await plain.close()
})

test('sets bits, levels, items and DNA of the signed-in account', async () => {
  await browser.request('POST', '/api/hub')
  expect((await state({ kind: 'bits', bits: 123_456 })).account.bits).toBe(123_456)
  expect((await state({ kind: 'accountLevel', level: 30 })).account).toMatchObject({
    level: 30,
    xp: 0,
  })
  const tamer = await state({ kind: 'tamerLevel', tamer: 'matt', level: 12 })
  expect(tamer.tamers.find(({ id }) => id === 'matt')).toEqual({ id: 'matt', level: 12, xp: 0 })

  await admin({ kind: 'item', item: 'potion:large', quantity: 7 })
  await admin({ kind: 'item', item: 'protection', quantity: 3 })
  await admin({ kind: 'item', item: 'energy', quantity: 900 })
  const items = await state({ kind: 'item', item: 'chip:evolution', quantity: 5 })
  expect(items.inventory).toMatchObject({
    protections: 3,
    energy: 900,
    chips: { evolution: 5 },
  })
  expect(items.inventory.potions.large).toBe(7)
  expect((await state({ kind: 'dna', line: 'goblimon', amount: 250 })).dna.goblimon).toBe(250)
  expect((await state({ kind: 'dna', line: 'goblimon', amount: 0 })).dna.goblimon).toBeUndefined()
})

test('refuses ids the world does not know', async () => {
  for (const command of [
    { kind: 'item', item: 'potion:huge', quantity: 1 },
    { kind: 'item', item: 'chip:nothing', quantity: 1 },
    { kind: 'dna', line: 'greymon', amount: 1 },
    { kind: 'tamerLevel', tamer: 'nobody', level: 2 },
    { kind: 'addDigimon', species: 'missingno', level: 1, size: 100, grade: 'C', upgrade: 0 },
    { kind: 'addEggs', line: 'greymon', grade: 'C', upgrade: 0, count: 1 },
    { kind: 'defeatBoss', map: 'moon' },
  ] satisfies AdminCommand[]) {
    const response = await admin(command)
    expect(response.statusCode, JSON.stringify(command)).toBe(404)
  }
})

test('adds a Digimon of any species and edits its level and size', async () => {
  const added = await state({
    kind: 'addDigimon',
    species: 'metalgreymon',
    level: 40,
    size: 150.456,
    grade: 'A',
    upgrade: 7,
  })
  const born = added.digimon.at(-1)
  expect(born).toMatchObject({
    species: 'metalgreymon',
    level: 40,
    xp: 0,
    size: 150.46,
    origin: { grade: 'A', upgrade: 7 },
  })
  if (!born) throw new Error('no Digimon added')

  const edited = await state({ kind: 'editDigimon', digimon: born.id, level: 55, size: 90 })
  expect(edited.digimon.find(({ id }) => id === born.id)).toMatchObject({ level: 55, size: 90 })
})

test('spawns eggs up to the limit and hatches the incubator now', async () => {
  const spawned = await state({
    kind: 'addEggs',
    line: 'patamon',
    grade: 'S',
    upgrade: 4,
    count: 3,
  })
  expect(spawned.eggs).toHaveLength(3)
  expect(spawned.eggs[0]).toMatchObject({ line: 'patamon', grade: 'S', upgrade: 4 })

  const full = await admin({ kind: 'addEggs', line: 'agumon', grade: 'D', upgrade: 0, count: 98 })
  expect(full.json()).toEqual({ error: 'egg-limit' })

  expect((await admin({ kind: 'hatchNow' })).json()).toEqual({ error: 'incubator-empty' })
  const [egg] = spawned.eggs
  if (!egg) throw new Error('no egg')
  await browser.request('POST', '/api/incubator', { egg: egg.id })
  const hatched = await state({ kind: 'hatchNow' })
  expect(hatched.incubator).toBeNull()
  expect(hatched.sinceLastVisit.hatched).toEqual(['patamon'])
  expect(hatched.digimon.at(-1)).toMatchObject({
    species: 'patamon',
    origin: { grade: 'S', upgrade: 4 },
  })
  expect(hatched.account.firstHatchAt).toBe(server.now())
})

test('summons the boss of the map for the battle that starts now', async () => {
  await admin({ kind: 'tamerLevel', tamer: 'tai', level: 10 })
  for (const { id } of (await me()).digimon) {
    await admin({ kind: 'editDigimon', digimon: id, level: 50 })
  }
  const summoned = await state({ kind: 'bossNow' })
  expect(summoned.farm).toMatchObject({ status: 'farming', nextBattleAt: server.now() })
  expect(summoned.farm.bossClocks.forest).toBe(10 * 60_000)

  server.advance(60_000)
  const after = await me()
  expect(after.sinceLastVisit.bossVictories).toBe(1)
  expect(after.bosses).toEqual({ forest: server.now() })
})

test('brings the boss after a short lead of farming, as the clock would', async () => {
  await admin({ kind: 'tamerLevel', tamer: 'tai', level: 10 })
  for (const { id } of (await me()).digimon) {
    await admin({ kind: 'editDigimon', digimon: id, level: 50 })
  }
  const soon = await state({ kind: 'bossSoon', seconds: 30 })
  expect(soon.farm).toMatchObject({ status: 'farming', nextBattleAt: server.now() })
  expect(soon.farm.bossClocks.forest).toBe(10 * 60_000 - 30_000)

  // The player keeps watching; the boss comes once, after the lead.
  let bosses = 0
  for (let step = 0; step < 9; step++) {
    server.advance(20_000)
    const { sinceLastVisit } = await me()
    bosses += sinceLastVisit.bossVictories + sinceLastVisit.bossDefeats
    if (step < 1) expect(bosses).toBe(0)
  }
  expect(bosses).toBe(1)
})

test('the boss needs a team in combat', async () => {
  await server.db.update(farms).set({ team: [], skillOrder: [] })
  expect((await admin({ kind: 'bossNow' })).json()).toEqual({ error: 'no-team' })
  expect((await admin({ kind: 'bossSoon', seconds: 30 })).json()).toEqual({ error: 'no-team' })
})

test('marks a boss as beaten, which opens no map', async () => {
  const beaten = await state({ kind: 'defeatBoss', map: 'forest' })
  expect(beaten.bosses).toEqual({ forest: server.now() })
  expect(beaten.maps).toEqual(['forest'])
})

test('the account level opens the maps (PVE20)', async () => {
  expect((await state({ kind: 'accountLevel', level: 10 })).maps).toEqual(['forest', 'mountain'])
  expect((await state({ kind: 'accountLevel', level: 20 })).maps).toEqual([
    'forest',
    'mountain',
    'glacier',
  ])
})

test('an absence settles the time away as offline farm, and the daily quota resets', async () => {
  for (const { id } of (await me()).digimon) {
    await admin({ kind: 'editDigimon', digimon: id, level: 40 })
  }
  await admin({ kind: 'item', item: 'potion:small', quantity: 10_000 })
  const back = await state({ kind: 'absence', minutes: 60 })
  expect(back.sinceLastVisit.victories).toBeGreaterThan(0)
  expect(back.sinceLastVisit.offlineMs).toBeGreaterThan(50 * 60_000)
  expect(back.offline.usedMs).toBeGreaterThan(0)

  expect((await state({ kind: 'resetOffline' })).offline.usedMs).toBe(0)
})

test('creates a throwaway account and signs in as it', async () => {
  const created = await browser.request('POST', '/api/admin/accounts', {
    starterGroup: 'tamers',
    tamer: 'takato',
  })
  expect(created.statusCode).toBe(201)
  const fresh = created.json<GameState>()
  expect(fresh.account.nickname).toMatch(/^teste_[a-z0-9]+$/)
  expect(fresh.account.activeTamer).toBe('takato')
  expect((await me()).account.nickname).toBe(fresh.account.nickname)
})
