import type { Grade } from '@dmi/game'
import type { AccountPortrait, MapEarnings } from '@dmi/protocol'
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

/** A map's earnings before its first battle. */
export const NO_EARNINGS: MapEarnings = {
  victories: 0,
  bossVictories: 0,
  bits: 0,
  dna: {},
  tickets: 0,
  eggs: 0,
}

/** A parent of a Jogress as it was when fused (J2). */
export interface FusionParent {
  species: string
  level: number
  xp: number
  size: number
  grade: Grade | null
  upgrade: number | null
}

// Game instants (settlements, battles, hatching) are epoch milliseconds, the unit packages/game
// works in.
const epochMs = (name: string) => bigint(name, { mode: 'number' })
// Experience keeps two decimals (XP10).
const experience = () => numeric({ precision: 14, scale: 2, mode: 'number' })

const GRADES = ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'] as const

export const accounts = pgTable('accounts', {
  id: uuid().primaryKey().defaultRandom(),
  nickname: text().notNull().unique(),
  starterGroup: text().notNull(),
  activeTamer: text().notNull(),
  // What the player picked to stand for the account; null shows the active Tamer.
  portrait: jsonb().$type<AccountPortrait>(),
  // The account's own progression (GDD 12.46).
  level: integer().notNull().default(1),
  xp: experience().notNull().default(0),
  bits: bigint({ mode: 'number' }).notNull().default(0),
  // The automatic potion: up to which percent of max HP, and whether it runs (ECO9).
  potionThreshold: smallint().notNull().default(100),
  autoPotion: boolean().notNull().default(true),
  // The last request; the farm counts as offline from a while after it (PROG11).
  lastSeenAt: epochMs('last_seen_at'),
  // The account's first hatch, a lasting milestone for the encounters of the farm (PVE14).
  firstHatchAt: epochMs('first_hatch_at'),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
})

/** A way to sign in to an account; an account can have several. */
export const identities = pgTable(
  'identities',
  {
    provider: text().notNull(),
    providerUserId: text().notNull(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerUserId] }), index().on(t.accountId)],
)

/** Discord users invited to the alpha; only they can create an account. */
export const allowlist = pgTable('allowlist', {
  discordId: text().primaryKey(),
  note: text(),
})

