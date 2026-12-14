import {
  type BattleLog,
  BITS_PER_EGG,
  DNA_PER_EGG,
  EGG_LIMIT,
  type Farm,
  type FarmMember,
  type FighterRef,
  nextFarmBattle,
  nextHuntBattle,
  type World,
} from '@dmi/game'
import type { GameState, SinceLastVisit } from '@dmi/protocol'
import type { ReactNode } from 'react'

export interface SceneFighter {
  species: string
  size: number
}

/** A battle ready to stage: its log, when it started on the server clock and who fights. */
export interface BattleScene {
  /** Changes whenever a different battle should be staged. */
  key: string
  /** The battle's place in its farm or Hunt: also its stop on the map's path. */
  index: number
  mode: 'farm' | 'boss'
  map: string
  log: BattleLog
  startsAt: number
  allies: SceneFighter[]
  enemies: SceneFighter[]
}

/** The component that draws a scene: PixiJS in the browser, a stand-in in tests. */
export type BattleView = (props: {
  scene: BattleScene | null
  serverNow: () => number
  onEnd: (key: string) => void
}) => ReactNode

export const refKey = (ref: Pick<FighterRef, 'side'> & { slot: number }) =>
  `${ref.side}-${ref.slot}`

const SLOTS = [1, 2, 3] as const

function toFarmTeam(members: FarmMember[]): Farm['team'] | null {
  const [first, second, third] = members
  if (!first) return null
  if (!second) return [first]
  if (!third) return [first, second]
  return [first, second, third]
}

/**
 * The farm team as the server fields it: slots count only the members found, and the skill order
 * is told in those slots.
 */
export function fieldTeam(state: GameState) {
  const present = state.farm.team.flatMap((id) => state.digimon.filter((each) => each.id === id))
  const members = present.map((digimon) => ({
    digimon: {
      species: digimon.species,
      level: digimon.level,
      xp: digimon.xp,
      reserve: digimon.reserve,
      size: digimon.size,
      origin: digimon.origin,
    },
    hp: digimon.hp,
  }))
  const skillOrder = state.farm.skillOrder.flatMap((id) => {
    const slot = SLOTS[present.findIndex((each) => each.id === id)]
    return slot ? [slot] : []
  })
  // Only living members fight, in slot order, as the log numbers them.
  const allies = members
    .filter(({ hp }) => hp > 0)
    .map(({ digimon }) => ({ species: digimon.species, size: digimon.size }))
  return { team: toFarmTeam(members), skillOrder, allies }
}

/** The farm battle running now, rebuilt from the state exactly as the server will settle it. */
export function farmScene(state: GameState, world: World): BattleScene | null {
  const { team, skillOrder, allies } = fieldTeam(state)
  const tamer = state.tamers.find(({ id }) => id === state.account.activeTamer)
  if (!team || !tamer) return null
  const battle = nextFarmBattle({
    farm: {
      map: state.farm.map,
      team,
      skillOrder,
      tamer,
      account: { level: state.account.level, xp: state.account.xp },
      potions: state.inventory.potions,
      autoPotion: state.account.autoPotion,
      potionThreshold: state.account.potionThreshold / 100,
      // The next request hatches a ready egg and dates the first hatch at its readyAt.
      firstHatchAt: state.account.firstHatchAt ?? state.incubator?.readyAt ?? null,
      lastSettledAt: state.now,
      // The player watching is online; only the battle itself matters here.
      lastSeenAt: state.now,
      onlineUntil: Number.POSITIVE_INFINITY,
      offline: { day: 0, usedMs: 0 },
      nextBattleAt: state.farm.nextBattleAt,
      battleIndex: state.farm.battleIndex,
      bossClocks: state.farm.bossClocks,
      leftAt: state.farm.leftAt,
      status: state.farm.status,
    },
    world,
    seed: state.farm.id,
  })
  if (!battle) return null
  return {
    key: `farm-${state.farm.id}-${battle.index}`,
    index: battle.index,
    mode: battle.mode,
    map: state.farm.map,
    log: battle.log,
    startsAt: battle.startsAt,
    allies,
    enemies: battle.enemies.map(({ species, size }) => ({ species, size })),
  }
}

/** Whether the team is locked in a Hunt sequence (HUNT10). */
export const isHunting = (state: GameState) => state.hunt?.status === 'hunting'

