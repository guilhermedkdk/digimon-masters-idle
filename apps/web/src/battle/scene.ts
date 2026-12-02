import {
  type BattleLog,
  BOSS_COOLDOWN_MS,
  DATA_PER_EXCHANGE,
  EGG_LIMIT,
  type Farm,
  type FarmMember,
  type FighterRef,
  nextFarmBattle,
  type World,
} from '@dmi/game'
import type { BossResponse, GameState, SinceLastVisit } from '@dmi/protocol'
import type { ReactNode } from 'react'

export interface SceneFighter {
  species: string
  size: number
}

/** A battle ready to stage: its log, when it started on the server clock and who fights. */
export interface BattleScene {
  /** Changes whenever a different battle should be staged. */
  key: string
  mode: 'farm' | 'boss'
  map: string
  log: BattleLog
  startsAt: number
  allies: SceneFighter[]
  enemies: SceneFighter[]
  /** Skill execution time per fighter, as `ally-1`. */
  skillMs: Record<string, number>
}

/** The component that draws a scene: PixiJS in the browser, a stand-in in tests. */
export type BattleView = (props: {
  scene: BattleScene | null
  serverNow: () => number
  onEnd: (key: string) => void
  compact: boolean
}) => ReactNode

export const refKey = (ref: Pick<FighterRef, 'side'> & { slot: number }) =>
  `${ref.side}-${ref.slot}`

function toFarmTeam(members: FarmMember[]): Farm['team'] | null {
  const [first, second, third] = members
  if (!first) return null
  if (!second) return [first]
  if (!third) return [first, second]
  return [first, second, third]
}

function skillTimes(world: World, allies: SceneFighter[], enemies: SceneFighter[]) {
  const times: Record<string, number> = {}
  const record = (side: 'ally' | 'enemy', list: SceneFighter[]) =>
    list.forEach(({ species }, index) => {
      times[`${side}-${index + 1}`] = world.species[species]?.skill.executionMs ?? 0
    })
  record('ally', allies)
  record('enemy', enemies)
  return times
}

/** The farm battle running now, rebuilt from the state exactly as the server will settle it. */
export function farmScene(state: GameState, world: World): BattleScene | null {
  const members = state.farm.team.flatMap((id) => {
    const digimon = state.digimon.find((each) => each.id === id)
    return digimon
      ? [
          {
            digimon: {
              species: digimon.species,
              level: digimon.level,
              xp: digimon.xp,
              size: digimon.size,
              origin: digimon.origin,
            },
            hp: digimon.hp,
          },
        ]
      : []
  })
  const team = toFarmTeam(members)
  const tamer = state.tamers.find(({ id }) => id === state.account.activeTamer)
  if (!team || !tamer) return null
  const battle = nextFarmBattle({
    farm: {
      map: state.farm.map,
      team,
      tamer,
      potions: state.inventory.potions,
      potionThreshold: state.account.potionThreshold / 100,
      lastSettledAt: state.now,
      nextBattleAt: state.farm.nextBattleAt,
      battleIndex: state.farm.battleIndex,
      status: state.farm.status,
    },
    world,
    seed: state.farm.id,
  })
  if (!battle) return null
  // Only living members fight, in slot order, as the log numbers them.
  const allies = members
    .filter(({ hp }) => hp > 0)
    .map(({ digimon }) => ({ species: digimon.species, size: digimon.size }))
  const enemies = [{ species: battle.enemy.species, size: 100 }]
  return {
    key: `farm-${state.farm.id}-${battle.index}`,
    mode: 'farm',
    map: state.farm.map,
    log: battle.log,
    startsAt: battle.startsAt,
    allies,
    enemies,
    skillMs: skillTimes(world, allies, enemies),
  }
}

/** The boss battle the server just fought, staged from the moment it answered. */
export function bossScene(response: BossResponse, map: string, world: World): BattleScene | null {
  const boss = world.maps.find(({ id }) => id === map)?.boss
  if (!boss) return null
  const allies = response.state.farm.team.flatMap((id) => {
    const digimon = response.state.digimon.find((each) => each.id === id)
    return digimon ? [{ species: digimon.species, size: digimon.size }] : []
  })
  const enemies = [{ species: boss.species, size: 100 }]
  return {
    key: `boss-${map}-${response.state.now}`,
    mode: 'boss',
    map,
    log: response.result.log,
    startsAt: response.state.now,
    allies,
    enemies,
    skillMs: skillTimes(world, allies, enemies),
  }
}

/** The one thing worth doing now, in priority order, and where it is done. */
export type NextAction =
  | { kind: 'collect' }
  | { kind: 'resume' }
  | { kind: 'boss'; map: string }
  | { kind: 'exchange'; line: string }
  | { kind: 'incubate' }
  | { kind: 'nothing' }

export function nextAction(state: GameState, world: World, now: number): NextAction {
  if (state.incubator && now >= state.incubator.readyAt) return { kind: 'collect' }
  if (state.farm.status === 'stopped') return { kind: 'resume' }
  // Only a hint: a team below the boss's level would lose a 3v1 against a Champion.
  const teamLevel = Math.max(
    0,
    ...state.farm.team.map((id) => state.digimon.find((each) => each.id === id)?.level ?? 0),
  )
  const boss = world.maps.find(
    (map) =>
      map.boss &&
      teamLevel >= map.boss.level &&
      state.maps.includes(map.id) &&
      now >= (state.bosses[map.id] ?? Number.NEGATIVE_INFINITY) + BOSS_COOLDOWN_MS,
  )
  if (boss) return { kind: 'boss', map: boss.id }
  const line = Object.entries(state.data).find(([, amount]) => amount >= DATA_PER_EXCHANGE)?.[0]
  if (line && state.eggs.length < EGG_LIMIT) return { kind: 'exchange', line }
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
  total: Pick<SinceLastVisit, 'victories' | 'bits' | 'data' | 'chips' | 'protections'>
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
  if (earned.victories === 0 && !earned.defeated && earned.bits === 0) return session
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
      bits: session.total.bits + earned.bits,
      data: merge(session.total.data, earned.data),
      chips: merge(session.total.chips, earned.chips),
      protections: session.total.protections + earned.protections,
    },
    entries: [entry, ...session.entries].slice(0, MAX_ENTRIES),
  }
}

export const EMPTY_SESSION: Session = {
  total: { victories: 0, bits: 0, data: {}, chips: {}, protections: 0 },
  entries: [],
}
