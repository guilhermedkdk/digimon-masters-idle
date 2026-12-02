import { fill, texts, world } from '@dmi/content'
import type { BattleLog } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { type Api, ApiError } from '../api'
import {
  addVisit,
  type BattleScene,
  type BattleView,
  EMPTY_SESSION,
  farmScene,
  nextAction,
} from '../battle/scene'
import { Icon, type IconName } from '../ui'
import {
  FarmLog,
  IncubatorPanel,
  NextActionPanel,
  PhoneStrip,
  PotionsPanel,
  ResourcesPanel,
  TamerPanel,
  TeamPanel,
} from './panels'
import { type ScreenId, Screens } from './screens'

const POLL_MS = 30_000
const AFTER_BATTLE_MS = 800
const RETRY_MS = 4000
// Shorter than the rest before the next battle, which already shows behind it.
const BOSS_RESULT_MS = 2500

const RESULT_CLASS = {
  victory: 'lit',
  defeat: 'error',
  impasse: 'muted',
} as const satisfies Record<BattleLog['outcome'], string>

/** Runs a request and hands back the new state, or the player-facing reason it was refused. */
export type Run = <T>(request: () => Promise<T>) => Promise<T | null>

const NAV: { id: ScreenId; icon: IconName }[] = [
  { id: 'team', icon: 'team' },
  { id: 'collection', icon: 'collection' },
  { id: 'eggs', icon: 'egg' },
  { id: 'tamers', icon: 'tamer' },
  { id: 'maps', icon: 'maps' },
  { id: 'credits', icon: 'credits' },
]

/**
 * The game screen. The farm battle stays on screen whatever the player opens; every action
 * returns the new state, which replaces the old one.
 */
