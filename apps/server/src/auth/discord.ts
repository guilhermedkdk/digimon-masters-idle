import { z } from 'zod'

/** The part of Discord's OAuth the server needs; the tests swap in a fake. */
export interface Discord {
  authorizeUrl(state: string): string
  // Exchanges the callback code for the signed-in Discord user.
  identify(code: string): Promise<{ id: string }>
}

const tokenResponse = z.object({ access_token: z.string() })
const userResponse = z.object({ id: z.string() })

/** Discord's real OAuth2 endpoints, with the `identify` scope only. */
export function discordOAuth(app: {
  clientId: string
  clientSecret: string
  redirectUri: string
}): Discord {
  return {
    authorizeUrl(state) {
      const url = new URL('https://discord.com/oauth2/authorize')
      url.search = new URLSearchParams({
        client_id: app.clientId,
        redirect_uri: app.redirectUri,
        response_type: 'code',
        scope: 'identify',
        state,
      }).toString()
      return url.toString()
    },

    async identify(code) {
      const token = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: app.clientId,
          client_secret: app.clientSecret,
          grant_type: 'authorization_code',
          code,
          redirect_uri: app.redirectUri,
        }),
      })
      if (!token.ok) throw new Error(`Discord token exchange failed with ${token.status}`)
      const { access_token } = tokenResponse.parse(await token.json())

      const user = await fetch('https://discord.com/api/users/@me', {
        headers: { Authorization: `Bearer ${access_token}` },
      })
      if (!user.ok) throw new Error(`Discord user lookup failed with ${user.status}`)
      return userResponse.parse(await user.json())
    },
  }
}
