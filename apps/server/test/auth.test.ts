import type { GameState } from '@dmi/protocol'
import { eq } from 'drizzle-orm'
import { afterEach, expect, test } from 'vitest'
import { digest } from '../src/auth/sessions'
import { accounts, identities, sessions } from '../src/db/schema'
import {
  Browser,
  invite,
  newPlayer,
  signInWithDiscord,
  startServer,
  type TestServer,
} from './harness'

const DAY = 86_400_000

let server: TestServer

afterEach(async () => {
  await server.close()
})

async function callback(browser: Browser, query: string) {
  return browser.request('GET', `/api/auth/discord/callback?${query}`)
}

test('the server tells the sign-in screen which doors are open', async () => {
  server = await startServer({ guestLogin: true })
  const options = await new Browser(server.app).request('GET', '/api/auth/options')
  expect(options.json()).toEqual({ discord: true, guest: true, dev: false })

  await server.close()
  server = await startServer({ discord: false, devLogin: true })
  const local = await new Browser(server.app).request('GET', '/api/auth/options')
  expect(local.json()).toEqual({ discord: false, guest: false, dev: true })
})

test('the Discord door sends a PKCE challenge and keeps the state for the callback', async () => {
  server = await startServer()
  const browser = new Browser(server.app)
  const start = await browser.request('GET', '/api/auth/discord')

  expect(start.statusCode).toBe(302)
  expect(String(start.headers.location)).toMatch(/^https:\/\/discord\.test\/authorize\?state=/)
  expect(browser.cookie('oauth')).toBeDefined()
})

test('a failed or refused Discord sign-in lands back home with a reason', async () => {
  server = await startServer()
  const browser = new Browser(server.app)

  const cancelled = await callback(browser, 'error=access_denied')
  expect(cancelled.headers.location).toBe('/?erro=login-cancelado')

  const forged = await callback(browser, 'code=someone&state=forged')
  expect(forged.headers.location).toBe('/?erro=login-expirado')

  const state = new URL(
    String((await browser.request('GET', '/api/auth/discord')).headers.location),
  ).searchParams.get('state')
  const broken = await callback(browser, `code=broken&state=${state}`)
  expect(broken.headers.location).toBe('/?erro=login-falhou')
})

test('a door that is not configured sends the player home instead of failing', async () => {
  server = await startServer({ discord: false })
  const start = await new Browser(server.app).request('GET', '/api/auth/discord')

  expect(start.statusCode).toBe(302)
  expect(start.headers.location).toBe('/?erro=login-indisponivel')
})

test('the signup suggests a nickname from the Discord name', async () => {
  server = await startServer()
  const browser = new Browser(server.app)
  await invite(server, 'discord-taichi')
  await signInWithDiscord(browser, 'discord-taichi', 'taichi.yagami')

  const signup = await browser.request('GET', '/api/auth/signup')
  expect(signup.json()).toEqual({ provider: 'discord', nickname: 'taichiyagami' })
})

test('the database keeps only a hash of the session token', async () => {
  server = await startServer()
  const { browser } = await newPlayer(server, 'taichi')
  const token = browser.cookie('sid') ?? ''

  const rows = await server.db.select({ id: sessions.id }).from(sessions)
  expect(rows).toEqual([{ id: digest(token) }])
})

test('playing keeps the session alive; thirty days away ends it', async () => {
  server = await startServer()
  const { browser } = await newPlayer(server, 'taichi')

  for (let day = 0; day < 6; day++) {
    server.advance(10 * DAY)
    expect((await browser.request('GET', '/api/me')).statusCode).toBe(200)
  }

  server.advance(31 * DAY)
  expect((await browser.request('GET', '/api/me')).json()).toEqual({ error: 'signed-out' })
})

test('a guest plays without Discord, and nobody else reaches the account', async () => {
  server = await startServer({ guestLogin: true })
  const guest = new Browser(server.app)
  expect((await guest.request('POST', '/api/auth/guest')).statusCode).toBe(204)
  expect((await guest.request('GET', '/api/auth/signup')).json()).toEqual({
    provider: 'guest',
    nickname: null,
  })

  const created = await guest.request('POST', '/api/account', {
    nickname: 'visitante',
    starterGroup: 'adventure',
    tamer: 'tai',
  })
  expect(created.statusCode).toBe(201)
  expect((await guest.request('GET', '/api/me')).json<GameState>().account.nickname).toBe(
    'visitante',
  )

  const other = new Browser(server.app)
  await other.request('POST', '/api/auth/guest')
  expect((await other.request('GET', '/api/me')).json()).toEqual({ error: 'signup-pending' })
})

test('the guest door is closed unless the server opens it', async () => {
  server = await startServer()
  const refused = await new Browser(server.app).request('POST', '/api/auth/guest')
  expect(refused.statusCode).toBe(404)
})

test('guest signups are limited per address', async () => {
  server = await startServer({ guestLogin: true })
  const browser = new Browser(server.app)
  for (let attempt = 0; attempt < 10; attempt++) {
    expect((await browser.request('POST', '/api/auth/guest')).statusCode).toBe(204)
  }

  const limited = await browser.request('POST', '/api/auth/guest')
  expect(limited.statusCode).toBe(429)
  expect(limited.json()).toEqual({ error: 'too-many-requests' })
})