export function Game(props: {
  api: Api
  initial: GameState
  Battle: BattleView
  onSignedOut: () => void
}) {
  const { api, Battle, onSignedOut } = props
  const [state, setState] = useState(props.initial)
  const [offset, setOffset] = useState(props.initial.now - Date.now())
  const [session, setSession] = useState(() =>
    addVisit(EMPTY_SESSION, props.initial, { away: true }),
  )
  const [screen, setScreen] = useState<ScreenId | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [, setTick] = useState(0)

  const serverNow = useCallback(() => Date.now() + offset, [offset])

  const apply = useCallback((next: GameState) => {
    setState(next)
    setOffset(next.now - Date.now())
    setSession((current) => addVisit(current, next, { away: false }))
  }, [])

  const run: Run = useCallback(
    async (request) => {
      try {
        const result = await request()
        setError(null)
        return result
      } catch (caught) {
        const code = caught instanceof ApiError ? caught.code : 'unknown'
        if (code === 'signed-out') onSignedOut()
        setError(texts.errors[code] ?? texts.errors.unknown ?? '')
        return null
      }
    },
    [onSignedOut],
  )

  const act = useCallback(
    async (request: () => Promise<GameState>) => {
      const next = await run(request)
      if (next) apply(next)
    },
    [run, apply],
  )

  const refresh = useCallback(() => act(() => api.me()), [act, api])

  // A slow heartbeat keeps the incubator honest; the farm itself asks for the new state when each
  // staged battle ends.
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, POLL_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const clock = window.setInterval(() => setTick((tick) => tick + 1), 1000)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(interval)
      window.clearInterval(clock)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  const scene = useMemo(() => farmScene(state, world), [state])

  const sceneRef = useRef<BattleScene | null>(null)
  sceneRef.current = scene
  const [bossResult, setBossResult] = useState<{
    outcome: BattleLog['outcome']
    until: number
  } | null>(null)
  const farmTimer = useRef<number | null>(null)
  const onEnd = useCallback(
    (key: string) => {
      // The next state stages the next battle at once, so the boss outcome is kept apart.
      const ended = sceneRef.current
      if (ended?.key === key && ended.mode === 'boss') {
        const until = ended.startsAt + ended.log.endMs + BOSS_RESULT_MS
        setBossResult({ outcome: ended.log.outcome, until })
      }
      if (farmTimer.current !== null) return
      // Ask for the next battle until the farm moves past this one; a failed request or a
      // response from just before the battle's end would otherwise freeze the stage.
      const settle = (delay: number) => {
        farmTimer.current = window.setTimeout(() => {
          farmTimer.current = null
          if (sceneRef.current?.key !== key) return
          void refresh()
          settle(RETRY_MS)
        }, delay)
      }
      settle(AFTER_BATTLE_MS)
    },
    [refresh],
  )
  useEffect(
    () => () => {
      if (farmTimer.current !== null) window.clearTimeout(farmTimer.current)
    },
    [],
  )

  const markSeen = useCallback(() => {
    setSession((current) =>
      current.entries.some((entry) => !entry.seen)
        ? { ...current, entries: current.entries.map((entry) => ({ ...entry, seen: true })) }
        : current,
    )
  }, [])

  const now = serverNow()
  const next = nextAction(state, now)
  const mapName = texts.maps[scene?.map ?? state.farm.map] ?? ''
  const mapDef = world.maps.find(({ id }) => id === (scene?.map ?? state.farm.map))

  return (
    <div className="game">
      <header className="game-header">
        <img className="game-logo" src="/brand/logo.webp" alt={texts.gameTitle} />
        <nav className="game-nav" aria-label={texts.gameTitle}>
          {NAV.map(({ id, icon }) => (
            <button
              key={id}
              type="button"
              className="nav-tile"
              aria-pressed={screen === id}
              onClick={() => setScreen(screen === id ? null : id)}
            >
              <Icon name={icon} size={22} />
              <span>{texts.ui.nav[id]}</span>
            </button>
          ))}
          <button
            type="button"
            className="nav-tile"
            onClick={async () => {
              const done = await run(async () => {
                await api.logout()
                return true
              })
              if (done) onSignedOut()
            }}
          >
            <Icon name="logout" size={22} />
            <span>{texts.ui.nav.logout}</span>
          </button>
        </nav>
      </header>

      <aside className="game-left">
        <TamerPanel state={state} />
        <ResourcesPanel state={state} />
        <TeamPanel state={state} />
      </aside>

      <main className="game-center">
        <section className={`stage ${screen ? 'stage-compact' : ''}`} aria-label={mapName}>
          <div className="stage-tab">
            <span className="stage-map">
              {scene?.mode === 'boss' ? `${texts.ui.battle.boss} · ${mapName}` : mapName}
            </span>
            {mapDef ? (
              <span className="chip numeric">{fill(texts.ui.battle.levels, mapDef.levels)}</span>
            ) : null}
            <span className="chip">
              {state.farm.status === 'farming' ? texts.ui.battle.farming : texts.ui.battle.stopped}
            </span>
          </div>
          <div className="stage-view">
            <Battle scene={scene} serverNow={serverNow} onEnd={onEnd} compact={screen !== null} />
            {!scene && state.farm.status === 'stopped' ? (
              <div className="stage-idle">
                <p>{texts.ui.battle.stoppedHint}</p>
                <button className="button" type="button" onClick={() => setScreen('maps')}>
                  {texts.ui.battle.resume}
                </button>
              </div>
            ) : null}
            {bossResult && now < bossResult.until ? (
              <div className="stage-result">
                <p className={RESULT_CLASS[bossResult.outcome]}>
                  {texts.ui.battle[bossResult.outcome]}
                </p>
              </div>
            ) : null}
          </div>
        </section>
        <PhoneStrip state={state} />

        {error ? (
          <p className="game-error error" role="alert">
            {error}
          </p>
        ) : null}

        {screen ? (
          <Screens
            key={screen}
            screen={screen}
            state={state}
            api={api}
            act={act}
            run={run}
            now={now}
            onClose={() => setScreen(null)}
          />
        ) : (
          <FarmLog session={session} onSeen={markSeen} />
        )}
      </main>

      <aside className="game-right">
        <NextActionPanel action={next} onGo={(target) => setScreen(target)} act={act} api={api} />
        <IncubatorPanel state={state} now={now} act={act} api={api} />
        <PotionsPanel state={state} act={act} api={api} />
      </aside>
    </div>
  )
}
