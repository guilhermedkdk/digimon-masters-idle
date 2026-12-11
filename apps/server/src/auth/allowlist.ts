import { asc, eq } from 'drizzle-orm'
import { z } from 'zod'
import type { Database } from '../db/client'
import { allowlist } from '../db/schema'

// A Discord user id is a snowflake: 17 to 20 digits. Copying a username by mistake fails here.
const discordId = z.string().regex(/^\d{17,20}$/, 'a Discord user id has 17 to 20 digits')

const command = z.union([
  z.tuple([z.literal('add'), discordId]).rest(z.string()),
  z.tuple([z.literal('remove'), discordId]),
  z.tuple([z.literal('list')]),
])

export const ALLOWLIST_USAGE =
  'usage: allowlist add <discord-id> [note...] | allowlist remove <discord-id> | allowlist list'

/** Runs one allowlist command from the command line and returns what to print. */
export async function runAllowlist(db: Database, args: string[]): Promise<string> {
  const parsed = command.safeParse(args)
  if (!parsed.success) throw new Error(ALLOWLIST_USAGE)
  const [verb, id, ...note] = parsed.data

  if (verb === 'add' && id) {
    const text = note.join(' ') || null
    await db
      .insert(allowlist)
      .values({ discordId: id, note: text })
      .onConflictDoUpdate({ target: allowlist.discordId, set: { note: text } })
    return `invited ${id}`
  }
  if (verb === 'remove' && id) {
    const removed = await db
      .delete(allowlist)
      .where(eq(allowlist.discordId, id))
      .returning({ id: allowlist.discordId })
    return removed.length > 0 ? `removed ${id}` : `${id} was not invited`
  }
  const rows = await db.select().from(allowlist).orderBy(asc(allowlist.discordId))
  if (rows.length === 0) return 'nobody is invited'
  return rows
    .map(({ discordId: each, note: text }) => (text ? `${each}  ${text}` : each))
    .join('\n')
}