test('behind the proxy, a forged X-Forwarded-For does not dodge the limits', async () => {
  server = await startServer({ guestLogin: true, trustProxy: 'loopback, uniquelocal' })
  const browser = new Browser(server.app)
  // The client writes the start of the chain; the proxy appends the address it saw.
  const from = (forged: number, real: string) => ({
    'x-forwarded-for': `198.51.100.${forged}, ${real}`,
  })
  for (let attempt = 0; attempt < 10; attempt++) {
    const signup = await browser.request(
      'POST',
      '/api/auth/guest',
      undefined,
      from(attempt, '203.0.113.9'),
    )
    expect(signup.statusCode).toBe(204)
  }

  const guest = (real: string) =>
    browser.request('POST', '/api/auth/guest', undefined, from(10, real))
  expect((await guest('203.0.113.9')).statusCode).toBe(429)
  expect((await guest('203.0.113.10')).statusCode).toBe(204)
})

test('game requests are limited per session, not per address', async () => {
  server = await startServer()
  const me = (sid: string) => server.app.inject({ method: 'GET', url: '/api/me', cookies: { sid } })
  for (let request = 0; request < 300; request++) {
    expect((await me('flooding')).statusCode).toBe(401)
  }

  const limited = await me('flooding')
  expect(limited.statusCode).toBe(429)
  expect(limited.json()).toEqual({ error: 'too-many-requests' })
  expect((await me('someone-else')).statusCode).toBe(401)
})

test('a guest account goes away with its last session', async () => {
  server = await startServer({ guestLogin: true })
  const guest = new Browser(server.app)
  await guest.request('POST', '/api/auth/guest')
  await guest.request('POST', '/api/account', {
    nickname: 'visitante',
    starterGroup: 'adventure',
    tamer: 'tai',
  })
  const { browser: tamer } = await newPlayer(server, 'taichi')

  server.advance(31 * DAY)
  // Any sign-in sweeps what expired; the Discord account outlives its session, the guest does not.
  await new Browser(server.app).request('POST', '/api/auth/guest')
  const left = await server.db.select({ nickname: accounts.nickname }).from(accounts)
  expect(left).toEqual([{ nickname: 'taichi' }])
  await signInWithDiscord(tamer, 'discord-taichi')
  expect((await tamer.request('GET', '/api/me')).statusCode).toBe(200)
})

test('a guest who logs out leaves nothing behind', async () => {
  server = await startServer({ guestLogin: true })
  const guest = new Browser(server.app)
  await guest.request('POST', '/api/auth/guest')
  await guest.request('POST', '/api/account', {
    nickname: 'visitante',
    starterGroup: 'adventure',
    tamer: 'tai',
  })

  await guest.request('POST', '/api/auth/logout')
  await new Browser(server.app).request('POST', '/api/auth/guest')
  expect(await server.db.select().from(accounts)).toEqual([])
})

test('a change sent from another site is refused', async () => {
  server = await startServer()
  const { browser } = await newPlayer(server, 'taichi')

  const forged = await browser.request(
    'PUT',
    '/api/tamer',
    { tamer: 'tai' },
    { origin: 'https://evil.test', host: 'dmi.test' },
  )
  expect(forged.statusCode).toBe(403)
  expect(forged.json()).toEqual({ error: 'cross-origin' })

  const same = await browser.request(
    'PUT',
    '/api/tamer',
    { tamer: 'tai' },
    { origin: 'https://dmi.test', host: 'dmi.test' },
  )
  expect(same.statusCode).toBe(200)
})

test('logging out also drops a pending signup', async () => {
  server = await startServer()
  const browser = new Browser(server.app)
  await invite(server, 'discord-taichi')
  await signInWithDiscord(browser, 'discord-taichi')

  await browser.request('POST', '/api/auth/logout')
  expect((await browser.request('GET', '/api/me')).json()).toEqual({ error: 'signed-out' })
})

test('deleting the account asks for its nickname and removes everything', async () => {
  server = await startServer()
  const { browser, state } = await newPlayer(server, 'taichi')

  const wrong = await browser.request('DELETE', '/api/account', { nickname: 'matt' })
  expect(wrong.statusCode).toBe(400)
  expect(wrong.json()).toEqual({ error: 'nickname-mismatch' })

  const deleted = await browser.request('DELETE', '/api/account', { nickname: 'taichi' })
  expect(deleted.statusCode).toBe(204)
  expect((await browser.request('GET', '/api/me')).json()).toEqual({ error: 'signed-out' })
  expect(await server.db.select().from(accounts).where(eq(accounts.nickname, 'taichi'))).toEqual([])
  expect(await server.db.select().from(identities)).toEqual([])
  expect(state.account.nickname).toBe('taichi')

  // The Discord user can start over, still under the allowlist.
  await signInWithDiscord(browser, 'discord-taichi')
  expect((await browser.request('GET', '/api/me')).json()).toEqual({ error: 'signup-pending' })
})
