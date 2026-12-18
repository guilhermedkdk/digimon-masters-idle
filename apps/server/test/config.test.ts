import { expect, test } from 'vitest'
import { readConfig } from '../src/config'

const database = { DATABASE_URL: 'postgres://dmi@localhost:5432/dmi' }

test('defaults bind to localhost, plain cookies, no proxy trust, no dev tools and no Discord', () => {
  expect(readConfig(database)).toEqual({
    HOST: '127.0.0.1',
    PORT: 3000,
    TRUST_PROXY: false,
    SECURE_COOKIES: false,
    DEV_LOGIN: false,
    GUEST_LOGIN: false,
    ADMIN_TOOLS: false,
    DATABASE_URL: database.DATABASE_URL,
    DATABASE_POOL_SIZE: 10,
    discord: null,
  })
})

test('reads the container settings and the Discord app', () => {
  const config = readConfig({
    ...database,
    HOST: '0.0.0.0',
    TRUST_PROXY: 'true',
    SECURE_COOKIES: 'true',
    DISCORD_CLIENT_ID: 'id',
    DISCORD_CLIENT_SECRET: 'secret',
    DISCORD_REDIRECT_URI: 'https://dmi.test/api/auth/discord/callback',
  })

  expect(config).toMatchObject({ HOST: '0.0.0.0', TRUST_PROXY: true, SECURE_COOKIES: true })
  expect(config.discord).toEqual({
    clientId: 'id',
    clientSecret: 'secret',
    redirectUri: 'https://dmi.test/api/auth/discord/callback',
  })
})

test('empty Discord lines of a .env leave Discord off', () => {
  const config = readConfig({
    ...database,
    DISCORD_CLIENT_ID: '',
    DISCORD_CLIENT_SECRET: '',
    DISCORD_REDIRECT_URI: '',
  })

  expect(config.discord).toBeNull()
})

test('opens the guest door, also in production', () => {
  expect(readConfig({ ...database, GUEST_LOGIN: 'true', NODE_ENV: 'production' })).toMatchObject({
    GUEST_LOGIN: true,
  })
})

test('refuses the dev login in production', () => {
  expect(() => readConfig({ ...database, DEV_LOGIN: 'true', NODE_ENV: 'production' })).toThrow(
    /DEV_LOGIN/,
  )
})

test('refuses the admin tools in production', () => {
  expect(() => readConfig({ ...database, ADMIN_TOOLS: 'true', NODE_ENV: 'production' })).toThrow(
    /ADMIN_TOOLS/,
  )
})

test('needs a database', () => {
  expect(() => readConfig({})).toThrow()
})
