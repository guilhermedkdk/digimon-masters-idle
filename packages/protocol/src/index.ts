import type { Grade, HuntResult, PotionKind } from '@dmi/game'
import { z } from 'zod'

const id = z.string().min(1)
const potionKind = z.enum(['small', 'medium', 'large', 'superior', 'ultimate'])

/** Creates the account of a pending signup. */
export const createAccountRequest = z.object({
  nickname: z.string().regex(/^[A-Za-z0-9_]{3,16}$/),
  starterGroup: id,
  tamer: id,
})

/** Signs in without Discord, in local development only. */
export const devLoginRequest = z.object({ user: id })

/** Deletes the signed-in account; the nickname, typed again, confirms it. */
export const deleteAccountRequest = z.object({ nickname: z.string() })

/** The ways in that the server has open, for the sign-in screen. */
export interface SignInOptions {
  discord: boolean
  guest: boolean
  dev: boolean
}

/** A signed-in identity still choosing its nickname, with a suggestion from the provider. */
export interface PendingSignup {
  provider: string
  nickname: string | null
}

/** Why an OAuth sign-in came back home, in the `erro` query of `/`. */
export type SignInError =
  | 'nao-convidado'
  | 'login-cancelado'
  | 'login-expirado'
  | 'login-falhou'
  | 'login-indisponivel'

/**
 * The farm team, one to three Digimon in field order, and the same Digimon in the order their
 * skills run (C16); the skill order follows the field order when omitted.
 */
export const teamRequest = z
  .object({
    digimon: z.array(z.uuid()).min(1).max(3),
    skillOrder: z.array(z.uuid()).min(1).max(3).optional(),
  })
  .refine(
    ({ digimon, skillOrder }) =>
      !skillOrder ||
      (skillOrder.length === digimon.length &&
        new Set(skillOrder).size === skillOrder.length &&
        skillOrder.every((each) => digimon.includes(each))),
    { message: 'the skill order is a permutation of the team' },
  )

export const tamerRequest = z.object({ tamer: id })

/**
 * What stands for an account wherever it shows: one of its Tamers, or the species of a Digimon of
 * its collection. Never an image the player sends.
 */
export const portrait = z.object({ kind: z.enum(['tamer', 'species']), id })

export type AccountPortrait = z.infer<typeof portrait>

/** Picks the account's portrait; null goes back to showing the active Tamer. */
export const portraitRequest = z.object({ portrait: portrait.nullable() })

export const farmRequest = z.object({ map: id })

/**
 * Enters a Hunt with the farm team, skill order and Tamer, locked until it ends: a number of
 * victories, or every ticket the account holds (HUNT10).
 */
export const huntRequest = z.object({
  hunt: id,
  target: z.union([z.number().int().min(1).max(10_000), z.literal('all')]),
})

/**
 * The automatic potion: the percent of HP it drinks up to, in steps of ten, and whether at all
 * (ECO9). The team always drinks the largest potion it holds (ECO10).
 */
export const potionsRequest = z
  .object({
    threshold: z.number().int().min(0).max(100).multipleOf(10).optional(),
    auto: z.boolean().optional(),
  })
  .refine((settings) => Object.values(settings).some((value) => value !== undefined), {
    message: 'change at least one setting',
  })

export const buyPotionsRequest = z.object({
  potion: potionKind,
  quantity: z.number().int().min(1).max(1000),
})

/** DNA of one line into an egg of that line, or into as much energy. */
export const conversionRequest = z.discriminatedUnion('reward', [
  z.object({ line: id, reward: z.literal('egg') }),
  z.object({ line: id, reward: z.literal('energy'), quantity: z.number().int().min(1) }),
])

export const upgradeRequest = z.object({ protect: z.boolean() })

export const recycleRequest = z.object({ eggs: z.array(z.uuid()).min(1).max(100) })

export const favoriteRequest = z.object({ favorite: z.boolean() })

export const incubateRequest = z.object({ egg: z.uuid() })

export const evolveRequest = z.object({ to: id })

export const fuseRequest = z.object({ first: z.uuid(), second: z.uuid() })

