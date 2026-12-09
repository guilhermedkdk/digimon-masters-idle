import type { EvolveResponse, GameState, HatchResponse, UpgradeResponse } from '@dmi/protocol'
import { eq } from 'drizzle-orm'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { accounts, bossEggs, digimon, dna, eggs, farms, inventory, tamers } from '../src/db/schema'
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

const addEggs = (values: { grade: 'D' | 'B' | 'A'; upgrade?: number }[]) =>
  server.db
    .insert(eggs)
    .values(values.map((each) => ({ accountId, line: 'agumon', ...each })))
    .returning({ id: eggs.id })

test('DNA buys an egg of its line with bits, or turns into energy', async () => {
  // GDD AQ-O1, AQ-O2, ECO11 and ECO12; a new account holds 1,000 bits (ECO27).
  const broke = await browser.request('POST', '/api/conversion', { line: 'agumon', reward: 'egg' })
  expect(broke.json()).toEqual({ error: 'not-enough-dna' })

  await server.db.insert(dna).values({ accountId, line: 'agumon', amount: 250 })
  const egg = await state('POST', '/api/conversion', { line: 'agumon', reward: 'egg' })
  expect(egg.eggs).toEqual([expect.objectContaining({ line: 'agumon', upgrade: 0 })])
  expect(egg.dna).toEqual({ agumon: 150 })
  expect(egg.account.bits).toBe(0)

  const noBits = await browser.request('POST', '/api/conversion', { line: 'agumon', reward: 'egg' })
  expect(noBits.json()).toEqual({ error: 'not-enough-bits' })

  const energy = await state('POST', '/api/conversion', {
    line: 'agumon',
    reward: 'energy',
    quantity: 50,
  })
  expect(energy.dna).toEqual({ agumon: 100 })
  expect(energy.inventory.energy).toBe(50)
})

test('a full egg inventory refuses an egg before spending anything', async () => {
  // GDD INV2 and INV17: 100 eggs outside the incubator.
  await addEggs(Array.from({ length: 100 }, () => ({ grade: 'D' as const })))
  await server.db.insert(dna).values({ accountId, line: 'agumon', amount: 100 })

  const full = await browser.request('POST', '/api/conversion', { line: 'agumon', reward: 'egg' })
  expect(full.json()).toEqual({ error: 'egg-limit' })
  expect((await state('GET', '/api/me')).dna).toEqual({ agumon: 100 })
})

test('an upgrade spends the energy of its step, and protection must be in stock', async () => {
  const [egg] = await addEggs([{ grade: 'D' }])
  if (!egg) throw new Error('no egg')

  const noEnergy = await browser.request('POST', `/api/eggs/${egg.id}/upgrade`, { protect: false })
  expect(noEnergy.json()).toEqual({ error: 'not-enough-energy' })

  await server.db.insert(inventory).values({ accountId, item: 'energy', quantity: 10 })
  const noProtection = await browser.request('POST', `/api/eggs/${egg.id}/upgrade`, {
    protect: true,
  })
  expect(noProtection.json()).toEqual({ error: 'no-protection' })

  // Toward +1 always works and costs 10 (AQ-O4).
  const tried = (
    await browser.request('POST', `/api/eggs/${egg.id}/upgrade`, { protect: false })
  ).json<UpgradeResponse>()
  expect(tried.result.outcome).toBe('success')
  expect(tried.state.eggs[0]?.upgrade).toBe(1)
  expect(tried.state.inventory.energy).toBe(0)
})

