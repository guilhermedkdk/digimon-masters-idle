import type { World } from '@dmi/game'
import cookie from '@fastify/cookie'
import Fastify, { type FastifyServerOptions } from 'fastify'
import { registerAdminRoutes } from './admin/routes'
import type { Discord } from './auth/discord'
import { registerAuthRoutes } from './auth/routes'
import type { Database } from './db/client'
import { registerGameRoutes } from './game/routes'
import { registerErrorHandler } from './http'

/** Everything the app talks to, so tests can hand in PGlite, a fake Discord and their own clock. */
export interface Deps {
  db: Database
  discord: Discord
  clock: () => number
  world: World
  secureCookies: boolean
  devLogin: boolean
  adminTools: boolean
}

/** Builds the HTTP app without listening, so tests drive it through `inject`. */
export function buildApp(deps: Deps & Pick<FastifyServerOptions, 'logger' | 'trustProxy'>) {
  const { logger, trustProxy, ...rest } = deps
  const app = Fastify({ logger: logger ?? false, trustProxy: trustProxy ?? false })

  app.register(cookie)
  registerErrorHandler(app)
  app.get('/api/health', async () => ({ status: 'ok' as const }))
  app.register(async (scope) => {
    registerAuthRoutes(scope, rest)
    registerGameRoutes(scope, rest)
    if (rest.adminTools) registerAdminRoutes(scope, rest)
  })

  return app
}
