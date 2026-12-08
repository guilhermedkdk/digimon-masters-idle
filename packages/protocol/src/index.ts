import type { Grade, PotionKind } from '@dmi/game'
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

export const farmRequest = z.object({ map: id })

/** The automatic potion: which one the team drinks, under which percent of HP, and whether at all. */
export const potionsRequest = z
  .object({
    potion: potionKind.optional(),
    threshold: z.number().int().min(0).max(100).optional(),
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

/** What the farm earned since the previous request of the account. */
export interface SinceLastVisit {
  victories: number
  bossVictories: number
  /** Boss fights lost; the team stayed on the map (B7). */
  bossDefeats: number
  /** Whether the team fell to common enemies and went back to the Hub. */
  defeated: boolean
  bits: number
  dna: Record<string, number>
  chips: Record<string, number>
  protections: number
  potionsUsed: number
  /** Farm time spent offline, which paid half. */
  offlineMs: number
  /** Eggs a farm boss dropped into the bag (HUNT2). */
  eggs: { line: string; grade: Grade }[]
  /** Species of the eggs that hatched meanwhile. */
  hatched: string[]
}

/** A Digimon of the account, with its HP in the farm. */
export interface DigimonView {
  id: string
  species: string
  level: number
  xp: number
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
  potion: PotionKind
  potionThreshold: number
  autoPotion: boolean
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
    potion: PotionKind
    potionThreshold: number
    autoPotion: boolean
    /** When the account's first egg hatched; the farm meets more enemies from then on (PVE14). */
    firstHatchAt: number | null
  }
  tamers: { id: string; level: number; xp: number }[]
  digimon: DigimonView[]
  eggs: { id: string; line: string; grade: Grade; upgrade: number; favorite: boolean }[]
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
  }
  /** Offline farm time spent today, out of the daily quota. */
  offline: { usedMs: number; quotaMs: number }
  /** Maps the account can farm. */
  maps: string[]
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
