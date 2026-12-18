import { randomUUID } from 'node:crypto'
import {
  createAccountRequest,
  deleteAccountRequest,
  devLoginRequest,
  type PendingSignup,
  type SignInError,
  type SignInOptions,
} from '@dmi/protocol'
import { and, eq } from 'drizzle-orm'
import type { FastifyInstance, FastifyReply } from 'fastify'
import { z } from 'zod'
import type { Deps } from '../app'
import { accounts, allowlist, identities, pendingSignups } from '../db/schema'
import { createAccount, NOTHING_NEW, readState } from '../game/state'
import { HttpError, uniqueViolation } from '../http'
import { OAUTH_PROVIDERS, suggestNickname } from './oauth'
import {
  cookieOptions,
  digest,
  endSession,
  OAUTH_COOKIE,
  pendingSignup,
  randomToken,
  requireAccount,
  SESSION_COOKIE,
  SIGNUP_COOKIE,
  startSession,
  startSignup,
} from './sessions'

const MINUTE = 60_000
const OAUTH_MS = 10 * MINUTE

const providerParams = z.object({ provider: z.enum(OAUTH_PROVIDERS) })
const callbackQuery = z.object({
  code: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  error: z.string().optional(),
})

// Per client address; a sign-in takes two requests, so these leave room for honest retries.
const limit = (max: number, timeWindow: number) => ({ config: { rateLimit: { max, timeWindow } } })
const OAUTH_LIMIT = limit(30, MINUTE)
const ACCOUNT_LIMIT = limit(20, MINUTE)
const GUEST_LIMIT = limit(10, 60 * MINUTE)
const DELETE_LIMIT = limit(5, MINUTE)

function home(error?: SignInError): string {
  return error ? `/?erro=${error}` : '/'
}

export function registerAuthRoutes(app: FastifyInstance, deps: Deps) {
  const { db, oauth, clock, world, secureCookies } = deps

  // An existing identity gets a session. A new one gets a pending signup, but only if invited:
  // the alpha is open to the Discord users on the allowlist (docs/SPEC.md, Conta e acesso).
  async function signIn(
    reply: FastifyReply,
    provider: string,
    user: { id: string; name: string | null },
  ): Promise<'signed-in' | 'signup' | 'not-invited'> {
    const now = clock()
    const [identity] = await db
      .select({ accountId: identities.accountId })
      .from(identities)
      .where(and(eq(identities.provider, provider), eq(identities.providerUserId, user.id)))
    if (identity) {
      await startSession(db, reply, identity.accountId, now, secureCookies)
      return 'signed-in'
    }
    if (provider === 'discord') {
      const [invited] = await db.select().from(allowlist).where(eq(allowlist.discordId, user.id))
      if (!invited) return 'not-invited'
    }
    const signup = {
      provider,
      providerUserId: user.id,
      suggestedNickname: suggestNickname(user.name),
    }
    await startSignup(db, reply, signup, now, secureCookies)
    return 'signup'
  }

  app.get(
    '/api/auth/options',
    async (): Promise<SignInOptions> => ({
      discord: oauth.discord !== undefined,
      guest: deps.guestLogin,
      dev: deps.devLogin,
    }),
  )

  // The state and the PKCE verifier ride in one short cookie: `state.verifier`.
  app.get('/api/auth/:provider', OAUTH_LIMIT, async (request, reply) => {
    const provider = oauth[providerParams.parse(request.params).provider]
    if (!provider) return reply.redirect(home('login-indisponivel'))
    const state = randomToken()
    const verifier = randomToken()
    reply.setCookie(OAUTH_COOKIE, `${state}.${verifier}`, cookieOptions(secureCookies, OAUTH_MS))
    return reply.redirect(provider.authorizeUrl({ state, codeChallenge: digest(verifier) }))
  })

  // Every way out is a redirect: the browser landed here from the provider, not from the site.
  app.get('/api/auth/:provider/callback', OAUTH_LIMIT, async (request, reply) => {
    const id = providerParams.parse(request.params).provider
    const provider = oauth[id]
    if (!provider) return reply.redirect(home('login-indisponivel'))
    const { code, state, error } = callbackQuery.parse(request.query)
    const [expected, verifier] = (request.cookies[OAUTH_COOKIE] ?? '').split('.')
    reply.clearCookie(OAUTH_COOKIE, { path: '/' })
    if (error === 'access_denied') return reply.redirect(home('login-cancelado'))
    if (error !== undefined) return reply.redirect(home('login-falhou'))
    if (!code || !state || !verifier || state !== expected) {
      return reply.redirect(home('login-expirado'))
    }

    let user: Awaited<ReturnType<typeof provider.identify>>
    try {
      user = await provider.identify({ code, codeVerifier: verifier })
    } catch (failure) {
      request.log.warn({ err: failure, provider: id }, 'oauth sign-in failed')
      return reply.redirect(home('login-falhou'))
    }
    const outcome = await signIn(reply, id, user)
    return reply.redirect(home(outcome === 'not-invited' ? 'nao-convidado' : undefined))
  })

  // A guest account lives only in this browser's cookie: nobody can sign in to it from elsewhere.
  if (deps.guestLogin) {
    app.post('/api/auth/guest', GUEST_LIMIT, async (_request, reply) => {
      const signup = { provider: 'guest', providerUserId: randomUUID(), suggestedNickname: null }
      await startSignup(db, reply, signup, clock(), secureCookies)
      return reply.status(204).send()
    })
  }

  if (deps.devLogin) {
    app.post('/api/auth/dev', async (request, reply) => {
      const { user } = devLoginRequest.parse(request.body)
      await signIn(reply, 'dev', { id: user, name: user })
      return reply.status(204).send()
    })
  }

  app.get('/api/auth/signup', async (request): Promise<PendingSignup> => {
    const signup = await pendingSignup(db, request, clock())
    if (!signup) throw new HttpError(401, 'signed-out')
    return { provider: signup.provider, nickname: signup.suggestedNickname }
  })

  app.post('/api/account', ACCOUNT_LIMIT, async (request, reply) => {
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

  // The account's rows all cascade from it: identities, sessions, Digimon, eggs and the farm.
  app.delete('/api/account', DELETE_LIMIT, async (request, reply) => {
    const accountId = await requireAccount(db, request, clock())
    const { nickname } = deleteAccountRequest.parse(request.body)
    const deleted = await db
      .delete(accounts)
      .where(and(eq(accounts.id, accountId), eq(accounts.nickname, nickname)))
      .returning({ id: accounts.id })
    if (deleted.length === 0) throw new HttpError(400, 'nickname-mismatch')
    reply.clearCookie(SESSION_COOKIE, { path: '/' })
    return reply.status(204).send()
  })

  app.post('/api/auth/logout', async (request, reply) => {
    await endSession(db, request, reply)
    return reply.status(204).send()
  })
}
