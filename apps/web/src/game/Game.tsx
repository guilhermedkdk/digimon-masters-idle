import { fill, type HubPointId, type IconArt, texts, world } from '@dmi/content'
import { type BattleLog, HUNT_LINK_MS } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { type Api, ApiError } from '../api'
import {
  type BattleScene,
  type BattleView,
  defeatAfter,
  farmScene,
  huntScene,
  isHunting,
  nextAction,
} from '../battle/scene'
import type { HubView } from '../hub/view'
import { ArtIcon, formatNumber } from '../ui'
import { HuntStatus } from './hunts'
import {
  ChatPanel,
  IncubatorPanel,
  NextCallout,
  type PlateOption,
  TamerPanel,
  TeamDock,
} from './panels'
import { type Open, type ScreenId, Screens } from './screens'
import { BossComing, MapEarningsPeek } from './stage-head'

const POLL_MS = 30_000
// Half the window in which a Hunt battle still counts: a missing request ends the Hunt (HUNT10).
const HUNT_POLL_MS = HUNT_LINK_MS / 2
const AFTER_BATTLE_MS = 800
const RETRY_MS = 4000
// Shorter than the rest before the next battle, which already shows behind it.
const BOSS_RESULT_MS = 2500
const TOAST_MS = 3500

const RESULT_CLASS = {
  victory: 'stamp',
  defeat: 'stamp stamp-defeat',
  impasse: 'stamp stamp-quiet',
} as const satisfies Record<BattleLog['outcome'], string>

/** Runs a request and hands back the new state, or the player-facing reason it was refused. */
export type Run = <T>(request: () => Promise<T>) => Promise<T | null>

