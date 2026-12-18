import { fill, type HubPointId, type IconArt, sprites, texts, world } from '@dmi/content'
import { type BattleLog, HUNT_LINK_MS } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { type Api, ApiError } from '../api'
import { OutcomeWord } from '../battle/OutcomeWord'
import {
  type BattleScene,
  type BattleView,
  type BossSpoils,
  defeatAfter,
  farmScene,
  huntScene,
  isHunting,
  nextAction,
} from '../battle/scene'
import { heldUntil, stageScene } from '../battle/show'
import { walkMsTo } from '../battle/walk'
import type { HubView } from '../hub/view'
import { ArtIcon, formatNumber } from '../ui'
import { HuntStatus } from './hunts'
import { ChatPanel, IncubatorPanel, type PlateOption, TamerPanel, TeamDock } from './panels'
import { type Open, type ScreenId, Screens } from './screens'
import { type BossClock, BossComing, MapEarningsPeek, NextNotice } from './stage-head'
import { useStageLoot } from './stage-loot'
import { StageOptions, useStageEffects } from './stage-options'

const POLL_MS = 30_000
// Half the window in which a Hunt battle still counts: a missing request ends the Hunt (HUNT10).
const HUNT_POLL_MS = HUNT_LINK_MS / 2
const AFTER_BATTLE_MS = 800
const RETRY_MS = 4000
// A Hunt battle's result: shorter than the rest before the next battle, which already shows behind it.
const BOSS_RESULT_MS = 2500
// The Hub that follows a boss's outcome within this long comes in quietly, its result already up.
const AFTER_OUTRO_MS = 1500
const TOAST_MS = 3500

const walkMs = (map: string, index: number) => walkMsTo(sprites.walks[map], index)

/** Runs a request and hands back the new state, or the player-facing reason it was refused. */
export type Run = <T>(request: () => Promise<T>) => Promise<T | null>

