import Fastify, { type FastifyServerOptions } from 'fastify'

/** Builds the HTTP app without listening, so tests drive it through `inject`. */
export function buildApp(options: Pick<FastifyServerOptions, 'logger' | 'trustProxy'> = {}) {
  const app = Fastify(options)

  app.get('/api/health', async () => ({ status: 'ok' as const }))

  return app
}
