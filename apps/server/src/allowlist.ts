import { fileURLToPath } from 'node:url'
import { runAllowlist } from './auth/allowlist'
import { connect } from './db/client'

// The alpha's guest list from a shell: `pnpm allowlist add <discord-id> [note]` in development,
// `docker compose exec api node dist/allowlist.mjs ...` on the host.
const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')
const database = await connect(url, fileURLToPath(new URL('../drizzle', import.meta.url)), 1)
try {
  console.log(await runAllowlist(database.db, process.argv.slice(2)))
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await database.close()
}
