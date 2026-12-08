import { fileURLToPath } from 'node:url'
import { world } from '@dmi/content'
import { buildApp } from './app'
import { type Discord, discordOAuth } from './auth/discord'
import { readConfig } from './config'
import { connect } from './db/client'
import { HttpError } from './http'

const config = readConfig(process.env)
// src/main.ts and dist/main.mjs both sit one level below the migrations folder.
const database = await connect(
  config.DATABASE_URL,
  fileURLToPath(new URL('../drizzle', import.meta.url)),
)

const discordMissing: Discord = {
  authorizeUrl: () => {
    throw new HttpError(503, 'discord-not-configured')
  },
  identify: async () => {
    throw new HttpError(503, 'discord-not-configured')
  },
}

const app = buildApp({
  db: database.db,
  discord: config.discord ? discordOAuth(config.discord) : discordMissing,
  clock: Date.now,
  world,
  secureCookies: config.SECURE_COOKIES,
  devLogin: config.DEV_LOGIN,
  adminTools: config.ADMIN_TOOLS,
  logger: true,
  trustProxy: config.TRUST_PROXY,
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
