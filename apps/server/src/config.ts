import { z } from 'zod'

// An empty value, as an unfilled line of .env leaves it, counts as unset.
const optionalText = z
  .string()
  .optional()
  .transform((value) => value || undefined)

const configSchema = z
  .object({
    HOST: z.string().default('127.0.0.1'),
    PORT: z.coerce.number().int().positive().default(3000),
    // Only true when the API is reachable solely through the nginx in front of it.
    TRUST_PROXY: z.stringbool().default(false),
    // True wherever the site is served over HTTPS.
    SECURE_COOKIES: z.stringbool().default(false),
    // Sign-in by typing any user name, which reaches that user's account: local development only.
    DEV_LOGIN: z.stringbool().default(false),
    // The guest door: a throwaway account bound to one browser, safe to open on the hosted site.
    GUEST_LOGIN: z.stringbool().default(false),
    // The admin panel's routes, which rewrite the signed-in account; local development only.
    ADMIN_TOOLS: z.stringbool().default(false),
    NODE_ENV: z.string().optional(),
    DATABASE_URL: z.string().min(1),
    // Each settlement holds a connection for its transaction; Postgres allows 100 by default.
    DATABASE_POOL_SIZE: z.coerce.number().int().positive().default(10),
    DISCORD_CLIENT_ID: optionalText,
    DISCORD_CLIENT_SECRET: optionalText,
    DISCORD_REDIRECT_URI: optionalText,
  })
  .refine((env) => !(env.DEV_LOGIN && env.NODE_ENV === 'production'), {
    message: 'DEV_LOGIN must never be on with NODE_ENV=production',
  })
  .refine((env) => !(env.ADMIN_TOOLS && env.NODE_ENV === 'production'), {
    message: 'ADMIN_TOOLS must never be on with NODE_ENV=production',
  })
  .transform(
    ({
      NODE_ENV: _env,
      DISCORD_CLIENT_ID,
      DISCORD_CLIENT_SECRET,
      DISCORD_REDIRECT_URI,
      ...rest
    }) => ({
      ...rest,
      discord:
        DISCORD_CLIENT_ID && DISCORD_CLIENT_SECRET && DISCORD_REDIRECT_URI
          ? {
              clientId: DISCORD_CLIENT_ID,
              clientSecret: DISCORD_CLIENT_SECRET,
              redirectUri: DISCORD_REDIRECT_URI,
            }
          : null,
    }),
  )

/** Server settings read from the environment once, at startup. */
export type Config = z.infer<typeof configSchema>

export function readConfig(env: NodeJS.ProcessEnv): Config {
  return configSchema.parse(env)
}