test('recycled eggs give energy by grade, and a favorite stays out of it', async () => {
  // GDD INV3, INV4 and INV8: D +2 gives 10 and B gives 30, whatever the upgrade.
  const [d, b] = await addEggs([{ grade: 'D', upgrade: 2 }, { grade: 'B' }])
  if (!d || !b) throw new Error('no eggs')
  await state('PUT', `/api/eggs/${b.id}/favorite`, { favorite: true })

  const kept = await browser.request('POST', '/api/eggs/recycle', { eggs: [d.id, b.id] })
  expect(kept.json()).toEqual({ error: 'favorite' })

  await state('PUT', `/api/eggs/${b.id}/favorite`, { favorite: false })
  const recycled = await state('POST', '/api/eggs/recycle', { eggs: [d.id, b.id] })
  expect(recycled.eggs).toEqual([])
  expect(recycled.inventory.energy).toBe(40)
})

test('an egg in the incubator hatches by itself after its grade time', async () => {
  // GDD INV10 to INV12: D takes 30 min; the Digimon goes to the collection, off the team.
  const [egg] = await addEggs([{ grade: 'D' }])
  if (!egg) throw new Error('no egg')

  const started = await state('POST', '/api/incubator', { egg: egg.id })
  expect(started.eggs).toEqual([])
  expect(started.incubator).toMatchObject({ line: 'agumon', readyAt: server.now() + 30 * 60_000 })
  const busy = await browser.request('POST', '/api/incubator', { egg: egg.id })
  expect(busy.json()).toEqual({ error: 'incubator-busy' })

  server.advance(30 * 60_000)
  const hatched = await state('GET', '/api/me')
  const born = hatched.digimon.find(({ origin }) => origin?.grade === 'D')
  expect(born).toMatchObject({ species: 'agumon', level: 1, origin: { grade: 'D', upgrade: 0 } })
  expect(born?.size).toBeGreaterThanOrEqual(80)
  expect(born?.size).toBeLessThanOrEqual(110)
  expect(hatched.incubator).toBeNull()
  expect(hatched.sinceLastVisit.hatched).toEqual(['agumon'])
  expect(hatched.farm.team).not.toContain(born?.id)
})

test('evolving needs the level and the chips, and spends the chips', async () => {
  const me = await state('GET', '/api/me')
  const agumon = me.digimon.find(({ species }) => species === 'agumon')
  if (!agumon) throw new Error('no agumon')

  const low = await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, { to: 'greymon' })
  expect(low.json()).toEqual({ error: 'level-too-low' })

  await server.db.update(digimon).set({ level: 20 })
  const noChip = await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, {
    to: 'greymon',
  })
  expect(noChip.json()).toEqual({ error: 'missing-chip' })

  await server.db.insert(inventory).values({ accountId, item: 'chip:evolution', quantity: 20 })
  const evolved = (
    await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, { to: 'greymon' })
  ).json<EvolveResponse>()
  expect(evolved.state.digimon.find(({ id }) => id === agumon.id)).toMatchObject({
    species: 'greymon',
    level: 20,
  })
  expect(evolved.state.inventory.chips).toEqual({})
  expect(evolved.result.removed).toEqual([])

  const wrong = await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, {
    to: 'garurumon',
  })
  expect(wrong.json()).toEqual({ error: 'no-such-evolution' })
})

test('the team takes distinct forms, and an evolution that repeats one pushes the lower out', async () => {
  // GDD INV7 and INV13.
  const me = await state('GET', '/api/me')
  const agumon = me.digimon.find(({ species }) => species === 'agumon')
  const [greymon] = await server.db
    .insert(digimon)
    .values({ accountId, species: 'greymon', level: 30, size: 100 })
    .returning({ id: digimon.id })
  if (!agumon || !greymon) throw new Error('no team')

  const team = await state('PUT', '/api/team', { digimon: [agumon.id, greymon.id] })
  expect(team.farm.team).toEqual([agumon.id, greymon.id])
  const [twin] = await server.db
    .insert(digimon)
    .values({ accountId, species: 'greymon', level: 10, size: 100 })
    .returning({ id: digimon.id })
  const repeated = await browser.request('PUT', '/api/team', {
    digimon: [greymon.id, twin?.id],
  })
  expect(repeated.json()).toEqual({ error: 'repeated-form' })

  await server.db.update(digimon).set({ level: 20 }).where(eq(digimon.id, agumon.id))
  await server.db.insert(inventory).values({ accountId, item: 'chip:evolution', quantity: 20 })
  const evolved = (
    await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, { to: 'greymon' })
  ).json<EvolveResponse>()
  expect(evolved.result.removed).toEqual([agumon.id])
  expect(evolved.state.farm.team).toEqual([greymon.id])
  expect(evolved.state.farm.skillOrder).toEqual([greymon.id])
})

