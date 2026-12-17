import { fill, type IconArt, texts, world } from '@dmi/content'
import { BOSS_CYCLE_MS } from '@dmi/game'
import type { MapEarnings } from '@dmi/protocol'
import {
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import type { NextAction } from '../battle/scene'
import {
  ArtIcon,
  formatClock,
  formatDuration,
  formatNumber,
  LineArt,
  Portrait,
  Steady,
  useCountUp,
} from '../ui'
import type { Open } from './screens'

// A counter follows its drops as they land, so it counts faster than a number changing alone.
const LANDED_COUNT_MS = 320

// The mouse crosses a gap from the figure to its look: the look holds this long after it leaves.
const LINGER_MS = 240

// A short look at something on the field: it opens under the mouse and stays while it rests on
// the figure or on the look itself, which may scroll. A tap or a key, which cannot rest on it,
// pins it until the next press elsewhere or Escape.
function usePeek() {
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  // What pressed the trigger: a click alone does not tell a mouse from a finger in every browser.
  const pressedBy = useRef('')
  const leaving = useRef(0)
  useEffect(() => () => window.clearTimeout(leaving.current), [])
  useEffect(() => {
    if (!pinned) return
    const away = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setPinned(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPinned(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', onKey)
    }
  }, [pinned])
  return {
    open: hovered || pinned,
    pinned,
    setPinned,
    // A click with no press count came from the keyboard, whatever pressed the box before.
    byMouse: (event: ReactMouseEvent) => {
      const mouse = event.detail > 0 && pressedBy.current === 'mouse'
      pressedBy.current = ''
      return mouse
    },
    box: {
      ref,
      onPointerDown: (event: ReactPointerEvent) => {
        pressedBy.current = event.pointerType
      },
      onPointerEnter: (event: ReactPointerEvent) => {
        if (event.pointerType !== 'mouse') return
        window.clearTimeout(leaving.current)
        setHovered(true)
      },
      onPointerLeave: () => {
        window.clearTimeout(leaving.current)
        leaving.current = window.setTimeout(() => setHovered(false), LINGER_MS)
      },
    },
  }
}

// A figure of the head with its look, read on the mouse's rest or pinned by a tap.
function Peek(props: {
  label: string
  className: string
  trigger: ReactNode
  children: ReactNode
}) {
  const { open, setPinned, byMouse, box } = usePeek()
  const id = useId()
  return (
    <div className={`peek ${props.className}`} {...box}>
      <button
        type="button"
        className="peek-trigger"
        aria-label={props.label}
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          if (!byMouse(event)) setPinned((current) => !current)
        }}
      >
        {props.trigger}
      </button>
      {open ? (
        <section id={id} className="peek-panel" aria-label={props.label}>
          {props.children}
        </section>
      ) : null}
    </div>
  )
}

/**
 * The one thing worth doing now, as a mark in the head; nothing shows while the farm just runs.
 * The pointer resting on it reads what it is and a click goes there. A tap or a key, which cannot
 * rest on it, opens the words first, with the way there beside them.
 */
