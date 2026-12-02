import { fill, texts, world } from '@dmi/content'
import type { BossResponse, GameState } from '@dmi/protocol'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { type Api, ApiError } from '../api'
import {
  addVisit,
  type BattleView,
  bossScene,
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
const BOSS_RESULT_MS = 2500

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
  const [boss, setBoss] = useState<{ response: BossResponse; map: string } | null>(null)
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

  // While a boss fight is staged the server state already holds its outcome, so nothing refreshes
  // until the staging ends.
  const staging = useRef(false)
  staging.current = boss !== null
  const refresh = useCallback(async () => {
    if (!staging.current) await act(() => api.me())
  }, [act, api])

  // A slow heartbeat keeps the incubator and the boss timers honest; the farm itself asks for the
  // new state when each staged battle ends.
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

  const farm = useMemo(() => farmScene(state, world), [state])
  const scene = boss ? bossScene(boss.response, boss.map, world) : farm

  const sceneKey = useRef<string | null>(null)
  sceneKey.current = scene?.key ?? null
  const farmTimer = useRef<number | null>(null)
  const bossTimer = useRef<number | null>(null)
  const onEnd = useCallback(
    (key: string) => {
      if (key.startsWith('boss-')) {
        if (bossTimer.current !== null) return
        bossTimer.current = window.setTimeout(() => {
          bossTimer.current = null
          staging.current = false
          setBoss(null)
          void refresh()
        }, BOSS_RESULT_MS)
        return
      }
      if (farmTimer.current !== null) return
      // Ask for the next battle until the farm moves past this one; a failed request or a
      // response from just before the battle's end would otherwise freeze the stage.
      const settle = (delay: number) => {
        farmTimer.current = window.setTimeout(() => {
          farmTimer.current = null
          if (sceneKey.current !== key) return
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
      if (bossTimer.current !== null) window.clearTimeout(bossTimer.current)
    },
    [],
  )

  const fightBoss = useCallback(
    async (map: string) => {
      const response = await run(() => api.fightBoss(map))
      if (!response) return
      // The rewards wait for the end of the staging, when onEnd refreshes the state.
      setOffset(response.state.now - Date.now())
      setBoss({ response, map })
      setScreen(null)
    },
    [run, api],
  )

  const markSeen = useCallback(() => {
    setSession((current) =>
      current.entries.some((entry) => !entry.seen)
        ? { ...current, entries: current.entries.map((entry) => ({ ...entry, seen: true })) }
        : current,
    )
  }, [])

  const now = serverNow()
  const next = nextAction(state, world, now)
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
              {boss ? `${texts.ui.battle.boss} · ${mapName}` : mapName}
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
            {boss && scene && serverNow() >= scene.startsAt + scene.log.endMs ? (
              <div className="stage-result">
                <p className={boss.response.result.victory ? 'lit' : 'error'}>
                  {boss.response.result.victory ? texts.ui.battle.victory : texts.ui.battle.defeat}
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
            onFightBoss={fightBoss}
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
