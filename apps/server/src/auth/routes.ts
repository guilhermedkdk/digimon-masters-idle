import { createAccountRequest, devLoginRequest } from '@dmi/protocol'
import { and, eq } from 'drizzle-orm'
import type { FastifyInstance, FastifyReply } from 'fastify'
import { z } from 'zod'
import type { Deps } from '../app'
import { allowlist, identities, pendingSignups } from '../db/schema'
import { createAccount, NOTHING_NEW, readState } from '../game/state'
import { HttpError, uniqueViolation } from '../http'
import {
  cookieOptions,
  endSession,
  pendingSignup,
  randomToken,
  SIGNUP_COOKIE,
  STATE_COOKIE,
  startSession,
  startSignup,
} from './sessions'

const callbackQuery = z.object({ code: z.string().min(1), state: z.string().min(1) })

export function registerAuthRoutes(app: FastifyInstance, deps: Deps) {
  const { db, discord, clock, world, secureCookies } = deps

  // An existing identity gets a session. A new one gets a pending signup, but only if invited:
  // the alpha is open to the Discord users on the allowlist (docs/SPEC.md, Conta e acesso).
  async function signIn(
    reply: FastifyReply,
    provider: string,
    providerUserId: string,
  ): Promise<'signed-in' | 'signup' | 'not-invited'> {
    const now = clock()
    const [identity] = await db
      .select({ accountId: identities.accountId })
      .from(identities)
      .where(and(eq(identities.provider, provider), eq(identities.providerUserId, providerUserId)))
    if (identity) {
      await startSession(db, reply, identity.accountId, now, secureCookies)
      return 'signed-in'
    }
    if (provider === 'discord') {
      const [invited] = await db
        .select()
        .from(allowlist)
        .where(eq(allowlist.discordId, providerUserId))
      if (!invited) return 'not-invited'
    }
    await startSignup(db, reply, { provider, providerUserId }, now, secureCookies)
    return 'signup'
  }

  app.get('/api/auth/discord', async (_request, reply) => {
    const state = randomToken()
    reply.setCookie(STATE_COOKIE, state, cookieOptions(secureCookies, 10 * 60_000))
    return reply.redirect(discord.authorizeUrl(state))
  })

  app.get('/api/auth/discord/callback', async (request, reply) => {
    const { code, state } = callbackQuery.parse(request.query)
    if (state !== request.cookies[STATE_COOKIE]) throw new HttpError(400, 'invalid-state')
    reply.clearCookie(STATE_COOKIE, { path: '/' })

    const user = await discord.identify(code)
    const outcome = await signIn(reply, 'discord', user.id)
    return reply.redirect(outcome === 'not-invited' ? '/?erro=nao-convidado' : '/')
  })

  if (deps.devLogin) {
    app.post('/api/auth/dev', async (request, reply) => {
      const { user } = devLoginRequest.parse(request.body)
      await signIn(reply, 'dev', user)
      return reply.status(204).send()
    })
  }

  app.post('/api/account', async (request, reply) => {
    const now = clock()
    const signup = await pendingSignup(db, request, now)
    if (!signup) throw new HttpError(401, 'signed-out')
    const { nickname, starterGroup, tamer } = createAccountRequest.parse(request.body)

    // Two signups racing past the nickname check meet the unique indexes: a refusal, not a crash.
    const state = await db
      .transaction(async (tx) => {
        const accountId = await createAccount(
          tx,
          { ...signup, nickname, starterGroup, tamer },
          now,
          world,
        )
        await tx.delete(pendingSignups).where(eq(pendingSignups.id, signup.id))
        await startSession(tx, reply, accountId, now, secureCookies)
        return readState(tx, accountId, now, world, NOTHING_NEW)
      })
      .catch((error: unknown) => {
        const constraint = uniqueViolation(error)
        if (constraint === null) throw error
        throw new HttpError(
          409,
          constraint.includes('nickname') ? 'nickname-taken' : 'already-registered',
        )
      })
    reply.clearCookie(SIGNUP_COOKIE, { path: '/' })
    return reply.status(201).send(state)
  })

  app.post('/api/auth/logout', async (request, reply) => {
    await endSession(db, request, reply)
    return reply.status(204).send()
  })
}