test('a team saved before the rule loses its repeated form on the next request', async () => {
  // INV7 holds for old teams too: the lower level leaves (INV13).
  const [low, high] = await server.db
    .insert(digimon)
    .values([
      { accountId, species: 'greymon', level: 21, size: 100 },
      { accountId, species: 'greymon', level: 30, size: 100 },
    ])
    .returning({ id: digimon.id })
  if (!low || !high) throw new Error('no twins')
  await server.db.update(farms).set({ team: [low.id, high.id], skillOrder: [high.id, low.id] })

  const me = await state('GET', '/api/me')
  expect(me.farm.team).toEqual([high.id])
  expect(me.farm.skillOrder).toEqual([high.id])
})

test('two Dracomon play together everywhere a team is checked, and a third never does', async () => {
  // H24: Dracomon declares a limit of two; the others keep INV7 and INV13.
  const me = await state('GET', '/api/me')
  const agumon = me.digimon.find(({ species }) => species === 'agumon')
  const [low, high, mid] = await server.db
    .insert(digimon)
    .values([20, 22, 21].map((level) => ({ accountId, species: 'dracomon', level, size: 100 })))
    .returning({ id: digimon.id })
  if (!agumon || !low || !high || !mid) throw new Error('no team')

  const three = await browser.request('PUT', '/api/team', { digimon: [low.id, high.id, mid.id] })
  expect(three.json()).toEqual({ error: 'repeated-form' })
  const pair = await state('PUT', '/api/team', { digimon: [agumon.id, low.id, high.id] })
  expect(pair.farm.team).toEqual([agumon.id, low.id, high.id])

  const [preset] = (await state('POST', '/api/presets', { name: 'Dracomon' })).presets
  await state('PUT', '/api/team', { digimon: [agumon.id] })
  const applied = await state('POST', `/api/presets/${preset?.id}/apply`)
  expect(applied.farm.team).toEqual([agumon.id, low.id, high.id])

  await server.db.update(digimon).set({ level: 20 }).where(eq(digimon.id, agumon.id))
  await server.db.insert(inventory).values({ accountId, item: 'chip:evolution', quantity: 20 })
  const evolved = (
    await browser.request('POST', `/api/digimon/${agumon.id}/evolve`, { to: 'greymon' })
  ).json<EvolveResponse>()
  expect(evolved.result.removed).toEqual([])

  // A saved team with three loses the lowest.
  await server.db.update(farms).set({ team: [low.id, high.id, mid.id], skillOrder: [low.id] })
  const saved = await state('GET', '/api/me')
  expect(saved.farm.team).toEqual([high.id, mid.id])
  expect(saved.farm.skillOrder).toEqual([])
})

