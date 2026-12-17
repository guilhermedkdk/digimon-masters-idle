import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import pg from 'pg'
import * as schema from './schema'

/** The database or a transaction on it; node-postgres in production, PGlite in tests. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>

/** Connects to PostgreSQL and brings its schema up to date before the server takes requests. */
export async function connect(
  url: string,
  migrationsFolder: string,
  poolSize: number,
): Promise<{ db: Database; close: () => Promise<void> }> {
  // A request that waits this long for a free connection fails instead of hanging.
  const pool = new pg.Pool({ connectionString: url, max: poolSize, connectionTimeoutMillis: 5_000 })
  const db = drizzle(pool, { schema, casing: 'snake_case' })
  await migrate(db, { migrationsFolder })
  return { db, close: () => pool.end() }
}
