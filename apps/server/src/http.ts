import type { FastifyInstance } from 'fastify'
import { ZodError } from 'zod'

/** A refusal the client can act on: an HTTP status and a stable error code. */
export class HttpError extends Error {
  constructor(
    readonly status: 400 | 401 | 403 | 404 | 409 | 429 | 503,
    readonly code: string,
  ) {
    super(code)
  }
}

export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof HttpError) return reply.status(error.status).send({ error: error.code })
    if (error instanceof ZodError) return reply.status(400).send({ error: 'invalid-request' })
    request.log.error({ err: error }, 'request failed')
    return reply.status(500).send({ error: 'internal' })
  })
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

function hostOf(origin: string): string | null {
  try {
    return new URL(origin).host
  } catch {
    return null
  }
}

/**
 * Refuses a change whose Origin names another site. The Lax session cookie already keeps most
 * cross-site requests out; this also covers sites on the same domain. A request without Origin
 * does not come from a browser page and passes.
 */
export function registerOriginCheck(app: FastifyInstance) {
  app.addHook('onRequest', async (request) => {
    if (SAFE_METHODS.has(request.method)) return
    const origin = request.headers.origin
    if (origin !== undefined && hostOf(origin) !== request.host) {
      throw new HttpError(403, 'cross-origin')
    }
  })
}

/** The constraint a unique violation hit (Postgres 23505), looking through Drizzle's wrapper. */
export function uniqueViolation(error: unknown): string | null {
  for (let current: unknown = error; current instanceof Error; current = current.cause) {
    if ('code' in current && current.code === '23505') {
      return 'constraint' in current && typeof current.constraint === 'string'
        ? current.constraint
        : ''
    }
  }
  return null
}