test('a Jogress spends 180 chips, averages the parents and blocks the presets that held them', async () => {
  // J4, J5, J6, J8 and J11. The starter pair is the team; ExVeemon takes Agumon's place in it.
  const parents = await server.db
    .insert(digimon)
    .values([
      { accountId, species: 'exveemon', level: 75, xp: 5, size: 100 },
      { accountId, species: 'stingmon', level: 76, xp: 9, size: 160 },
    ])
    .returning({ id: digimon.id })
  const [first, second] = parents
  if (!first || !second) throw new Error('no parents')
  const me = await state('GET', '/api/me')
  const partner = me.farm.team[1]
  if (!partner) throw new Error('no starter pair')
  await state('PUT', '/api/team', { digimon: [first.id, partner] })
  await state('POST', '/api/presets', { name: 'Jogress' })
  await state('PUT', '/api/team', { digimon: [first.id] })
  await state('POST', '/api/presets', { name: 'Sozinho' })

  const broke = await browser.request('POST', '/api/fusion', { first: first.id, second: second.id })
  expect(broke.json()).toEqual({ error: 'missing-chip' })

  await server.db.insert(inventory).values({ accountId, item: 'chip:evolution', quantity: 200 })
  const fused = (
    await browser.request('POST', '/api/fusion', { first: first.id, second: second.id })
  ).json<HatchResponse>()
  expect(fused.state.digimon.find(({ id }) => id === fused.result.digimon)).toMatchObject({
    species: 'paildramon',
    level: 75,
    xp: 35_287,
    size: 130,
    origin: { grade: 'B', upgrade: 0 },
  })
  expect(fused.state.digimon.some(({ id }) => id === first.id || id === second.id)).toBe(false)
  expect(fused.state.inventory.chips.evolution).toBe(20)
  expect(fused.state.farm).toMatchObject({ team: [], skillOrder: [], status: 'stopped' })
  // J11 and INV14: both presets stay as they were, blocked whole until the player edits them.
  expect(fused.state.presets.map(({ name, team, valid }) => ({ name, team, valid }))).toEqual([
    { name: 'Jogress', team: [first.id, partner], valid: false },
    { name: 'Sozinho', team: [first.id], valid: false },
  ])
  const [blocked] = fused.state.presets
  const refused = await browser.request('POST', `/api/presets/${blocked?.id}/apply`)
  expect(refused.json()).toEqual({ error: 'preset-invalid' })
  // Editing it with the current team fixes it, under the same name.
  await state('PUT', '/api/team', { digimon: [fused.result.digimon] })
  const fixed = await state('PUT', `/api/presets/${blocked?.id}`)
  expect(fixed.presets[0]).toMatchObject({
    name: 'Jogress',
    team: [fused.result.digimon],
    valid: true,
  })
  const [row] = await server.db
    .select({ provenance: digimon.provenance })
    .from(digimon)
    .where(eq(digimon.id, fused.result.digimon))
  expect(row?.provenance?.map(({ species, size }) => ({ species, size }))).toEqual([
    { species: 'exveemon', size: 100 },
    { species: 'stingmon', size: 160 },
  ])
})

test('a Digimon can be a favorite, and the MVP has no way to release one', async () => {
  // GDD INV8 and INV16.
  const me = await state('GET', '/api/me')
  const [member] = me.farm.team
  const marked = await state('PUT', `/api/digimon/${member}/favorite`, { favorite: true })
  expect(marked.digimon.find(({ id }) => id === member)?.favorite).toBe(true)

  const release = await browser.request('POST', `/api/digimon/${member}/dismiss`)
  expect(release.statusCode).toBe(404)
})

test('milestones are claimed once, by hand, when the level reaches them', async () => {
  // GDD PROG2 to PROG6: the account's 10 gives 20 Small potions; Tai's 100 an A egg of Agumon.
  const early = await browser.request('POST', '/api/milestones', { track: 'account', level: 10 })
  expect(early.json()).toEqual({ error: 'milestone-closed' })

  await server.db.update(accounts).set({ level: 10 })
  const claimed = await state('POST', '/api/milestones', { track: 'account', level: 10 })
  expect(claimed.inventory.potions.small).toBe(40)
  expect(claimed.milestones.account).toEqual([10])
  const twice = await browser.request('POST', '/api/milestones', { track: 'account', level: 10 })
  expect(twice.json()).toEqual({ error: 'milestone-closed' })

  await server.db.update(tamers).set({ level: 100 }).where(eq(tamers.tamer, 'tai'))
  const egg = await state('POST', '/api/milestones', { track: 'tai', level: 100 })
  expect(egg.eggs).toEqual([expect.objectContaining({ line: 'agumon', grade: 'A', upgrade: 0 })])
  expect(egg.milestones.tamers.tai).toEqual([100])
})

