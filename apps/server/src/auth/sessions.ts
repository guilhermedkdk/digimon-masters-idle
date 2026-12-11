import { createHash, randomBytes } from 'node:crypto'
import { and, eq, gt, lt } from 'drizzle-orm'
import type { FastifyReply, FastifyRequest } from 'fastify'
import type { Database } from '../db/client'
import { pendingSignups, sessions } from '../db/schema'
import { HttpError } from '../http'

const DAY = 86_400_000
// A session ends after this long without a request; every day of play pushes the end back.
const SESSION_MS = 30 * DAY
// Browsers cap cookies near 400 days; the database, not the cookie, decides when a session ends.
const SESSION_COOKIE_MS = 400 * DAY
const SIGNUP_MS = 30 * 60_000

export const SESSION_COOKIE = 'sid'
export const SIGNUP_COOKIE = 'signup'
export const OAUTH_COOKIE = 'oauth'

export function randomToken(): string {
  return randomBytes(32).toString('base64url')
}

/**
 * SHA-256 in base64url: what the database keeps of a cookie token, so a leaked dump signs no one
 * in; also the PKCE challenge of a verifier.
 */
export function digest(text: string): string {
  return createHash('sha256').update(text).digest('base64url')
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
  const token = randomToken()
  // Expired rows are swept here, so the table stays bounded without a background job.
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date(now)))
  await db
    .insert(sessions)
    .values({ id: digest(token), accountId, expiresAt: new Date(now + SESSION_MS) })
  reply.setCookie(SESSION_COOKIE, token, cookieOptions(secure, SESSION_COOKIE_MS))
}

export async function startSignup(
  db: Database,
  reply: FastifyReply,
  signup: { provider: string; providerUserId: string; suggestedNickname: string | null },
  now: number,
  secure: boolean,
) {
  const token = randomToken()
  await db.delete(pendingSignups).where(lt(pendingSignups.expiresAt, new Date(now)))
  await db
    .insert(pendingSignups)
    .values({ id: digest(token), ...signup, expiresAt: new Date(now + SIGNUP_MS) })
  reply.setCookie(SIGNUP_COOKIE, token, cookieOptions(secure, SIGNUP_MS))
}

export async function pendingSignup(db: Database, request: FastifyRequest, now: number) {
  const token = request.cookies[SIGNUP_COOKIE]
  if (!token) return null
  const [signup] = await db
    .select()
    .from(pendingSignups)
    .where(and(eq(pendingSignups.id, digest(token)), gt(pendingSignups.expiresAt, new Date(now))))
  return signup ?? null
}

/** The signed-in account, or a 401 that tells the client whether a signup is still pending. */
export async function requireAccount(
  db: Database,
  request: FastifyRequest,
  now: number,
): Promise<string> {
  const token = request.cookies[SESSION_COOKIE]
  if (token) {
    const id = digest(token)
    const [session] = await db
      .select({ accountId: sessions.accountId, expiresAt: sessions.expiresAt })
      .from(sessions)
      .where(and(eq(sessions.id, id), gt(sessions.expiresAt, new Date(now))))
    if (session) {
      // At most one write a day per session, not one per request.
      if (session.expiresAt.getTime() < now + SESSION_MS - DAY) {
        await db
          .update(sessions)
          .set({ expiresAt: new Date(now + SESSION_MS) })
          .where(eq(sessions.id, id))
      }
      return session.accountId
    }
  }
  if (await pendingSignup(db, request, now)) throw new HttpError(401, 'signup-pending')
  throw new HttpError(401, 'signed-out')
}

/** Ends the session and any pending signup of this browser. */
export async function endSession(db: Database, request: FastifyRequest, reply: FastifyReply) {
  const session = request.cookies[SESSION_COOKIE]
  if (session) await db.delete(sessions).where(eq(sessions.id, digest(session)))
  const signup = request.cookies[SIGNUP_COOKIE]
  if (signup) await db.delete(pendingSignups).where(eq(pendingSignups.id, digest(signup)))
  reply.clearCookie(SESSION_COOKIE, { path: '/' })
  reply.clearCookie(SIGNUP_COOKIE, { path: '/' })
}
