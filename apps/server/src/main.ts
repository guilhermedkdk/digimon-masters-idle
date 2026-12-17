import { fileURLToPath } from 'node:url'
import { world } from '@dmi/content'
import { buildApp } from './app'
import { discordOAuth } from './auth/discord'
import { readConfig } from './config'
import { connect } from './db/client'

const config = readConfig(process.env)
// src/main.ts and dist/main.mjs both sit one level below the migrations folder.
const database = await connect(
  config.DATABASE_URL,
  fileURLToPath(new URL('../drizzle', import.meta.url)),
  config.DATABASE_POOL_SIZE,
)

const app = buildApp({
  db: database.db,
  oauth: config.discord ? { discord: discordOAuth(config.discord) } : {},
  clock: Date.now,
  world,
  secureCookies: config.SECURE_COOKIES,
  devLogin: config.DEV_LOGIN,
  guestLogin: config.GUEST_LOGIN,
  adminTools: config.ADMIN_TOOLS,
  logger: true,
  // Trusts only proxies on private networks (the nginx container). `true` would trust the whole
  // X-Forwarded-For chain, whose start the client writes, and a number trusts nothing in Fastify 5.
  trustProxy: config.TRUST_PROXY ? 'loopback, uniquelocal' : false,
})

// Docker stops containers with SIGTERM; closing lets in-flight requests finish.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    app
      .close()
      .then(() => database.close())
      .then(
        () => process.exit(0),
        (error: unknown) => {
          app.log.error({ err: error }, 'shutdown failed')
          process.exit(1)
        },
      )
  })
}

await app.listen({ host: config.HOST, port: config.PORT })