export function NextNotice(props: { action: NextAction; onOpen: Open }) {
  const { action, onOpen } = props
  const { open, pinned, setPinned, byMouse, box } = usePeek()
  const id = useId()
  if (action.kind === 'nothing') return null
  const message = (() => {
    switch (action.kind) {
      case 'resume':
        return texts.ui.next.resume
      case 'convert':
        return fill(texts.ui.next.convert, { line: texts.species[action.line] ?? '' })
      case 'incubate':
        return texts.ui.next.incubate
      default: {
        const unknown: never = action
        throw new Error(`Unknown action ${JSON.stringify(unknown)}`)
      }
    }
  })()
  const go = () => {
    setPinned(false)
    onOpen(action.kind === 'resume' ? 'maps' : 'eggs')
  }
  return (
    <div className="peek next-notice" {...box}>
      <button
        type="button"
        className="peek-trigger"
        aria-label={message}
        aria-expanded={open}
        aria-controls={id}
        onClick={(event) => {
          if (byMouse(event)) go()
          else setPinned((current) => !current)
        }}
      >
        <span className="stage-figure next-figure" aria-hidden="true">
          !
        </span>
      </button>
      <span className="visually-hidden" role="status">
        {message}
      </span>
      {open ? (
        <section id={id} className="peek-panel next-panel" aria-label={message}>
          <p>{message}</p>
          {pinned ? (
            <button className="button button-primary button-small" type="button" onClick={go}>
              {texts.ui.next.go}
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}

function Tally(props: { icon: IconArt; value: number; label: string }) {
  return (
    <li className="tally">
      <ArtIcon name={props.icon} size={30} />
      <span className="tally-value numeric">{formatNumber(props.value)}</span>
      <span className="tally-label">{props.label}</span>
    </li>
  )
}

/** What the farm paid on this map: bits and DNA over the field, the whole tally on a look. */
export function MapEarningsPeek(props: {
  map: string
  earnings: MapEarnings
  /** What has reached the counters over the field: the rest is still flying to them. */
  landed: { bits: number; dna: number }
}) {
  const { earnings } = props
  const words = texts.ui.mapEarnings
  const bits = useCountUp(props.landed.bits, LANDED_COUNT_MS)
  const dna = useCountUp(props.landed.dna, LANDED_COUNT_MS)
  const lines = Object.entries(earnings.dna).sort(([, a], [, b]) => b - a)
  const extras = [
    { key: 'bosses', icon: 'boss', value: earnings.bossVictories, label: words.bosses },
    { key: 'tickets', icon: 'ticket', value: earnings.tickets, label: words.tickets },
    { key: 'eggs', icon: 'egg', value: earnings.eggs, label: words.eggs },
  ] as const
  return (
    <Peek
      label={words.open}
      className="map-earnings"
      trigger={
        <>
          <span className="stage-figure" data-loot="bits">
            <ArtIcon name="bits" size={24} />
            <Steady text={formatNumber(bits)} />
          </span>
          <span className="stage-figure" data-loot="dna">
            <ArtIcon name="data" size={24} />
            <Steady text={formatNumber(dna)} />
          </span>
        </>
      }
    >
      <header className="peek-head">
        <strong>{texts.maps[props.map] ?? props.map}</strong>
        <span>{words.since}</span>
      </header>
      {earnings.victories + earnings.bossVictories === 0 ? (
        <p className="peek-note">{words.none}</p>
      ) : (
        <>
          <ul className="tallies">
            <Tally icon="team" value={earnings.victories} label={words.victories} />
            <Tally icon="bits" value={earnings.bits} label={words.bits} />
            {extras
              .filter(({ value }) => value > 0)
              .map(({ key, icon, value, label }) => (
                <Tally key={key} icon={icon} value={value} label={label} />
              ))}
          </ul>
          {lines.length ? (
            <section className="peek-dna" aria-label={words.dna}>
              <h3>{words.dna}</h3>
              <ul>
                {lines.map(([line, amount]) => (
                  <li key={line} title={texts.species[line] ?? line}>
                    <LineArt kind="dna" line={line} size={30} />
                    <span className="numeric">{formatNumber(amount)}</span>
                    <span className="peek-dna-name">{texts.species[line] ?? line}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </Peek>
  )
}

/** A map's boss clock: what it reads at `since` on the server clock, or for good when stopped. */
export interface BossClock {
  ms: number
  since: number | null
}

// The clock as it reads now, read again each time it crosses a whole second: it ticks on its own
// seconds, whatever else redraws the screen.
function useBossClock(clock: BossClock, serverNow: () => number): number {
  const { ms, since } = clock
  const [, setTick] = useState(0)
  useEffect(() => {
    if (since === null) return
    let timer = 0
    const arm = () => {
      const raw = ms + serverNow() - since
      if (raw >= BOSS_CYCLE_MS) return
      // A hair past the second, so the reading that follows is already in it.
      const wait = 1000 - (((raw % 1000) + 1000) % 1000) + 4
      timer = window.setTimeout(() => {
        setTick((tick) => tick + 1)
        arm()
      }, wait)
    }
    arm()
    return () => window.clearTimeout(timer)
  }, [ms, since, serverNow])
  return since === null ? ms : Math.max(0, ms + serverNow() - since)
}

/** When the map's boss may come: a line over the field, the boss itself on a look. */
export function BossComing(props: { map: string; clock: BossClock; serverNow: () => number }) {
  const words = texts.ui.boss
  const boss = world.maps.find(({ id }) => id === props.map)?.boss ?? []
  const clockMs = useBossClock(props.clock, props.serverNow)
  const left = BOSS_CYCLE_MS - clockMs
  const ready = left <= 0
  const filled = Math.min(1, Math.max(0, clockMs / BOSS_CYCLE_MS))
  return (
    <Peek
      label={words.about}
      className={`boss-coming ${ready ? 'boss-coming-ready' : ''}`}
      trigger={
        <span className="stage-figure boss-figure" style={{ '--filled': filled } as CSSProperties}>
          <ArtIcon name="boss" size={24} />
          <span className="clock-long">
            <Steady
              text={ready ? words.clockReady : fill(words.clock, { time: formatDuration(left) })}
            />
          </span>
          <span className="clock-short">
            {
              // A phone's head is one line: the clock alone tells it there.
            }
            <Steady text={ready ? words.clockReadyShort : formatClock(left)} />
          </span>
        </span>
      }
    >
      <ul className="peek-boss">
        {Object.entries(boss).map(([slot, member]) => (
          <li key={slot}>
            <Portrait species={member.species} height={64} animate />
            <span>{texts.species[member.species] ?? member.species}</span>
          </li>
        ))}
      </ul>
      <p className="peek-note">{words.howItWorks}</p>
      <p className="peek-note muted">{words.defeat}</p>
    </Peek>
  )
}