// The screen each point of the Hub opens; the shop is the potions on top of Itens.
const HUB_SCREEN: Record<HubPointId, ScreenId> = {
  shop: 'items',
  eggs: 'eggs',
  hunts: 'hunts',
  maps: 'maps',
}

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
  Hub: HubView
  onSignedOut: () => void
}) {
  const { api, Battle, Hub, onSignedOut } = props
  const [state, setState] = useState(props.initial)
  const [offset, setOffset] = useState(props.initial.now - Date.now())
  const [defeated, setDefeated] = useState(() => defeatAfter(false, props.initial))
  const [open, setOpen] = useState<{ screen: ScreenId; focus?: string | undefined } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null)
  const [, setTick] = useState(0)

  const serverNow = useCallback(() => Date.now() + offset, [offset])

  const apply = useCallback((next: GameState) => {
    setState(next)
    setOffset(next.now - Date.now())
    setDefeated((current) => defeatAfter(current, next))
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
      // A newer battle's end replaces the retry an older one left pending: a battle shorter than
      // that retry would otherwise end unheard and freeze the stage until the slow heartbeat.
      if (farmTimer.current !== null) window.clearTimeout(farmTimer.current)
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

  const onOpen: Open = useCallback((screen, focus) => setOpen({ screen, focus }), [])

  // A short word over the field, for what a closed window just did there.
  const notify = useCallback(
    (text: string) => setToast((current) => ({ text, key: (current?.key ?? 0) + 1 })),
    [],
  )
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  // The window stays until the player closes it: its own button, its menu door again or Escape.
  // Closing plays it out where the browser can hold its last frame; elsewhere it just goes.
  const close = useCallback(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (typeof document.startViewTransition !== 'function' || still) {
      setOpen(null)
      return
    }
    document.startViewTransition(() => flushSync(() => setOpen(null)))
  }, [])

  // The window grows out of the menu door it came from.
  const floatRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLElement>(null)
  const openScreen = open?.screen
  useLayoutEffect(() => {
    const float = floatRef.current
    if (!float || !openScreen) return
    const button = menuRef.current?.querySelector('[aria-pressed="true"]')
    const at = button?.getBoundingClientRect()
    const top = float.getBoundingClientRect().top
    float.style.setProperty('--origin-y', at ? `${at.top + at.height / 2 - top}px` : '')
  }, [openScreen])
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, close])
  const toggle = (screen: ScreenId) => (open?.screen === screen ? close() : setOpen({ screen }))

  const logout = async () => {
    const done = await run(async () => {
      await api.logout()
      return true
    })
    if (done) onSignedOut()
  }

  const options: PlateOption[] = [
    {
      label: texts.ui.nav.account,
      hint: texts.ui.nav.accountHint,
      art: 'account',
      onClick: () => toggle('account'),
    },
    {
      label: texts.ui.nav.credits,
      hint: texts.ui.nav.creditsHint,
      art: 'credits',
      onClick: () => toggle('credits'),
    },
    ...(import.meta.env.DEV
      ? [
          {
            label: texts.ui.admin.open,
            hint: texts.ui.admin.openHint,
            art: 'admin',
            onClick: () => toggle('admin'),
          } satisfies PlateOption,
        ]
      : []),
    {
      label: texts.ui.nav.logout,
      hint: texts.ui.nav.logoutHint,
      icon: 'logout',
      tone: 'out',
      onClick: () => void logout(),
    },
  ]

  const now = serverNow()
  const next = nextAction(state)
  const badge: Partial<Record<ScreenId, boolean>> = {
    eggs: next.kind === 'convert' || next.kind === 'incubate' || state.bossEggs.length > 0,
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
            {state.hunt && hunting ? (
              <HuntStatus state={state} hunt={state.hunt} api={api} act={act} />
            ) : (
              <MapEarningsPeek map={state.farm.map} earnings={state.farm.earnings} />
            )}
            {mapDef?.boss?.length ? (
              <BossComing map={mapDef.id} clockMs={bossClockAt(state, scene, now)} />
            ) : null}
            <NextCallout action={next} onOpen={onOpen} />
          </div>
          <div className="stage-view">
            <Battle scene={scene} serverNow={serverNow} onEnd={onEnd} />
            {!scene && state.farm.status === 'stopped' && !hunting ? (
              <StageHub
                state={state}
                defeated={defeated}
                Hub={Hub}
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
            {toast ? (
              <p key={toast.key} className="stage-toast" role="status">
                {toast.text}
              </p>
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
        <div className="float" key={open.screen} ref={floatRef}>
          <Screens
            key={`${open.screen}-${open.focus ?? ''}`}
            screen={open.screen}
            focus={open.focus}
            state={state}
            api={api}
            act={act}
            run={run}
            now={now}
            onOpen={onOpen}
            onClose={close}
            onNotify={notify}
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

// The server adds a farm battle and its rest to the boss clock only once the battle is settled
// (HUNT5), so the running battle's share is counted here, by the second.
function bossClockAt(state: GameState, scene: BattleScene | null, now: number): number {
  const settled = state.farm.bossClocks[state.farm.map] ?? 0
  if (state.farm.status !== 'farming' || scene?.mode !== 'farm') return settled
  return settled + Math.max(0, now - scene.startsAt)
}

// The stopped farm: the Tamer walking the Hub's city with the team healed, stamped after a
// defeat. Walking is never needed: farming again and every screen stay one click away.
function StageHub(props: {
  state: GameState
  defeated: boolean
  Hub: HubView
  onResume: () => void
  onOpen: Open
}) {
  const { state, defeated, Hub, onOpen } = props
  const tamer = state.account.activeTamer
  const onPoint = useCallback((point: HubPointId) => onOpen(HUB_SCREEN[point]), [onOpen])
  return (
    <div className={`stage-hub ${defeated ? 'stage-hub-defeat' : ''}`}>
      <Hub key={tamer} tamer={tamer} onPoint={onPoint} />
      {defeated ? <p className="stamp stamp-defeat">{texts.ui.battle.defeat}</p> : null}
      <div className="stage-hub-foot">
        <p className="stage-hub-hint">
          {defeated ? texts.ui.battle.defeatHint : texts.ui.battle.stoppedHint}{' '}
          <span className="stage-hub-keys">{texts.ui.hub.hint}</span>
          <span className="stage-hub-touch">{texts.ui.hub.hintTouch}</span>
        </p>
        <div className="stage-hub-actions">
          <button className="button button-primary" type="button" onClick={props.onResume}>
            {texts.ui.battle.resume}
          </button>
          <button className="button" type="button" onClick={() => onOpen('maps')}>
            {texts.ui.battle.otherMap}
          </button>
        </div>
      </div>
    </div>
  )
}
