import { fill, type IconArt, sprites, texts, world } from '@dmi/content'
import { type BattleLog, HUNT_LINK_MS } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { type Api, ApiError } from '../api'
import {
  addVisit,
  type BattleScene,
  type BattleView,
  EMPTY_SESSION,
  farmScene,
  huntScene,
  isHunting,
  nextAction,
} from '../battle/scene'
import { ArtIcon, formatLevels, formatNumber, Portrait } from '../ui'
import { HuntStatus } from './hunts'
import {
  BossClock,
  ChatPanel,
  IncubatorPanel,
  NextCallout,
  type PlateOption,
  SessionEarnings,
  TamerPanel,
  TeamDock,
} from './panels'
import { type Open, type ScreenId, Screens } from './screens'

const POLL_MS = 30_000
// Half the window in which a Hunt battle still counts: a missing request ends the Hunt (HUNT10).
const HUNT_POLL_MS = HUNT_LINK_MS / 2
const AFTER_BATTLE_MS = 800
const RETRY_MS = 4000
// Shorter than the rest before the next battle, which already shows behind it.
const BOSS_RESULT_MS = 2500

const RESULT_CLASS = {
  victory: 'stamp',
  defeat: 'stamp stamp-defeat',
  impasse: 'stamp stamp-quiet',
} as const satisfies Record<BattleLog['outcome'], string>

/** Runs a request and hands back the new state, or the player-facing reason it was refused. */
export type Run = <T>(request: () => Promise<T>) => Promise<T | null>

const MENU: { id: ScreenId; icon: IconArt; label: string }[] = [
  { id: 'team', icon: 'team', label: texts.ui.nav.team },
  { id: 'eggs', icon: 'eggs', label: texts.ui.nav.eggs },
  { id: 'maps', icon: 'maps', label: texts.ui.nav.maps },
  { id: 'hunts', icon: 'hunts', label: texts.ui.nav.hunts },
  { id: 'collection', icon: 'collection', label: texts.ui.nav.collection },
  { id: 'items', icon: 'items', label: texts.ui.nav.items },
  { id: 'tamers', icon: 'tamers', label: texts.ui.nav.tamers },
]

