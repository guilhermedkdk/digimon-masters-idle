import { z } from 'zod'

const configSchema = z.object({
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().positive().default(3000),
  // Only true when the API is reachable solely through the nginx in front of it.
  TRUST_PROXY: z.stringbool().default(false),
})

/** Server settings read from the environment once, at startup. */
export type Config = z.infer<typeof configSchema>

/** Parses the environment, failing at startup on an invalid value. */
export function readConfig(env: NodeJS.ProcessEnv): Config {
  return configSchema.parse(env)
}
