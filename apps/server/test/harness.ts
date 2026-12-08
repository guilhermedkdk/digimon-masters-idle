import { fileURLToPath } from 'node:url'
import { world } from '@dmi/content'
import type { World } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import type { FastifyInstance, LightMyRequestResponse } from 'fastify'
import { buildApp } from '../src/app'
import type { Discord } from '../src/auth/discord'
import type { Database } from '../src/db/client'
import * as schema from '../src/db/schema'

const migrationsFolder = fileURLToPath(new URL('../drizzle', import.meta.url))

// The fake Discord treats the OAuth code as the Discord user id.
const fakeDiscord: Discord = {
  authorizeUrl: (state) => `https://discord.test/authorize?state=${state}`,
  identify: async (code) => ({ id: code }),
}

export interface TestServer {
  app: FastifyInstance
  db: Database
  now(): number
  advance(ms: number): void
  close(): Promise<void>
}

export async function startServer(
  options: { devLogin?: boolean; adminTools?: boolean; world?: World } = {},
): Promise<TestServer> {
  const client = new PGlite()
  const db = drizzle(client, { schema, casing: 'snake_case' })
  await migrate(db, { migrationsFolder })
  let now = Date.UTC(2026, 11, 1, 12)

  const app = buildApp({
    db,
    discord: fakeDiscord,
    clock: () => now,
    world: options.world ?? world,
    secureCookies: false,
    devLogin: options.devLogin ?? false,
    adminTools: options.adminTools ?? false,
    logger: false,
  })

  return {
    app,
    db,
    now: () => now,
    advance: (ms) => {
      now += ms
    },
    close: async () => {
      await app.close()
      await client.close()
    },
  }
}

/** Keeps the cookies a browser would keep between requests. */
export class Browser {
  private cookies = new Map<string, string>()

  constructor(private readonly app: FastifyInstance) {}

  async request(method: 'GET' | 'POST' | 'PUT' | 'DELETE', url: string, payload?: object) {
    const response = await this.app.inject({
      method,
      url,
      cookies: Object.fromEntries(this.cookies),
      ...(payload ? { payload } : {}),
    })
    this.remember(response)
    return response
  }

  private remember(response: LightMyRequestResponse) {
    for (const cookie of response.cookies) {
      if (cookie.value === '' || (cookie.maxAge !== undefined && cookie.maxAge <= 0)) {
        this.cookies.delete(cookie.name)
      } else {
        this.cookies.set(cookie.name, cookie.value)
      }
    }
  }
}

/** Puts a Discord user on the alpha allowlist. */
export async function invite(server: TestServer, discordId: string) {
  await server.db.insert(schema.allowlist).values({ discordId })
}

/** Signs in through the fake Discord as `discordId`; an invited new user gets a pending signup. */
export async function signInWithDiscord(browser: Browser, discordId: string) {
  const start = await browser.request('GET', '/api/auth/discord')
  const state = new URL(String(start.headers.location)).searchParams.get('state')
  return browser.request('GET', `/api/auth/discord/callback?code=${discordId}&state=${state}`)
}

/** A fresh invited account, signed in, as the game state its creation returned. */
export async function newPlayer(
  server: TestServer,
  nickname: string,
  choice: { starterGroup: string; tamer: string } = { starterGroup: 'adventure', tamer: 'tai' },
): Promise<{ browser: Browser; state: GameState }> {
  const browser = new Browser(server.app)
  await invite(server, `discord-${nickname}`)
  await signInWithDiscord(browser, `discord-${nickname}`)
  const created = await browser.request('POST', '/api/account', { nickname, ...choice })
  if (created.statusCode !== 201) throw new Error(`signup failed: ${created.body}`)
  return { browser, state: created.json<GameState>() }
}
