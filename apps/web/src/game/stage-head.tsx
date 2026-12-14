import { fill, type IconArt, texts, world } from '@dmi/content'
import { BOSS_CYCLE_MS } from '@dmi/game'
import type { MapEarnings } from '@dmi/protocol'
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { ArtIcon, formatDuration, formatNumber, LineArt, Portrait } from '../ui'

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

const COUNT_MS = 700

// The heading face has no tabular figures, so each digit sits in a box of its own width: a
// number counting up or a clock ticking keeps its size and never shoves what follows it.
function Steady({ text }: { text: string }) {
  return (
    <span className="steady">
      {Array.from(text, (char, at) =>
        char >= '0' && char <= '9' ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: a digit is its place in the number.
          <span key={at} className="steady-digit">
            {char}
          </span>
        ) : (
          char
        ),
      )}
    </span>
  )
}

// A number that ticks up to each new value instead of jumping, unless motion is reduced.
function useCountUp(target: number): number {
  const [shown, setShown] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    if (from === target) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      current.current = target
      setShown(target)
      return
    }
    const started = performance.now()
    let frame = 0
    const step = (now: number) => {
      const progress = Math.min(1, (now - started) / COUNT_MS)
      const next = Math.round(from + (target - from) * (1 - (1 - progress) ** 3))
      current.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target])
  return shown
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
export function MapEarningsPeek(props: { map: string; earnings: MapEarnings }) {
  const { earnings } = props
  const words = texts.ui.mapEarnings
  const dnaTotal = Object.values(earnings.dna).reduce((sum, amount) => sum + amount, 0)
  const bits = useCountUp(earnings.bits)
  const dna = useCountUp(dnaTotal)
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
          <span className="stage-figure">
            <ArtIcon name="bits" size={24} />
            <Steady text={formatNumber(bits)} />
          </span>
          <span className="stage-figure">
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

/** When the map's boss may come: a line over the field, the boss itself on a look. */
export function BossComing(props: { map: string; clockMs: number }) {
  const words = texts.ui.boss
  const boss = world.maps.find(({ id }) => id === props.map)?.boss ?? []
  const left = BOSS_CYCLE_MS - props.clockMs
  const ready = left <= 0
  const filled = Math.min(1, Math.max(0, props.clockMs / BOSS_CYCLE_MS))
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