// The old resource map's ground, kept as the backdrop of every Hunt.
const HUNT_GROUND = 'cave'

/**
 * The Hunt battle running now, staged like a boss fight with both energy bars, from the Hunt's seed
 * and index as the server settles it.
 */
export function huntScene(state: GameState, world: World): BattleScene | null {
  const hunt = state.hunt
  if (hunt?.status !== 'hunting') return null
  const { team, skillOrder, allies } = fieldTeam(state)
  if (!team) return null
  const battle = nextHuntBattle({
    hunt: {
      hunt: hunt.hunt,
      team,
      skillOrder,
      tamer: state.account.activeTamer,
      potions: state.inventory.potions,
      autoPotion: state.account.autoPotion,
      potionThreshold: state.account.potionThreshold / 100,
      tickets: state.inventory.tickets,
      target: hunt.target,
      victories: hunt.victories,
      nextBattleAt: hunt.nextBattleAt,
      battleIndex: hunt.battleIndex,
      // The player watching is connected; only the battle itself matters here.
      lastSeenAt: Number.POSITIVE_INFINITY,
    },
    world,
    seed: hunt.id,
  })
  if (!battle) return null
  return {
    key: `hunt-${hunt.id}-${battle.index}`,
    index: battle.index,
    mode: 'boss',
    map: HUNT_GROUND,
    log: battle.log,
    startsAt: battle.startsAt,
    allies,
    enemies: battle.enemies.map(({ species, size }) => ({ species, size })),
  }
}

/** The one thing worth doing now, in priority order, and where it is done. */
export type NextAction =
  | { kind: 'resume' }
  | { kind: 'convert'; line: string }
  | { kind: 'incubate' }
  | { kind: 'nothing' }

export function nextAction(state: GameState): NextAction {
  // A Hunt stops the farm on purpose; the team comes back to the Hub when it ends.
  if (state.farm.status === 'stopped' && !isHunting(state)) return { kind: 'resume' }
  const line = Object.entries(state.dna).find(([, amount]) => amount >= DNA_PER_EGG)?.[0]
  if (line && state.account.bits >= BITS_PER_EGG && state.eggs.length < EGG_LIMIT) {
    return { kind: 'convert', line }
  }
  if (!state.incubator && state.eggs.length > 0) return { kind: 'incubate' }
  return { kind: 'nothing' }
}

/** One line of the farm log: what a request found the farm had earned. */
export interface LogEntry extends SinceLastVisit {
  id: number
  at: number
  away: boolean
  seen: boolean
}

/** What the farm earned since the page opened, and the entries that earned it. */
export interface Session {
  total: Pick<
    SinceLastVisit,
    'victories' | 'bossVictories' | 'bossDefeats' | 'bits' | 'dna' | 'chips' | 'protections'
  >
  entries: LogEntry[]
}

const MAX_ENTRIES = 30

function merge(a: Record<string, number>, b: Record<string, number>) {
  const merged = { ...a }
  for (const [key, value] of Object.entries(b)) merged[key] = (merged[key] ?? 0) + value
  return merged
}

/** Adds one response's earnings to the session; `away` marks those found on opening the game. */
export function addVisit(session: Session, state: GameState, { away }: { away: boolean }): Session {
  const earned = state.sinceLastVisit
  const quiet =
    earned.victories === 0 &&
    earned.bossDefeats === 0 &&
    !earned.defeated &&
    earned.bits === 0 &&
    !earned.hatched.length
  if (quiet) return session
  const entry: LogEntry = {
    ...earned,
    id: (session.entries[0]?.id ?? 0) + 1,
    at: state.now,
    away,
    seen: false,
  }
  return {
    total: {
      victories: session.total.victories + earned.victories,
      bossVictories: session.total.bossVictories + earned.bossVictories,
      bossDefeats: session.total.bossDefeats + earned.bossDefeats,
      bits: session.total.bits + earned.bits,
      dna: merge(session.total.dna, earned.dna),
      chips: merge(session.total.chips, earned.chips),
      protections: session.total.protections + earned.protections,
    },
    entries: [entry, ...session.entries].slice(0, MAX_ENTRIES),
  }
}

export const EMPTY_SESSION: Session = {
  total: {
    victories: 0,
    bossVictories: 0,
    bossDefeats: 0,
    bits: 0,
    dna: {},
    chips: {},
    protections: 0,
  },
  entries: [],
}
