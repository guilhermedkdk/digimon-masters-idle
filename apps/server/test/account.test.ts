import type { GameState } from '@dmi/protocol'
import { afterEach, beforeEach, expect, test } from 'vitest'
import {
  Browser,
  invite,
  newPlayer,
  signInWithDiscord,
  startServer,
  type TestServer,
} from './harness'

let server: TestServer

beforeEach(async () => {
  server = await startServer()
})

afterEach(async () => {
  await server.close()
})

test('an invited Discord user signs up with a starter group and a Tamer', async () => {
  const browser = new Browser(server.app)
  await invite(server, 'discord-taichi')
  const callback = await signInWithDiscord(browser, 'discord-taichi')
  expect(callback.headers.location).toBe('/')

  const pending = await browser.request('GET', '/api/me')
  expect(pending.statusCode).toBe(401)
  expect(pending.json()).toEqual({ error: 'signup-pending' })

  const created = await browser.request('POST', '/api/account', {
    nickname: 'taichi',
    starterGroup: 'adventure',
    tamer: 'tai',
  })
  expect(created.statusCode).toBe(201)
  const state = created.json<GameState>()
  // ECO27, ECO28 and AQ-O7; every Tamer in the alpha (PROG10).
  expect(state.account).toEqual({
    nickname: 'taichi',
    level: 1,
    xp: 0,
    bits: 1000,
    activeTamer: 'tai',
    portrait: null,
    // ECO9: the automatic potion drinks up to 100% by default.
    potionThreshold: 100,
    autoPotion: true,
    firstHatchAt: null,
  })
  expect(state.inventory.potions.small).toBe(20)
  expect(state.tamers.map(({ id }) => id)).toEqual([
    'davis',
    'henry',
    'kari',
    'ken',
    'matt',
    'tai',
    'takato',
    'tk',
  ])
  expect(
    state.digimon.map(({ species, level, size, hp, maxHp, origin }) => ({
      species,
      level,
      size,
      full: hp === maxHp,
      origin,
    })),
  ).toEqual([
    { species: 'agumon', level: 5, size: 100, full: true, origin: { grade: 'C', upgrade: 0 } },
    { species: 'gabumon', level: 5, size: 100, full: true, origin: { grade: 'C', upgrade: 0 } },
  ])
  expect(state.farm).toMatchObject({
    map: 'forest',
    team: state.digimon.map(({ id }) => id),
    status: 'farming',
  })
  expect(state.maps).toEqual(['forest'])
})

test('a Discord user not on the allowlist cannot sign up', async () => {
  const browser = new Browser(server.app)
  const callback = await signInWithDiscord(browser, 'discord-stranger')

  expect(callback.headers.location).toBe('/?erro=nao-convidado')
  expect((await browser.request('GET', '/api/me')).json()).toEqual({ error: 'signed-out' })
})

test('signup refuses a Tamer outside the group and a nickname already taken', async () => {
  await newPlayer(server, 'taichi')
  const browser = new Browser(server.app)
  await invite(server, 'discord-other')
  await signInWithDiscord(browser, 'discord-other')

  const wrongTamer = await browser.request('POST', '/api/account', {
    nickname: 'other',
    starterGroup: 'adventure',
    tamer: 'davis',
  })
  expect(wrongTamer.json()).toEqual({ error: 'invalid-starter' })

  const taken = await browser.request('POST', '/api/account', {
    nickname: 'taichi',
    starterGroup: 'adventure',
    tamer: 'tai',
  })
  expect(taken.statusCode).toBe(409)
  expect(taken.json()).toEqual({ error: 'nickname-taken' })
})

test('a returning user signs straight in, even after leaving the allowlist', async () => {
  await newPlayer(server, 'taichi')
  const browser = new Browser(server.app)
  await signInWithDiscord(browser, 'discord-taichi')

  const me = await browser.request('GET', '/api/me')
  expect(me.statusCode).toBe(200)
  expect(me.json<GameState>().account.nickname).toBe('taichi')
})
