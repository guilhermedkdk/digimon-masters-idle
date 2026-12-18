/** Who signed in, as the provider tells it; `name` seeds the nickname suggestion. */
export interface OAuthUser {
  id: string
  name: string | null
}

/** One provider's authorization code flow with PKCE (S256); the tests swap in a fake. */
export interface OAuthProvider {
  authorizeUrl(params: { state: string; codeChallenge: string }): string
  identify(params: { code: string; codeVerifier: string }): Promise<OAuthUser>
}

// Google joins here in the beta (docs/SPEC.md, Conta e acesso).
export const OAUTH_PROVIDERS = ['discord'] as const

export type OAuthProviderId = (typeof OAUTH_PROVIDERS)[number]

/** The providers configured on this server; a missing one keeps its door closed. */
export type OAuthProviders = Partial<Record<OAuthProviderId, OAuthProvider>>

/** A provider's display name made into a valid nickname, or null when too little is left. */
export function suggestNickname(name: string | null): string | null {
  const nickname = (name ?? '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 16)
  return nickname.length >= 3 ? nickname : null
}
