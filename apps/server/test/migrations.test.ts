import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { asc, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { afterEach, expect, test } from 'vitest'
import { digest } from '../src/auth/sessions'
import * as schema from '../src/db/schema'
import { accounts, bossWins, digimon, farms, pendingSignups, sessions } from '../src/db/schema'

const migrationsFolder = fileURLToPath(new URL('../drizzle', import.meta.url))

interface Journal {
  entries: { idx: number; tag: string }[]
}

// The migrations up to `last`, in a folder of their own, to fill a database as it stood then.
async function folderUpTo(last: number): Promise<string> {
  const folder = await mkdtemp(join(tmpdir(), 'dmi-migrations-'))
  const journal: Journal = JSON.parse(
    await readFile(join(migrationsFolder, 'meta', '_journal.json'), 'utf8'),
  )
  const entries = journal.entries.filter((entry) => entry.idx <= last)
  await mkdir(join(folder, 'meta'))
  await writeFile(join(folder, 'meta', '_journal.json'), JSON.stringify({ ...journal, entries }))
  for (const { tag } of entries) {
    await copyFile(join(migrationsFolder, `${tag}.sql`), join(folder, `${tag}.sql`))
  }
  return folder
}

const cleanup: (() => Promise<unknown>)[] = []
afterEach(async () => {
  for (const each of cleanup.splice(0)) await each()
})

async function databaseAt(last: number) {
  const client = new PGlite()
  const db = drizzle(client, { schema, casing: 'snake_case' })
  const folder = await folderUpTo(last)
  cleanup.push(
    () => client.close(),
    () => rm(folder, { recursive: true, force: true }),
  )
  await migrate(db, { migrationsFolder: folder })
  return db
}

const parent = (species: string) => ({
  species,
  level: 40,
  xp: 0,
  size: 110,
  grade: 'B' as const,
  upgrade: 2,
})

test('0015 moves the saved maps and species that left in the 0.51 to their replacements', async () => {
  const db = await databaseAt(14)
  const owners = await db
    .insert(accounts)
    .values(
      ['wind', 'earth'].map((nickname) => ({
        nickname,
        starterGroup: 'adventure',
        activeTamer: 'tai',
      })),
    )
    .returning({ id: accounts.id })
  const [windy, earthy] = owners
  if (!windy || !earthy) throw new Error('no accounts')
  const farm = {
    team: [],
    skillOrder: [],
    status: 'farming' as const,
    settledAt: 0,
    nextBattleAt: 0,
  }
  await db.insert(farms).values([
    {
      ...farm,
      accountId: windy.id,
      map: 'wind',
      bossClocks: { forest: 1000, wind: 2000, earth: 3000 },
    },
    { ...farm, accountId: earthy.id, map: 'earth', bossClocks: {} },
  ])
  // The windy account also won where Mountain is already stored, so the two wins merge.
  await db.insert(bossWins).values([
    { accountId: windy.id, map: 'forest', lastWinAt: 1 },
    { accountId: windy.id, map: 'wind', lastWinAt: 5 },
    { accountId: windy.id, map: 'mountain', lastWinAt: 9 },
    { accountId: windy.id, map: 'earth', lastWinAt: 7 },
    { accountId: earthy.id, map: 'wind', lastWinAt: 4 },
  ])
  const species = ['veedramon', 'aeroveedramon', 'jewelbeemon', 'blackgatomon', 'ladydevimon']
  await db.insert(digimon).values([
    ...[...species, 'agumon'].map((each, index) => ({
      accountId: windy.id,
      species: each,
      level: 30 + index,
      size: 105,
      originGrade: 'A' as const,
      originUpgrade: 1,
    })),
    {
      accountId: windy.id,
      species: 'paildramon',
      level: 75,
      size: 110,
      provenance: [parent('veedramon'), parent('jewelbeemon')],
    },
    {
      accountId: windy.id,
      species: 'paildramon',
      level: 75,
      size: 110,
      provenance: [parent('exveemon'), parent('stingmon')],
    },
  ])

  await migrate(db, { migrationsFolder })

  expect(
    await db
      .select({ map: farms.map, bossClocks: farms.bossClocks })
      .from(farms)
      .orderBy(farms.map),
  ).toEqual([
    { map: 'glacier', bossClocks: {} },
    { map: 'mountain', bossClocks: { forest: 1000, mountain: 2000, glacier: 3000 } },
  ])
  const wins = await db
    .select({ map: bossWins.map, lastWinAt: bossWins.lastWinAt })
    .from(bossWins)
    .where(eq(bossWins.accountId, windy.id))
    .orderBy(bossWins.map)
  expect(wins).toEqual([
    { map: 'forest', lastWinAt: 1 },
    { map: 'glacier', lastWinAt: 7 },
    { map: 'mountain', lastWinAt: 9 },
  ])
  expect(
    await db.select({ map: bossWins.map }).from(bossWins).where(eq(bossWins.accountId, earthy.id)),
  ).toEqual([{ map: 'mountain' }])

  const rows = await db
    .select({
      species: digimon.species,
      level: digimon.level,
      size: digimon.size,
      originGrade: digimon.originGrade,
      provenance: digimon.provenance,
    })
    .from(digimon)
    .orderBy(asc(digimon.seq))
  expect(rows.slice(0, 6)).toEqual(
    ['exveemon', 'exveemon', 'stingmon', 'gatomon', 'gatomon', 'agumon'].map((each, index) => ({
      species: each,
      level: 30 + index,
      size: 105,
      originGrade: 'A',
      provenance: null,
    })),
  )
  expect(rows.slice(6).map((each) => each.provenance)).toEqual([
    [parent('exveemon'), parent('stingmon')],
    [parent('exveemon'), parent('stingmon')],
  ])
})

test('0020 hashes the stored session and signup tokens, keeping their cookies valid', async () => {
  const db = await databaseAt(19)
  const [owner] = await db
    .insert(accounts)
    .values({ nickname: 'taichi', starterGroup: 'adventure', activeTamer: 'tai' })
    .returning({ id: accounts.id })
  if (!owner) throw new Error('no account')
  const expiresAt = new Date(Date.UTC(2027, 0, 1))
  await db.insert(sessions).values({ id: 'session-token', accountId: owner.id, expiresAt })
  await db
    .insert(pendingSignups)
    .values({ id: 'signup-token', provider: 'discord', providerUserId: '1', expiresAt })

  await migrate(db, { migrationsFolder })

  expect(await db.select({ id: sessions.id }).from(sessions)).toEqual([
    { id: digest('session-token') },
  ])
  expect(await db.select({ id: pendingSignups.id }).from(pendingSignups)).toEqual([
    { id: digest('signup-token') },
  ])
})
