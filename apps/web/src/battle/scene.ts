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
import type { GameState } from '@dmi/protocol'
import type { ReactNode } from 'react'

export interface SceneFighter {
  species: string
  size: number
  /** Told for the enemies, whose level the stage announces. */
  level?: number
}

/**
 * How the client stages a boss fight around its log. The server's clock decides the battle; the
 * stage may only show it a little late, to fit the VS cut before it.
 */
export interface BossStaging {
  /** Server time the VS cut begins; null when the battle is joined without one. */
  introAt: number | null
  /** Whether the outcome plays in full after the battle, or only stamps the field. */
  outro: boolean
}

/** A battle ready to stage: its log, when it started on the server clock and who fights. */
export interface BattleScene {
  /** Changes whenever a different battle should be staged. */
  key: string
  /** The battle's place in its farm or Hunt: also its stop on the map's path. */
  index: number
  /** What the battle belongs to: the farm of a map or a Hunt. */
  kind: 'farm' | 'hunt'
  mode: 'farm' | 'boss'
  map: string
  log: BattleLog
  startsAt: number
  allies: SceneFighter[]
  enemies: SceneFighter[]
  /** Set on a boss fight once it is staged (`stageScene`). */
  staging?: BossStaging
  /** How late the stage shows the battle, when it does: `startsAt` already counts it. */
  lagMs?: number
  /** The stop the team walks in from, when not the one before: the stage skipped battles. */
  from?: number
}

/** What a farm boss paid, counted as it is beaten. */
export interface BossSpoils {
  bits: number
  dna: Record<string, number>
  tickets: number
  eggs: { line: string }[]
}

/** What a boss fight's show names besides the scene: who fights, and what the win paid. */
export interface BossBill {
  title: string
  team: { name: string; tamer: string; tamerName: string }
  spoils: BossSpoils | null
}

/** Who stands behind the team on the field: the player's active Tamer, under the player's name. */
export interface StageTamer {
  id: string
  name: string
}

/** The stage effects the player may switch off: they only dress the battle. */
export interface StageEffects {
  /** A blow shakes the stage and raises dust. */
  impact: boolean
  /** What drifts in the map's air, and the cloud shadows on its ground. */
  ambient: boolean
}

/** The component that draws a scene: PixiJS in the browser, a stand-in in tests. */
export type BattleView = (props: {
  scene: BattleScene | null
  serverNow: () => number
  onEnd: (key: string) => void
  /** What a staged boss fight shows around the battle. */
  bill?: BossBill
  /** The Tamer behind the team, in every battle. */
  tamer?: StageTamer
  /** All on when not told. */
  effects?: StageEffects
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
    // The count goes on across maps, so the map tells a battle on the new one from the old. A
    // battle the player started again (another team, order or Tamer) keeps its count, so its
    // start tells it from the one it replaced.
    key: `farm-${state.farm.id}-${state.farm.map}-${battle.index}@${battle.startsAt}`,
    index: battle.index,
    kind: 'farm',
    mode: battle.mode,
    map: state.farm.map,
    log: battle.log,
    startsAt: battle.startsAt,
    allies,
    enemies: battle.enemies.map(({ species, size, level }) => ({ species, size, level })),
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
    kind: 'hunt',
    mode: 'boss',
    map: HUNT_GROUND,
    log: battle.log,
    startsAt: battle.startsAt,
    allies,
    enemies: battle.enemies.map(({ species, size, level }) => ({ species, size, level })),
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

/**
 * Whether the stopped stage stamps a defeat: the latest response with any news decides, so a
 * quiet heartbeat keeps the stamp and the next victory clears it.
 */
export function defeatAfter(stamped: boolean, state: GameState): boolean {
  const earned = state.sinceLastVisit
  const quiet =
    earned.victories === 0 &&
    earned.bossDefeats === 0 &&
    !earned.defeated &&
    earned.bits === 0 &&
    !earned.hatched.length
  return quiet ? stamped : earned.defeated || earned.bossDefeats > 0
}