/** A signed-in identity with no account yet, waiting for the nickname and the starter group. */
export const pendingSignups = pgTable(
  'pending_signups',
  {
    // The SHA-256 of the cookie token, never the token itself.
    id: text().primaryKey(),
    provider: text().notNull(),
    providerUserId: text().notNull(),
    suggestedNickname: text(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [index().on(t.expiresAt)],
)

export const sessions = pgTable(
  'sessions',
  {
    // The SHA-256 of the cookie token, never the token itself.
    id: text().primaryKey(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [index().on(t.accountId), index().on(t.expiresAt)],
)

/** The Tamers an account owns, each with its own level. */
export const tamers = pgTable(
  'tamers',
  {
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    tamer: text().notNull(),
    level: integer().notNull().default(1),
    xp: experience().notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.accountId, t.tamer] })],
)

export const digimon = pgTable(
  'digimon',
  {
    id: uuid().primaryKey().defaultRandom(),
    // Insertion order, stable even for rows created in the same transaction.
    seq: integer().generatedAlwaysAsIdentity(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    species: text().notNull(),
    level: integer().notNull(),
    xp: experience().notNull().default(0),
    // Experience past level 100 (XP5).
    reserve: experience().notNull().default(0),
    // Two decimals (BAL3).
    size: numeric({ precision: 5, scale: 2, mode: 'number' }).notNull(),
    originGrade: text({ enum: GRADES }),
    originUpgrade: smallint(),
    // Current HP between farm battles; null means full.
    hp: integer(),
    // The two parents of a Jogress, kept as they were (J2); null for anything else.
    provenance: jsonb().$type<FusionParent[]>(),
    favorite: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.accountId, t.seq)],
)

export const eggs = pgTable(
  'eggs',
  {
    id: uuid().primaryKey().defaultRandom(),
    seq: integer().generatedAlwaysAsIdentity(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    line: text().notNull(),
    grade: text({ enum: GRADES }).notNull(),
    upgrade: smallint().notNull().default(0),
    favorite: boolean().notNull().default(false),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.accountId, t.seq)],
)

/** Boss eggs waiting, oldest first, for room among the account's eggs (HUNT2, INV17). */
export const bossEggs = pgTable(
  'boss_eggs',
  {
    id: uuid().primaryKey().defaultRandom(),
    seq: integer().generatedAlwaysAsIdentity(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    line: text().notNull(),
    grade: text({ enum: GRADES }).notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.accountId, t.seq)],
)

/** The one incubator of the MVP and the egg in it, if any. */
export const incubations = pgTable('incubations', {
  accountId: uuid()
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  line: text().notNull(),
  grade: text({ enum: GRADES }).notNull(),
  upgrade: smallint().notNull(),
  startedAt: epochMs('started_at').notNull(),
  readyAt: epochMs('ready_at').notNull(),
})

/** Countable items: `potion:<kind>`, `protection`, `chip:<id>`, `energy` and `ticket` (HUNT8). */
export const inventory = pgTable(
  'inventory',
  {
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    item: text().notNull(),
    quantity: integer().notNull(),
  },
  (t) => [primaryKey({ columns: [t.accountId, t.item] })],
)

/** DNA per line, earned in the farm and the boss battles. The table keeps its Data-era name. */
export const dna = pgTable(
  'line_data',
  {
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    line: text().notNull(),
    amount: integer().notNull(),
  },
  (t) => [primaryKey({ columns: [t.accountId, t.line] })],
)

export const farms = pgTable('farms', {
  accountId: uuid()
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  // Seeds the farm draws; it never changes, the battle index moves on instead.
  id: uuid().notNull().defaultRandom(),
  map: text().notNull(),
  // Digimon ids in slot order.
  team: uuid().array().notNull(),
  // The same ids in the order their skills run (C16).
  skillOrder: uuid().array().notNull(),
  status: text({ enum: ['farming', 'stopped'] }).notNull(),
  settledAt: epochMs('settled_at').notNull(),
  nextBattleAt: epochMs('next_battle_at').notNull(),
  battleIndex: integer().notNull().default(0),
  // Online farm time toward the next boss roll, per map (HUNT5, HUNT6).
  bossClocks: jsonb().$type<Record<string, number>>().notNull().default({}),
  // When the team left combat for the Hub or a defeat; null while it farms (HUNT6).
  leftAt: epochMs('left_at'),
  // The server day and the offline farm time spent on it, out of the daily quota (PROG14).
  offlineDay: integer().notNull().default(0),
  offlineUsedMs: bigint({ mode: 'number' }).notNull().default(0),
  // What the farm paid on this map since the team got here; another map starts it over.
  earnings: jsonb().$type<MapEarnings>().notNull().default(NO_EARNINGS),
})

/**
 * The account's Hunt: the sequence under way, or the report of the last one until the next entry
 * (HUNT10, HUNT12). The team, the skill order and the Tamer are the farm's, locked meanwhile.
 */
export const hunts = pgTable('hunts', {
  accountId: uuid()
    .primaryKey()
    .references(() => accounts.id, { onDelete: 'cascade' }),
  // Seeds the Hunt's draws; every entry takes a new one.
  id: uuid().notNull(),
  hunt: text().notNull(),
  // Victories wanted; null repeats until the tickets run out.
  target: integer(),
  status: text({ enum: ['hunting', 'ended'] }).notNull(),
  startedAt: epochMs('started_at').notNull(),
  nextBattleAt: epochMs('next_battle_at').notNull(),
  battleIndex: integer().notNull().default(0),
  victories: integer().notNull().default(0),
  chips: integer().notNull().default(0),
  protections: integer().notNull().default(0),
  endedAt: epochMs('ended_at'),
  result: text({
    enum: ['target', 'tickets', 'defeat', 'impasse', 'gaveUp', 'disconnected'],
  }),
})

/** A boss the account beat at least once, and when it last fell. */
export const bossWins = pgTable(
  'boss_wins',
  {
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    map: text().notNull(),
    lastWinAt: epochMs('last_win_at').notNull(),
  },
  (t) => [primaryKey({ columns: [t.accountId, t.map] })],
)

/** A milestone the account claimed, on its own track or on one Tamer's (PROG5). */
export const milestoneClaims = pgTable(
  'milestone_claims',
  {
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    // `account`, or the Tamer's id.
    track: text().notNull(),
    level: integer().notNull(),
  },
  (t) => [primaryKey({ columns: [t.accountId, t.track, t.level] })],
)

/** A saved team and its settings, put back in play outside a battle (INV9, INV14). */
export const presets = pgTable(
  'presets',
  {
    id: uuid().primaryKey().defaultRandom(),
    seq: integer().generatedAlwaysAsIdentity(),
    accountId: uuid()
      .notNull()
      .references(() => accounts.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    team: uuid().array().notNull(),
    skillOrder: uuid().array().notNull(),
    tamer: text().notNull(),
    potionThreshold: smallint().notNull(),
    autoPotion: boolean().notNull(),
  },
  (t) => [index().on(t.accountId, t.seq)],
)
