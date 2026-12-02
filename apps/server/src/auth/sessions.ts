import { randomBytes } from 'node:crypto'
import { and, eq, gt, lt } from 'drizzle-orm'
import type { FastifyReply, FastifyRequest } from 'fastify'
import type { Database } from '../db/client'
import { pendingSignups, sessions } from '../db/schema'
import { HttpError } from '../http'

const DAY = 86_400_000
const SESSION_MS = 30 * DAY
const SIGNUP_MS = 30 * 60_000

export const SESSION_COOKIE = 'sid'
export const SIGNUP_COOKIE = 'signup'
export const STATE_COOKIE = 'oauth_state'

export function randomToken(): string {
  return randomBytes(32).toString('base64url')
}

export function cookieOptions(secure: boolean, maxAgeMs: number) {
  return {
    path: '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure,
    maxAge: Math.floor(maxAgeMs / 1000),
  }
}

export async function startSession(
  db: Database,
  reply: FastifyReply,
  accountId: string,
  now: number,
  secure: boolean,
) {
  const id = randomToken()
  // Expired rows are swept here, so the table stays bounded without a background job.
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date(now)))
  await db.insert(sessions).values({ id, accountId, expiresAt: new Date(now + SESSION_MS) })
  reply.setCookie(SESSION_COOKIE, id, cookieOptions(secure, SESSION_MS))
}

export async function startSignup(
  db: Database,
  reply: FastifyReply,
  identity: { provider: string; providerUserId: string },
  now: number,
  secure: boolean,
) {
  const id = randomToken()
  await db.delete(pendingSignups).where(lt(pendingSignups.expiresAt, new Date(now)))
  await db.insert(pendingSignups).values({ id, ...identity, expiresAt: new Date(now + SIGNUP_MS) })
  reply.setCookie(SIGNUP_COOKIE, id, cookieOptions(secure, SIGNUP_MS))
}

export async function pendingSignup(db: Database, request: FastifyRequest, now: number) {
  const id = request.cookies[SIGNUP_COOKIE]
  if (!id) return null
  const [signup] = await db
    .select()
    .from(pendingSignups)
    .where(and(eq(pendingSignups.id, id), gt(pendingSignups.expiresAt, new Date(now))))
  return signup ?? null
}

/** The signed-in account, or a 401 that tells the client whether a signup is still pending. */
export async function requireAccount(
  db: Database,
  request: FastifyRequest,
  now: number,
): Promise<string> {
  const id = request.cookies[SESSION_COOKIE]
  if (id) {
    const [session] = await db
      .select({ accountId: sessions.accountId })
      .from(sessions)
      .where(and(eq(sessions.id, id), gt(sessions.expiresAt, new Date(now))))
    if (session) return session.accountId
  }
  if (await pendingSignup(db, request, now)) throw new HttpError(401, 'signup-pending')
  throw new HttpError(401, 'signed-out')
}

export async function endSession(db: Database, request: FastifyRequest, reply: FastifyReply) {
  const id = request.cookies[SESSION_COOKIE]
  if (id) await db.delete(sessions).where(eq(sessions.id, id))
  reply.clearCookie(SESSION_COOKIE, { path: '/' })
}