test('a preset saves the team and its settings and puts them back in play', async () => {
  // GDD INV9 and INV14: up to ten per account.
  const me = await state('GET', '/api/me')
  const saved = await state('POST', '/api/presets', { name: 'Farm' })
  for (let more = 1; more < 10; more++) await state('POST', '/api/presets', { name: `E${more}` })
  const full = await browser.request('POST', '/api/presets', { name: 'Demais' })
  expect(full.json()).toEqual({ error: 'preset-limit' })
  expect(saved.presets).toEqual([
    expect.objectContaining({
      name: 'Farm',
      team: me.farm.team,
      tamer: 'tai',
      potionThreshold: 100,
    }),
  ])

  const [first] = me.farm.team
  await state('PUT', '/api/team', { digimon: [first] })
  await state('PUT', '/api/potions', { threshold: 80, auto: false })
  const [preset] = saved.presets
  const applied = await state('POST', `/api/presets/${preset?.id}/apply`)
  expect(applied.farm.team).toEqual(me.farm.team)
  expect(applied.account).toMatchObject({ potionThreshold: 100, autoPotion: true })

  const gone = await state('DELETE', `/api/presets/${preset?.id}`)
  expect(gone.presets.map(({ name }) => name)).not.toContain('Farm')
  expect(gone.presets).toHaveLength(9)
  const [farm] = await server.db.select().from(farms)
  expect(farm?.team).toEqual(me.farm.team)
})

test('a Digimon off the team never shows more HP than its max', async () => {
  // VIT1 doubled the stored HP and 0011 turned some Ultimates into Champions with a lower max.
  const me = await state('GET', '/api/me')
  const [first] = me.farm.team
  await state('PUT', '/api/team', { digimon: [first] })
  await server.db.update(digimon).set({ hp: 10_000 })

  const after = await state('GET', '/api/me')
  expect(after.digimon.every(({ hp, maxHp }) => hp === maxHp)).toBe(true)
})

test('rescuing boss eggs moves the oldest ones up to the limit and keeps the rest in line', async () => {
  // HUNT2 and INV17: every boss egg waits in the queue, with no deadline, oldest first.
  await server.db.insert(bossEggs).values([
    { accountId, line: 'goblimon', grade: 'D' },
    { accountId, line: 'impmon', grade: 'S' },
    { accountId, line: 'dracomon', grade: 'B' },
  ])
  await server.db
    .insert(eggs)
    .values(Array.from({ length: 98 }, () => ({ accountId, line: 'agumon', grade: 'D' as const })))
  expect((await state('GET', '/api/me')).bossEggs).toEqual([
    expect.objectContaining({ line: 'goblimon', grade: 'D' }),
    expect.objectContaining({ line: 'impmon', grade: 'S' }),
    expect.objectContaining({ line: 'dracomon', grade: 'B' }),
  ])

  const rescued = await state('POST', '/api/boss-eggs/claim')
  expect(rescued.eggs).toHaveLength(100)
  expect(rescued.eggs.filter(({ line }) => line !== 'agumon')).toEqual([
    expect.objectContaining({ line: 'goblimon', grade: 'D', upgrade: 0 }),
    expect.objectContaining({ line: 'impmon', grade: 'S', upgrade: 0 }),
  ])
  expect(rescued.bossEggs).toEqual([expect.objectContaining({ line: 'dracomon', grade: 'B' })])

  const full = await browser.request('POST', '/api/boss-eggs/claim')
  expect(full.statusCode).toBe(409)
  expect(full.json()).toEqual({ error: 'egg-limit' })
})
