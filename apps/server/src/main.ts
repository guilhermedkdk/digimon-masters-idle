import { buildApp } from './app'
import { readConfig } from './config'

const config = readConfig(process.env)
const app = buildApp({ logger: true, trustProxy: config.TRUST_PROXY })

// Docker stops containers with SIGTERM; closing lets in-flight requests finish.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    app.close().then(
      () => process.exit(0),
      (error: unknown) => {
        app.log.error({ err: error }, 'shutdown failed')
        process.exit(1)
      },
    )
  })
}

await app.listen({ host: config.HOST, port: config.PORT })
