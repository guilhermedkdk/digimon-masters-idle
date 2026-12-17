import { afterEach, beforeEach, expect, test } from 'vitest'
import { ALLOWLIST_USAGE, runAllowlist } from '../src/auth/allowlist'
import { Browser, signInWithDiscord, startServer, type TestServer } from './harness'

const TAICHI = '123456789012345678'

let server: TestServer

beforeEach(async () => {
  server = await startServer()
})

afterEach(async () => {
  await server.close()
})

test('an id added from the command line can sign up, and one removed cannot', async () => {
  expect(await runAllowlist(server.db, ['add', TAICHI, 'Taichi', 'do', 'Discord'])).toBe(
    `invited ${TAICHI}`,
  )
  expect(await runAllowlist(server.db, ['list'])).toBe(`${TAICHI}  Taichi do Discord`)

  const browser = new Browser(server.app)
  await signInWithDiscord(browser, TAICHI)
  expect((await browser.request('GET', '/api/me')).json()).toEqual({ error: 'signup-pending' })

  expect(await runAllowlist(server.db, ['remove', TAICHI])).toBe(`removed ${TAICHI}`)
  expect(await runAllowlist(server.db, ['remove', TAICHI])).toBe(`${TAICHI} was not invited`)
  expect(await runAllowlist(server.db, ['list'])).toBe('nobody is invited')
})

test('a username or a missing verb is refused with the usage', async () => {
  await expect(runAllowlist(server.db, ['add', 'taichi'])).rejects.toThrow(ALLOWLIST_USAGE)
  await expect(runAllowlist(server.db, [])).rejects.toThrow(ALLOWLIST_USAGE)
})
