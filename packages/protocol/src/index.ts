import type { BattleLog, Grade, PotionKind } from '@dmi/game'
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

/** The farm team, one to three Digimon in slot order. */
export const teamRequest = z.object({ digimon: z.array(z.uuid()).min(1).max(3) })

export const tamerRequest = z.object({ tamer: id })

export const farmRequest = z.object({ map: id })

/** Percent of max HP under which a member drinks a potion between battles. */
export const potionThresholdRequest = z.object({ threshold: z.number().int().min(0).max(100) })

const potionKind = z.enum(['small', 'medium', 'large', 'superior', 'ultimate'])
export const buyPotionsRequest = z.object({
  potion: potionKind,
  quantity: z.number().int().min(1).max(1000),
})
export const potionSelectionRequest = z.object({ potion: potionKind })

export const exchangeRequest = z.discriminatedUnion('reward', [
  z.object({ line: id, reward: z.literal('egg') }),
  z.object({ line: id, reward: z.literal('energy'), quantity: z.number().int().min(1) }),
])

export const upgradeRequest = z.object({ protect: z.boolean() })

export const incubateRequest = z.object({ egg: z.uuid() })

export const evolveRequest = z.object({ to: id })

export const fuseRequest = z.object({ first: z.uuid(), second: z.uuid() })

export const bossRequest = z.object({ map: id })

/** What the farm earned since the previous request of the account. */
export interface SinceLastVisit {
  victories: number
  defeated: boolean
  bits: number
  dna: Record<string, number>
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
  account: {
    nickname: string
    bits: number
    activeTamer: string
    potionThreshold: number
    potion: PotionKind
  }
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
    potions: Record<PotionKind, number>
    protections: number
    chips: Record<string, number>
    energy: number
  }
  dna: Record<string, number>
  farm: {
    id: string
    map: string
    team: string[]
    status: 'farming' | 'stopped'
    nextBattleAt: number
    battleIndex: number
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

export type BossResponse = ActionResponse<{ victory: boolean; log: BattleLog }>