/** Claims a milestone of the account's track or of one Tamer's track. */
export const milestoneRequest = z.object({
  track: z.union([z.literal('account'), id]),
  level: z.number().int().min(1),
})

export const presetRequest = z.object({ name: z.string().trim().min(1).max(20) })

const grade = z.enum(['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'])
const level = z.number().int().min(1).max(200)
// XP3: a Digimon stops at level 100; the account and the Tamer have no cap.
const digimonLevel = z.number().int().min(1).max(100)
const size = z.number().min(50).max(200)
const quantity = z.number().int().min(0).max(1_000_000_000)

/**
 * A change the admin panel makes to the signed-in account, in development only. The server checks
 * every id against the world.
 */
export const adminCommand = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('bits'), bits: quantity }),
  z.object({ kind: z.literal('accountLevel'), level }),
  z.object({ kind: z.literal('tamerLevel'), tamer: id, level }),
  // `potion:<kind>`, `protection`, `energy`, `ticket` or `chip:<id>`, as the inventory keeps them.
  z.object({ kind: z.literal('item'), item: id, quantity }),
  z.object({ kind: z.literal('dna'), line: id, amount: quantity }),
  z.object({
    kind: z.literal('addDigimon'),
    species: id,
    level: digimonLevel,
    size,
    grade,
    upgrade: z.number().int().min(0).max(10),
  }),
  z.object({
    kind: z.literal('editDigimon'),
    digimon: z.uuid(),
    level: digimonLevel.optional(),
    size: size.optional(),
  }),
  z.object({
    kind: z.literal('addEggs'),
    line: id,
    grade,
    upgrade: z.number().int().min(0).max(10),
    count: z.number().int().min(1).max(100),
  }),
  z.object({ kind: z.literal('hatchNow') }),
  z.object({ kind: z.literal('bossNow') }),
  // The boss comes the natural way after this many seconds of farming, its roll a sure hit.
  z.object({
    kind: z.literal('bossSoon'),
    seconds: z
      .number()
      .int()
      .min(5)
      .max(9 * 60),
  }),
  z.object({ kind: z.literal('defeatBoss'), map: id }),
  // Moves the account's clocks back, as if the player had been away that long.
  z.object({
    kind: z.literal('absence'),
    minutes: z
      .number()
      .int()
      .min(1)
      .max(3 * 24 * 60),
  }),
  z.object({ kind: z.literal('resetOffline') }),
])

export type AdminCommand = z.infer<typeof adminCommand>

/** A throwaway account for manual tests, signed in at once. */
export const testAccountRequest = z.object({ starterGroup: id, tamer: id })

/** What the farm and the Hunt earned since the previous request of the account. */
export interface SinceLastVisit {
  victories: number
  bossVictories: number
  /** Boss fights lost; the team went back to the Hub, healed (B7.1). */
  bossDefeats: number
  /** Whether the team fell to common enemies and went back to the Hub. */
  defeated: boolean
  bits: number
  dna: Record<string, number>
  /** Hunt tickets the farm bosses gave (HUNT8). */
  tickets: number
  /** Chips and protections of Hunt victories (HUNT11). */
  chips: Record<string, number>
  protections: number
  potionsUsed: number
  /** Farm time spent offline, which paid half. */
  offlineMs: number
  /** Eggs a farm boss dropped into the rescue queue (HUNT2). */
  eggs: { line: string; grade: Grade }[]
  /** Species of the eggs that hatched meanwhile. */
  hatched: string[]
}

/** What the farm paid on its current map since the team got there; another map starts it over. */
export interface MapEarnings {
  victories: number
  bossVictories: number
  bits: number
  dna: Record<string, number>
  tickets: number
  /** Boss eggs sent to the rescue queue. */
  eggs: number
}

/** A Digimon of the account, with its HP in the farm. */
export interface DigimonView {
  id: string
  species: string
  level: number
  xp: number
  /** Experience past level 100 (XP5), without effect on power. */
  reserve: number
  size: number
  hp: number
  maxHp: number
  origin: { grade: Grade; upgrade: number } | null
  favorite: boolean
}

