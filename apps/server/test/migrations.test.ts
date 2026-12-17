import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
import { asc, eq } from 'drizzle-orm'
import { bigint, integer, jsonb, numeric, pgTable, smallint, text, uuid } from 'drizzle-orm/pg-core'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { afterEach, expect, test } from 'vitest'
import { digest } from '../src/auth/sessions'
import * as schema from '../src/db/schema'
import { bossWins, digimon, farms, pendingSignups, sessions } from '../src/db/schema'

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

// The digimon table as it stood before 0022, since an insert names every column of the table.
const digimonBefore22 = pgTable('digimon', {
  accountId: uuid('account_id').notNull(),
  species: text('species').notNull(),
  level: integer('level').notNull(),
  xp: numeric('xp', { mode: 'number' }),
  size: numeric('size', { mode: 'number' }).notNull(),
  originGrade: text('origin_grade'),
  originUpgrade: smallint('origin_upgrade'),
  hp: integer('hp'),
  provenance: jsonb('provenance'),
})

// The accounts table as far as these tests fill it, without the columns later migrations added.
const accountsBefore25 = pgTable('accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  nickname: text('nickname').notNull(),
  starterGroup: text('starter_group').notNull(),
  activeTamer: text('active_tamer').notNull(),
})

// The farms table as it stood before 0024, for the same reason.
const farmsBefore24 = pgTable('farms', {
  accountId: uuid('account_id').notNull(),
  map: text('map').notNull(),
  team: uuid('team').array().notNull(),
  skillOrder: uuid('skill_order').array().notNull(),
  status: text('status', { enum: ['farming', 'stopped'] }).notNull(),
  settledAt: bigint('settled_at', { mode: 'number' }).notNull(),
  nextBattleAt: bigint('next_battle_at', { mode: 'number' }).notNull(),
  bossClocks: jsonb('boss_clocks'),
})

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
    .insert(accountsBefore25)
    .values(
      ['wind', 'earth'].map((nickname) => ({
        nickname,
        starterGroup: 'adventure',
        activeTamer: 'tai',
      })),
    )
    .returning({ id: accountsBefore25.id })
  const [windy, earthy] = owners
  if (!windy || !earthy) throw new Error('no accounts')
  const farm = {
    team: [],
    skillOrder: [],
    status: 'farming' as const,
    settledAt: 0,
    nextBattleAt: 0,
  }
  await db.insert(farmsBefore24).values([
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
  await db.insert(digimonBefore22).values([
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
    .insert(accountsBefore25)
    .values({ nickname: 'taichi', starterGroup: 'adventure', activeTamer: 'tai' })
    .returning({ id: accountsBefore25.id })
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

test('0022 caps every Digimon at level 100 and moves the experience past it to the reserve', async () => {
  // XP3 and XP5: C(100) = 4,254,690; level 120 holds C(120) = 7,069,790.
  const db = await databaseAt(21)
  const [owner] = await db
    .insert(accountsBefore25)
    .values({ nickname: 'taichi', starterGroup: 'adventure', activeTamer: 'tai' })
    .returning({ id: accountsBefore25.id })
  if (!owner) throw new Error('no account')
  const row = (level: number, xp: number, hp: number) => ({
    accountId: owner.id,
    species: 'agumon',
    level,
    xp,
    size: 100,
    hp,
  })
  await db
    .insert(digimonBefore22)
    .values([row(50, 7, 10), row(100, 0, 20), row(100, 500.5, 30), row(120, 12.34, 40)])

  await migrate(db, { migrationsFolder })

  const rows = await db
    .select({ level: digimon.level, xp: digimon.xp, reserve: digimon.reserve, hp: digimon.hp })
    .from(digimon)
    .orderBy(asc(digimon.seq))
  expect(rows).toEqual([
    { level: 50, xp: 7, reserve: 0, hp: 10 },
    { level: 100, xp: 0, reserve: 0, hp: 20 },
    { level: 100, xp: 0, reserve: 500.5, hp: 30 },
    // Past level 100 the max HP drops, so the Digimon comes back at full HP.
    { level: 100, xp: 0, reserve: 2_815_112.34, hp: null },
  ])
})

test('0023 sends a team farming the cave back to the Hub, healed, in the forest', async () => {
  // GDD 0.54 removes the cave (HUNT7).
  const db = await databaseAt(22)
  const owners = await db
    .insert(accountsBefore25)
    .values(
      ['taichi', 'yamato'].map((nickname) => ({
        nickname,
        starterGroup: 'adventure',
        activeTamer: 'tai',
      })),
    )
    .returning({ id: accountsBefore25.id })
  const [caver, climber] = owners
  if (!caver || !climber) throw new Error('no account')
  const team = await db
    .insert(digimon)
    .values(
      [caver, climber].map(({ id }) => ({
        accountId: id,
        species: 'agumon',
        level: 10,
        size: 100,
        hp: 5,
      })),
    )
    .returning({ id: digimon.id })
  const farm = (accountId: string, map: string, member: string) => ({
    accountId,
    map,
    team: [member],
    skillOrder: [member],
    status: 'farming' as const,
    settledAt: 0,
    nextBattleAt: 0,
    bossClocks: { cave: 0, forest: 120_000 },
  })
  await db
    .insert(farmsBefore24)
    .values([
      farm(caver.id, 'cave', team[0]?.id ?? ''),
      farm(climber.id, 'mountain', team[1]?.id ?? ''),
    ])

  await migrate(db, { migrationsFolder })

  const rows = await db
    .select({
      map: farms.map,
      status: farms.status,
      leftAt: farms.leftAt,
      clocks: farms.bossClocks,
    })
    .from(farms)
    .orderBy(asc(farms.map))
  expect(rows).toEqual([
    { map: 'forest', status: 'stopped', leftAt: expect.any(Number), clocks: { forest: 120_000 } },
    { map: 'mountain', status: 'farming', leftAt: null, clocks: { cave: 0, forest: 120_000 } },
  ])
  const hp = await db.select({ hp: digimon.hp }).from(digimon).orderBy(asc(digimon.seq))
  expect(hp).toEqual([{ hp: null }, { hp: 5 }])
})
