import { fill, type IconArt, texts, world } from '@dmi/content'
import { BOSS_CYCLE_MS } from '@dmi/game'
import type { MapEarnings } from '@dmi/protocol'
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { ArtIcon, formatDuration, formatNumber, LineArt, Portrait, Steady, useCountUp } from '../ui'

// A counter follows its drops as they land, so it counts faster than a number changing alone.
const LANDED_COUNT_MS = 320

// A short look at something on the field: it opens under the pointer and stays while it rests
// there; a click or a tap pins it until the next click elsewhere or Escape.
function Peek(props: {
  label: string
  className: string
  trigger: ReactNode
  children: ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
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
  const open = hovered || pinned
  return (
    <div
      className={`peek ${props.className}`}
      ref={ref}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <button
        type="button"
        className="peek-trigger"
        aria-label={props.label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setPinned((current) => !current)}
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
          <Steady
            text={ready ? words.clockReady : fill(words.clock, { time: formatDuration(left) })}
          />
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