/**
 * The game screen: a table with the battle on its field and the team in front of the player.
 * Whatever the player opens rises over the lower half while the battle keeps running above it;
 * every action returns the new state, which replaces the old one.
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
  const [open, setOpen] = useState<{ screen: ScreenId; focus?: string | undefined } | null>(null)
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

  const hunting = isHunting(state)
  // Hidden or not, the tab keeps asking while a Hunt runs, or the server ends it as a disconnection.
  useEffect(() => {
    if (!hunting) return
    const interval = window.setInterval(() => void refresh(), HUNT_POLL_MS)
    return () => window.clearInterval(interval)
  }, [hunting, refresh])

  // A Hunt that ends while the player watches opens its report.
  const huntWas = useRef(state.hunt?.status)
  useEffect(() => {
    const was = huntWas.current
    huntWas.current = state.hunt?.status
    if (was === 'hunting' && state.hunt?.status === 'ended') {
      setOpen({ screen: 'hunts', focus: 'report' })
    }
  }, [state.hunt?.status])

  const scene = useMemo(() => huntScene(state, world) ?? farmScene(state, world), [state])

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

  const onOpen: Open = useCallback((screen, focus) => setOpen({ screen, focus }), [])

  // The window points at the menu button it came from; a click outside it or Escape closes it.
  const floatRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLElement>(null)
  const openScreen = open?.screen
  useLayoutEffect(() => {
    const float = floatRef.current
    if (!float || !openScreen) return
    const place = () => {
      const button = menuRef.current?.querySelector('[aria-pressed="true"]')
      const top = float.getBoundingClientRect().top
      const at = button ? button.getBoundingClientRect() : null
      float.style.setProperty('--notch', at ? `${at.top + at.height / 2 - top}px` : '')
      float.dataset.notch = at ? 'on' : 'off'
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [openScreen])
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => {
      const target = event.target as Element
      if (floatRef.current?.contains(target) || menuRef.current?.contains(target)) return
      // The plate's options open their own doors; they close this window themselves.
      if (target.closest('.plate-options')) return
      setOpen(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const toggle = (screen: ScreenId) => setOpen(open?.screen === screen ? null : { screen })

  const logout = async () => {
    const done = await run(async () => {
      await api.logout()
      return true
    })
    if (done) onSignedOut()
  }

  const options: PlateOption[] = [
    ...(import.meta.env.DEV
      ? [{ label: texts.ui.admin.open, onClick: () => toggle('admin') }]
      : []),
    { label: texts.ui.nav.account, onClick: () => toggle('account') },
    { label: texts.ui.nav.credits, onClick: () => toggle('credits') },
    { label: texts.ui.nav.logout, icon: 'logout', onClick: () => void logout() },
  ]

  const now = serverNow()
  const next = nextAction(state)
  const badge: Partial<Record<ScreenId, boolean>> = {
    eggs: next.kind === 'convert' || next.kind === 'incubate',
    maps: next.kind === 'resume',
  }
  const huntName = state.hunt && hunting ? (texts.hunts[state.hunt.hunt] ?? '') : null
  const mapName = huntName ?? texts.maps[scene?.map ?? state.farm.map] ?? ''
  const mapDef = hunting
    ? undefined
    : world.maps.find(({ id }) => id === (scene?.map ?? state.farm.map))

  return (
    <div className={`game ${open ? 'game-open' : ''}`}>
      <img className="game-logo" src="/brand/logo.webp" alt={texts.gameTitle} />
      <TamerPanel state={state} options={options} />

      <aside className="game-left">
        <nav className="game-menu" aria-label={texts.ui.nav.menu} ref={menuRef}>
          {MENU.map(({ id, icon, label }) => (
            <button
              key={id}
              type="button"
              className="menu-button"
              aria-pressed={open?.screen === id}
              onClick={() => toggle(id)}
            >
              <ArtIcon name={icon} size={56} />
              <span>{label}</span>
              {badge[id] ? <span className="menu-badge" aria-hidden="true" /> : null}
              {id === 'hunts' ? (
                // The count repeats the Hunts screen's, so it stays out of the button's name.
                <span
                  className="menu-count numeric"
                  title={fill(texts.ui.nav.tickets, { count: state.inventory.tickets })}
                  aria-hidden="true"
                >
                  <ArtIcon name="ticket" size={18} />
                  {formatNumber(state.inventory.tickets)}
                </span>
              ) : null}
            </button>
          ))}
        </nav>
        <IncubatorPanel state={state} now={now} onOpen={onOpen} />
      </aside>

      <main className="game-center">
        <section className="stage" aria-label={mapName}>
          <div className="stage-head">
            <h2 className="stage-map">
              {scene?.mode === 'boss' && !hunting
                ? `${texts.ui.battle.boss} · ${mapName}`
                : mapName}
            </h2>
            {mapDef ? <span className="chip numeric">{formatLevels(mapDef.levels)}</span> : null}
            {state.hunt && hunting ? (
              <HuntStatus state={state} hunt={state.hunt} api={api} act={act} />
            ) : (
              <>
                <span className="chip">
                  {state.farm.status === 'farming'
                    ? texts.ui.battle.farming
                    : texts.ui.battle.stopped}
                </span>
                <SessionEarnings session={session} onOpen={onOpen} />
              </>
            )}
            {mapDef?.boss?.length ? (
              <BossClock
                clockMs={state.farm.bossClocks[mapDef.id] ?? 0}
                onOpen={() => onOpen('boss')}
              />
            ) : null}
            <NextCallout action={next} onOpen={onOpen} />
          </div>
          <div className="stage-view">
            <Battle scene={scene} serverNow={serverNow} onEnd={onEnd} />
            {!scene && state.farm.status === 'stopped' && !hunting ? (
              <StageIdle
                state={state}
                defeated={
                  session.entries[0]?.defeated === true ||
                  (session.entries[0]?.bossDefeats ?? 0) > 0
                }
                onResume={() => void act(() => api.farm(state.farm.map))}
                onOpen={onOpen}
              />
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

        <TeamDock state={state} onOpen={onOpen} />

        {error ? (
          <p className="game-error" role="alert">
            {error}
          </p>
        ) : null}
      </main>

      {open ? (
        <div className="float" ref={floatRef}>
          <Screens
            key={`${open.screen}-${open.focus ?? ''}`}
            screen={open.screen}
            focus={open.focus}
            session={session}
            onSeen={markSeen}
            state={state}
            api={api}
            act={act}
            run={run}
            now={now}
            onOpen={onOpen}
            onClose={() => setOpen(null)}
            onLogout={() => void logout()}
            onSignedOut={onSignedOut}
          />
        </div>
      ) : null}

      <aside className="game-chat">
        <ChatPanel />
      </aside>
    </div>
  )
}

// The stopped farm on its own map: the team standing healed in the Hub, stamped after a defeat,
// one click from farming the same map again.
function StageIdle(props: {
  state: GameState
  defeated: boolean
  onResume: () => void
  onOpen: Open
}) {
  const { state, defeated } = props
  const ground = sprites.backgrounds[state.farm.map]
  const team = state.farm.team.flatMap((id) => state.digimon.filter((each) => each.id === id))
  return (
    <div
      className={`stage-idle ${defeated ? 'stage-idle-defeat' : ''}`}
      style={ground ? ({ '--battle-ground': `url("${ground}")` } as CSSProperties) : undefined}
    >
      {defeated ? <p className="stamp stamp-defeat">{texts.ui.battle.defeat}</p> : null}
      <ul className="stage-team" aria-hidden="true">
        {team.map((digimon) => (
          <li key={digimon.id}>
            <Portrait species={digimon.species} height={72} animate />
          </li>
        ))}
      </ul>
      <p className="stage-hint">
        {defeated ? texts.ui.battle.defeatHint : texts.ui.battle.stoppedHint}
      </p>
      <div className="stage-idle-actions">
        <button className="button button-primary" type="button" onClick={props.onResume}>
          {texts.ui.battle.resume}
        </button>
        <button className="button" type="button" onClick={() => props.onOpen('maps')}>
          {texts.ui.battle.otherMap}
        </button>
      </div>
    </div>
  )
}