/** Runs a request that answers the game state and applies it; null when it failed. */
export type Act = (request: () => Promise<GameState>) => Promise<GameState | null>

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
  // `request` counts the openings, so asking again for the window already open starts it afresh.
  const [open, setOpen] = useState<{
    screen: ScreenId
    focus?: string | undefined
    request?: number
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null)
  const [, setTick] = useState(0)

  const serverNow = useCallback(() => Date.now() + offset, [offset])

  // The boss fight on the stage, for what a response says it paid.
  const stagedRef = useRef<BattleScene | null>(null)
  const [spoils, setSpoils] = useState<(BossSpoils & { key: string }) | null>(null)

  const apply = useCallback((next: GameState, sentAt: number) => {
    setState(next)
    // The server read its clock somewhere between the request leaving and its answer arriving. The
    // offset holds still while it fits that window, so no clock on the screen twitches with each
    // answer's delay.
    const receivedAt = Date.now()
    setOffset((current) => Math.min(next.now - sentAt, Math.max(next.now - receivedAt, current)))
    setDefeated((current) => defeatAfter(current, next))
    const earned = next.sinceLastVisit
    const boss = stagedRef.current
    // The response that settles a staged farm boss tells its spoils, for the outcome to count.
    if (boss?.staging?.outro && earned.bossVictories > 0) {
      const { bits, dna, tickets, eggs } = earned
      setSpoils({ key: boss.key, bits, dna, tickets, eggs })
    }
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
      const sentAt = Date.now()
      const next = await run(request)
      if (next) apply(next, sentAt)
      return next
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

  const live = useMemo(() => huntScene(state, world) ?? farmScene(state, world), [state])
  const liveRef = useRef<BattleScene | null>(null)
  liveRef.current = live
  // What the stage shows: a boss fight a little late, and any battle until it is over on it.
  const scene = stageScene({ shown: stagedRef.current, live, now: serverNow(), walkMs })
  stagedRef.current = scene
  const held = scene !== null && scene.key !== live?.key
  const heldKey = held ? scene.key : null
  useEffect(() => {
    const shown = stagedRef.current
    if (heldKey === null || !shown) return
    const timer = window.setTimeout(
      () => setTick((tick) => tick + 1),
      Math.max(0, heldUntil(shown) - serverNow()) + 30,
    )
    return () => window.clearTimeout(timer)
  }, [heldKey, serverNow])
  // The map's earnings as far as the stage has played: while it holds a battle the state moved
  // past, what that battle and the ones after it paid waits for it.
  const paidRef = useRef({ map: state.farm.map, earnings: state.farm.earnings })
  if (!held) paidRef.current = { map: state.farm.map, earnings: state.farm.earnings }
  const paid = paidRef.current
  const outroSeenAt = useRef(Number.NEGATIVE_INFINITY)
  if (scene?.staging?.outro) outroSeenAt.current = serverNow()

  // A Hunt that ends while the player watches opens its report, once its last battle has played.
  const huntWas = useRef(state.hunt?.status)
  useEffect(() => {
    if (held) return
    const was = huntWas.current
    huntWas.current = state.hunt?.status
    if (was === 'hunting' && state.hunt?.status === 'ended') {
      setOpen({ screen: 'hunts', focus: 'report' })
    }
  }, [state.hunt?.status, held])

  const [bossResult, setBossResult] = useState<{
    outcome: BattleLog['outcome']
    until: number
  } | null>(null)
  const farmTimer = useRef<number | null>(null)
  const stageRef = useRef<HTMLElement>(null)
  const [effects, setEffects] = useStageEffects()
  const onEnd = useCallback(
    (key: string) => {
      // The next state stages the next battle at once, so the boss outcome is kept apart.
      // A farm boss plays its own outcome; a Hunt battle only stamps the field.
      const ended = stagedRef.current?.key === key ? stagedRef.current : null
      if (ended?.mode === 'boss' && !ended.staging?.outro) {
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
          if (liveRef.current?.key !== key) return
          void refresh()
          settle(RETRY_MS)
        }, delay)
      }
      // A battle staged late was settled that long ago.
      settle(Math.max(0, AFTER_BATTLE_MS - (ended?.lagMs ?? 0)))
    },
    [refresh],
  )
  useEffect(
    () => () => {
      if (farmTimer.current !== null) window.clearTimeout(farmTimer.current)
    },
    [],
  )

  const onOpen: Open = useCallback(
    (screen, focus) =>
      setOpen((current) => ({ screen, focus, request: (current?.request ?? 0) + 1 })),
    [],
  )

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
  // A Hunt's last battle may still be on the stage after the Hunt ended.
  const huntName =
    state.hunt && (hunting || scene?.kind === 'hunt') ? (texts.hunts[state.hunt.hunt] ?? '') : null
  const mapName = huntName ?? texts.maps[scene?.map ?? state.farm.map] ?? ''
  const stageTitle =
    scene?.mode === 'boss' && scene.kind === 'farm'
      ? `${texts.ui.battle.boss} · ${mapName}`
      : mapName
  const bossShown = scene?.mode === 'boss'
  const dnaPaid = Object.values(paid.earnings.dna).reduce((sum, amount) => sum + amount, 0)
  const loot = useStageLoot({
    map: paid.map,
    bits: paid.earnings.bits,
    dna: dnaPaid,
    stage: stageRef,
  })
  const mapDef = hunting
    ? undefined
    : world.maps.find(({ id }) => id === (scene?.map ?? state.farm.map))

  return (
    <div className={`game ${open ? 'game-open' : ''}`}>
      <img className="game-logo" src="/brand/logo.webp" alt={texts.gameTitle} />
      <TamerPanel
        state={state}
        options={options}
        onPortrait={() => onOpen('account', 'portrait')}
      />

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
        <section className="stage" aria-label={mapName} ref={stageRef}>
          <div className="stage-head">
            <h2 className="stage-map">{stageTitle}</h2>
            {state.hunt && hunting ? (
              <HuntStatus state={state} hunt={state.hunt} api={api} act={act} />
            ) : (
              <MapEarningsPeek map={paid.map} earnings={paid.earnings} landed={loot.landed} />
            )}
            {
              // With the boss on the stage there is no clock left to read.
              mapDef?.boss?.length && !bossShown ? (
                <BossComing
                  map={mapDef.id}
                  clock={bossClockOf(state, live)}
                  serverNow={serverNow}
                />
              ) : null
            }
            {bossShown ? null : <NextNotice action={next} onOpen={onOpen} />}
            {scene ? <StageOptions effects={effects} onChange={setEffects} /> : null}
          </div>
          <div className="stage-view">
            <Battle
              scene={scene}
              serverNow={serverNow}
              onEnd={onEnd}
              effects={effects}
              tamer={{ id: state.account.activeTamer, name: state.account.nickname }}
              bill={{
                title: stageTitle,
                team: {
                  name: state.account.nickname,
                  tamer: state.account.activeTamer,
                  tamerName: texts.tamers[state.account.activeTamer] ?? '',
                },
                spoils: spoils?.key === scene?.key ? spoils : null,
              }}
            />
            {!scene && state.farm.status === 'stopped' && !hunting ? (
              <StageHub
                state={state}
                defeated={defeated}
                Hub={Hub}
                settled={now - outroSeenAt.current < AFTER_OUTRO_MS}
                onResume={() => void act(() => api.farm(state.farm.map))}
                onOpen={onOpen}
              />
            ) : null}
            {bossResult && now < bossResult.until ? (
              <div className="stage-result">
                <OutcomeWord
                  outcome={bossResult.outcome}
                  text={texts.ui.battle[bossResult.outcome]}
                />
              </div>
            ) : null}
            {toast ? (
              <p key={toast.key} className="stage-toast" role="status">
                {toast.text}
              </p>
            ) : null}
          </div>
          {loot.layer}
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
            key={`${open.screen}-${open.focus ?? ''}-${open.request ?? 0}`}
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
// (HUNT5): what the state tells already counts the rest up to the next battle's start. So the
// clock runs on from that start, and during the rest before it reads that much less.
function bossClockOf(state: GameState, live: BattleScene | null): BossClock {
  const ms = state.farm.bossClocks[state.farm.map] ?? 0
  const runs = state.farm.status === 'farming' && live?.mode === 'farm'
  return { ms, since: runs ? state.farm.nextBattleAt : null }
}

// The stopped farm: the Tamer walking the Hub's city with the team healed, stamped after a
// defeat. Walking is never needed: farming again and every screen stay one click away.
function StageHub(props: {
  state: GameState
  defeated: boolean
  Hub: HubView
  /** Whether a boss's outcome has just played over the field. */
  settled: boolean
  onResume: () => void
  onOpen: Open
}) {
  const { state, defeated, Hub, onOpen } = props
  // As it was when the Hub came in: dropping the class later would land the result again.
  const [settled] = useState(props.settled)
  const tamer = state.account.activeTamer
  const onPoint = useCallback((point: HubPointId) => onOpen(HUB_SCREEN[point]), [onOpen])
  return (
    <div
      className={`stage-hub${defeated ? ' stage-hub-defeat' : ''}${settled ? ' stage-hub-settled' : ''}`}
    >
      <Hub key={tamer} tamer={tamer} onPoint={onPoint} />
      {defeated ? <OutcomeWord outcome="defeat" text={texts.ui.battle.defeat} /> : null}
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
