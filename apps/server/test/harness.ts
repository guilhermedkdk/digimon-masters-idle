import { fileURLToPath } from 'node:url'
import { world } from '@dmi/content'
import type { World } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import type { FastifyInstance, LightMyRequestResponse } from 'fastify'
import { buildApp } from '../src/app'
import type { OAuthProvider } from '../src/auth/oauth'
import { digest } from '../src/auth/sessions'
import type { Database } from '../src/db/client'
import * as schema from '../src/db/schema'

const migrationsFolder = fileURLToPath(new URL('../drizzle', import.meta.url))

// The fake Discord reads the code as `id` or `id:name`, and checks the PKCE pair as the real one
// does; the code `broken` stands for Discord failing.
function fakeDiscord(): OAuthProvider {
  const challenges = new Set<string>()
  return {
    authorizeUrl: ({ state, codeChallenge }) => {
      challenges.add(codeChallenge)
      return `https://discord.test/authorize?state=${state}`
    },
    identify: async ({ code, codeVerifier }) => {
      if (code === 'broken') throw new Error('Discord is down')
      if (!challenges.has(digest(codeVerifier))) throw new Error('PKCE mismatch')
      const [id = '', name = null] = code.split(':')
      return { id, name }
    },
  }
}

export interface TestServer {
  app: FastifyInstance
  db: Database
  now(): number
  advance(ms: number): void
  close(): Promise<void>
}

export async function startServer(
  options: {
    devLogin?: boolean
    guestLogin?: boolean
    adminTools?: boolean
    discord?: boolean
    world?: World
    trustProxy?: string
  } = {},
): Promise<TestServer> {
  const client = new PGlite()
  const db = drizzle(client, { schema, casing: 'snake_case' })
  await migrate(db, { migrationsFolder })
  let now = Date.UTC(2026, 11, 1, 12)

  const app = buildApp({
    db,
    oauth: options.discord === false ? {} : { discord: fakeDiscord() },
    clock: () => now,
    world: options.world ?? world,
    secureCookies: false,
    devLogin: options.devLogin ?? false,
    guestLogin: options.guestLogin ?? false,
    adminTools: options.adminTools ?? false,
    logger: false,
    trustProxy: options.trustProxy ?? false,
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

  async request(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    url: string,
    payload?: object,
    headers: Record<string, string> = {},
  ) {
    const response = await this.app.inject({
      method,
      url,
      headers,
      cookies: Object.fromEntries(this.cookies),
      ...(payload ? { payload } : {}),
    })
    this.remember(response)
    return response
  }

  cookie(name: string): string | undefined {
    return this.cookies.get(name)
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
export async function signInWithDiscord(browser: Browser, discordId: string, name?: string) {
  const start = await browser.request('GET', '/api/auth/discord')
  const state = new URL(String(start.headers.location)).searchParams.get('state')
  const code = encodeURIComponent(name ? `${discordId}:${name}` : discordId)
  return browser.request('GET', `/api/auth/discord/callback?code=${code}&state=${state}`)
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