/** A saved team the player can put back in play (INV9, INV14). */
export interface PresetView {
  id: string
  name: string
  team: string[]
  skillOrder: string[]
  tamer: string
  potionThreshold: number
  autoPotion: boolean
  /** Whether it can be applied: a preset that lost a Digimon or repeats a form is blocked (INV14). */
  valid: boolean
}

/**
 * The account's Hunt: the sequence under way, or the last one until the next entry. Its team,
 * skill order and Tamer are the farm's, and `nextHuntBattle` replays the battle in progress from
 * `id`, `battleIndex` and `nextBattleAt` (HUNT10).
 */
export interface HuntView {
  /** Seeds the Hunt's battles. */
  id: string
  hunt: string
  status: 'hunting' | 'ended'
  /** Victories wanted; null repeats until the tickets run out. */
  target: number | null
  /** Victories so far, each one a ticket spent. */
  victories: number
  startedAt: number
  nextBattleAt: number
  battleIndex: number
  /** What the victories gave so far (HUNT11). */
  rewards: { chips: number; protections: number }
  /** Set once the sequence ended, for the closing report (HUNT12). */
  report: { result: HuntResult; endedAt: number; durationMs: number; ticketsLeft: number } | null
}

/** Everything the client shows, after the settlement of the request. */
export interface GameState {
  now: number
  account: {
    nickname: string
    level: number
    xp: number
    bits: number
    activeTamer: string
    /** The portrait the player picked; null shows the active Tamer. */
    portrait: AccountPortrait | null
    potionThreshold: number
    autoPotion: boolean
    /** When the account's first egg hatched; the farm meets more enemies from then on (PVE14). */
    firstHatchAt: number | null
  }
  tamers: { id: string; level: number; xp: number }[]
  digimon: DigimonView[]
  eggs: { id: string; line: string; grade: Grade; upgrade: number; favorite: boolean }[]
  /** Boss eggs waiting for room, oldest first (HUNT2, INV17). */
  bossEggs: { id: string; line: string; grade: Grade }[]
  incubator: {
    line: string
    grade: Grade
    upgrade: number
    startedAt: number
    readyAt: number
  } | null
  inventory: {
    potions: Record<PotionKind, number>
    protections: number
    chips: Record<string, number>
    energy: number
    /** Hunt tickets, with no cap nor expiry (HUNT8). */
    tickets: number
  }
  dna: Record<string, number>
  farm: {
    id: string
    map: string
    /** Digimon ids in field order: slot 1 is the front line. */
    team: string[]
    /** The same ids in the order their skills run. */
    skillOrder: string[]
    status: 'farming' | 'stopped'
    nextBattleAt: number
    battleIndex: number
    /** Online farm time toward the next boss roll per map, out of a 10-minute cycle (HUNT6). */
    bossClocks: Record<string, number>
    /** When the team left combat for the Hub or a defeat; null while it farms. */
    leftAt: number | null
    earnings: MapEarnings
  }
  /** Offline farm time spent today, out of the daily quota. */
  offline: { usedMs: number; quotaMs: number }
  /** Maps the account can farm. */
  maps: string[]
  /** Hunts the account level opens (HUNT9). */
  hunts: string[]
  hunt: HuntView | null
  /** When each beaten boss last fell, by map. */
  bosses: Record<string, number>
  /** Claimed milestone levels: the account's, and each Tamer's by id. */
  milestones: { account: number[]; tamers: Record<string, number[]> }
  presets: PresetView[]
  sinceLastVisit: SinceLastVisit
}

/** An action that produced a result besides the new state. */
export interface ActionResponse<T> {
  state: GameState
  result: T
}

export type UpgradeResponse = ActionResponse<{
  outcome: 'success' | 'failure' | 'protected' | 'destroyed'
}>

export type HatchResponse = ActionResponse<{ digimon: string }>

/** An evolution, with the team members it pushed out because their form repeated (INV13). */
export type EvolveResponse = ActionResponse<{ removed: string[] }>
