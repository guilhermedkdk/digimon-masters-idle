import type { World } from '@dmi/game'
import cookie from '@fastify/cookie'
import rateLimit from '@fastify/rate-limit'
import Fastify, { type FastifyServerOptions } from 'fastify'
import { registerAdminRoutes } from './admin/routes'
import type { OAuthProviders } from './auth/oauth'
import { registerAuthRoutes } from './auth/routes'
import type { Database } from './db/client'
import { registerGameRoutes } from './game/routes'
import { HttpError, registerErrorHandler, registerOriginCheck } from './http'

/** Everything the app talks to, so tests can hand in PGlite, a fake Discord and their own clock. */
export interface Deps {
  db: Database
  oauth: OAuthProviders
  clock: () => number
  world: World
  secureCookies: boolean
  devLogin: boolean
  guestLogin: boolean
  adminTools: boolean
}

/** Builds the HTTP app without listening, so tests drive it through `inject`. */
export function buildApp(deps: Deps & Pick<FastifyServerOptions, 'logger' | 'trustProxy'>) {
  const { logger, trustProxy, ...rest } = deps
  const app = Fastify({ logger: logger ?? false, trustProxy: trustProxy ?? false })

  app.register(cookie)
  // Only routes that declare `config.rateLimit` are limited, per client address.
  app.register(rateLimit, {
    global: false,
    errorResponseBuilder: () => new HttpError(429, 'too-many-requests'),
  })
  registerErrorHandler(app)
  registerOriginCheck(app)
  app.get('/api/health', async () => ({ status: 'ok' as const }))
  app.register(async (scope) => {
    registerAuthRoutes(scope, rest)
    registerGameRoutes(scope, rest)
    if (rest.adminTools) registerAdminRoutes(scope, rest)
  })

  return app
}
