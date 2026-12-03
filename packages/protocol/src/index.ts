import type { Grade } from '@dmi/game'
import { z } from 'zod'

const id = z.string().min(1)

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

/** Percent of max HP under which a member drinks a potion between battles. */
export const potionThresholdRequest = z.object({ threshold: z.number().int().min(0).max(100) })

export const buyPotionsRequest = z.object({ quantity: z.number().int().min(1).max(1000) })

export const exchangeRequest = z.object({ line: id, reward: z.enum(['egg', 'upgradeItem']) })

export const upgradeRequest = z.object({ protect: z.boolean() })

export const incubateRequest = z.object({ egg: z.uuid() })

export const evolveRequest = z.object({ to: id })

export const fuseRequest = z.object({ first: z.uuid(), second: z.uuid() })

/** What the farm earned since the previous request of the account. */
export interface SinceLastVisit {
  victories: number
  bossVictories: number
  defeated: boolean
  bits: number
  data: Record<string, number>
  chips: Record<string, number>
  protections: number
  potionsUsed: number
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
}

/** Everything the client shows, after the settlement of the request. */
export interface GameState {
  now: number
  account: { nickname: string; bits: number; activeTamer: string; potionThreshold: number }
  tamers: { id: string; level: number; xp: number }[]
  digimon: DigimonView[]
  eggs: { id: string; line: string; grade: Grade; upgrade: number }[]
  incubator: {
    line: string
    grade: Grade
    upgrade: number
    startedAt: number
    readyAt: number
  } | null
  inventory: {
    potions: number
    protections: number
    chips: Record<string, number>
    upgradeItems: Record<string, number>
  }
  data: Record<string, number>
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
    /** When the map's boss takes the next battle; null before the first draw or without a boss. */
    nextBossAt: number | null
  }
  /** Maps the account can farm. */
  maps: string[]
  /** When each beaten boss last fell, by map. */
  bosses: Record<string, number>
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
