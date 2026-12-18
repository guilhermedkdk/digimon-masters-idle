import { classification, fill, texts, world } from '@dmi/content'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { ArtIcon, formatNumber, MoveIcon, Standing } from '../ui'
import { Move } from './move'
import { type MoveChange, skillKind } from './skill'

/** One natural attribute after an evolution, with how much it grew. */
export interface EvolutionGain {
  label: string
  now: number
  plus: number
}

// The sequence is drawn for a box this size and scaled down to the window it plays in. A window
// narrower than a phone's widest only has to hold the pad.
const SCENE = { width: 720, narrowWidth: 440, height: 600 }
const NARROW_BELOW = 560
// From this width the new form moves aside for what changed; below it, it rises above it.
const SIDE_FROM = 720
// How wide the half the form moves to has to be for it to keep its size there.
const SIDE_ROOM = 440
// The name shrinks with the form once it moves aside; beside the changes it keeps to its half,
// which a long one at full size would overrun.
const WORDS_SCALE = 0.72
const WIDEST_NAME = 640
// In a window too narrow to put the two side by side, the form gives up a quarter of its size,
// and on a phone half, so what changed has room under it.
const STACK_SCALE = 0.75
const NARROW_SCALE = 0.6
const SEQUENCE_MS = 6400
// How tall a form may stand in the scene, and how far past its own art it may be drawn.
const FORM_HEIGHT = 300
const FORM_ART = 1.6
const LONG_NAME = 12

const RINGS = [
  { id: 'chest', bottom: 302, size: 420, dash: '6 9 26 7 3 12 34 9 8 14 18 6', reverse: false },
  { id: 'feet', bottom: 228, size: 540, dash: '14 8 4 10 30 6 6 16 22 8', reverse: true },
  { id: 'head', bottom: 382, size: 320, dash: '4 8 18 6 10 12 3 9', reverse: true },
]
// Data rising across the window and off the body: spread by index, so no two move alike.
const STREAMS = Array.from({ length: 12 }, (_, index) => ({
  id: index,
  style: {
    left: `${4 + index * 8.2}%`,
    animationDuration: `${0.8 + (index % 3) * 0.3}s`,
    animationDelay: `${-(index % 5) * 0.2}s`,
  },
}))
const BITS = Array.from({ length: 16 }, (_, index) => {
  const size = [8, 5, 11][index % 3] ?? 8
  return {
    id: index,
    style: {
      left: `${(index * 37) % 97}%`,
      bottom: `${(index * 53) % 75}%`,
      width: size,
      height: size,
      animationDuration: `${0.8 + (index % 4) * 0.2}s`,
      animationDelay: `${-(index % 5) * 0.17}s`,
    },
  }
})

function Ring(props: { size: number; dash: string; reverse: boolean }) {
  return (
    <span className="evo-ring" data-reverse={props.reverse}>
      <svg viewBox="0 0 420 420" width={props.size} height={props.size} aria-hidden="true">
        <circle
          cx="210"
          cy="210"
          r="194"
          fill="none"
          stroke="#5fd0ff"
          strokeWidth="18"
          strokeDasharray={props.dash}
        />
        <circle cx="210" cy="210" r="207" fill="none" stroke="#fff" strokeWidth="1.5" />
        <circle cx="210" cy="210" r="181" fill="none" stroke="#fff" strokeWidth="1.5" />
      </svg>
    </span>
  )
}

// A form in color with its own shape in white light over it.
function Form(props: { species: string; tone: 'old' | 'new'; animate?: boolean }) {
  return (
    <span className={`evo-form evo-${props.tone}`}>
      <span className="evo-color">
        <Standing
          species={props.species}
          height={FORM_HEIGHT}
          art={FORM_ART}
          animate={props.animate ?? false}
        />
      </span>
      <span className="evo-white">
        <Standing species={props.species} height={FORM_HEIGHT} art={FORM_ART} />
      </span>
    </span>
  )
}

const nameOf = (species: string) => texts.species[species] ?? species

const prefersCalm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

const KIND_LABEL = {
  basic: texts.ui.sheet.basic,
  skill: texts.ui.sheet.skill,
  trait: texts.ui.sheet.trait,
} as const

function moveIcon(change: MoveChange, species: string) {
  if (change.kind === 'trait') return <ArtIcon name="trait" size={44} />
  const element = classification[species]?.element
  const sheet = world.species[species]
  if (!element || !sheet) return null
  return (
    <MoveIcon
      element={element}
      kind={change.kind === 'basic' ? 'basic' : skillKind(sheet)}
      size={44}
    />
  )
}

// What the evolution changed, rising in one row after another as the boss's spoils do: the
// natural attributes with their gains, then each move that is new or moved.
function Changes(props: { to: string; gains: EvolutionGain[]; changes: MoveChange[] }) {
  const { to, gains, changes } = props
  return (
    <section className="evo-changes" aria-label={texts.ui.sheet.evolveChanges}>
      <dl className="sheet-panel sheet-stats evo-gains" style={{ '--i': 0 } as CSSProperties}>
        {gains.map((gain) => (
          <div key={gain.label}>
            <dt>{gain.label}</dt>
            <dd className="numeric">
              {formatNumber(gain.now)}
              {gain.plus !== 0 ? (
                <span data-fall={gain.plus < 0}>
                  {gain.plus > 0 ? '+' : '−'}
                  {formatNumber(Math.abs(gain.plus))}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
      <div className="sheet-panel sheet-moves evo-moves">
        {changes.map((change, index) => (
          <Move
            key={change.kind}
            kind={change.kind}
            label={
              change.fresh
                ? fill(texts.ui.sheet.newMove, { kind: KIND_LABEL[change.kind] })
                : KIND_LABEL[change.kind]
            }
            name={change.name}
            icon={moveIcon(change, to)}
            mark={change.mark}
            style={{ '--i': index + 1 } as CSSProperties}
          >
            {change.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            {change.shifts.length ? (
              <dl className="evo-shifts">
                {change.shifts.map((shift) => (
                  <div key={shift.label}>
                    <dt>{shift.label}</dt>
                    <dd className="numeric">
                      <span>{shift.before}</span>
                      <span className="visually-hidden"> {texts.ui.sheet.shiftTo} </span>
                      <i aria-hidden="true" />
                      <b>{shift.after}</b>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Move>
        ))}
      </div>
    </section>
  )
}

/**
 * An evolution played over the window: the call, the body turning into light inside rings of
 * code, the shape flickering between the two forms, the burst, and the new form with its name.
 * After a beat the form moves aside for what changed: its attributes and its moves. A touch skips
 * to that last frame; with reduced motion only that frame shows.
 */
export function EvolutionSequence(props: {
  from: string
  to: string
  gains: EvolutionGain[]
  changes: MoveChange[]
  onClose: () => void
}) {
  const { from, to, gains, changes, onClose } = props
  const [calm] = useState(prefersCalm)
  const [phase, setPhase] = useState<'run' | 'done'>(calm ? 'done' : 'run')
  const [frame, setFrame] = useState({
    fit: 1,
    rest: 1,
    words: WORDS_SCALE,
    narrow: false,
    side: false,
  })
  const stage = useRef<HTMLDivElement>(null)
  const action = useRef<HTMLButtonElement>(null)
  const running = useRef(phase === 'run')
  running.current = phase === 'run'
  const close = useRef(onClose)
  close.current = onClose

  // Escape skips and then closes, wherever the focus went, before the window's own Escape.
  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      if (running.current) setPhase('done')
      else close.current()
    }
    document.addEventListener('keydown', onEscape, true)
    return () => document.removeEventListener('keydown', onEscape, true)
  }, [])

  useEffect(() => {
    if (phase !== 'run') return
    const timer = setTimeout(() => setPhase('done'), SEQUENCE_MS)
    return () => clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    const node = stage.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const { width, height } = entry.contentRect
      // A phone's window frames the pad alone, so the stage is not drawn at half its size.
      const narrow = width < NARROW_BELOW
      const side = width >= SIDE_FROM
      const across = narrow ? SCENE.narrowWidth : SCENE.width
      const fit = Math.min(1, width / across, height / SCENE.height)
      // The size the form keeps once it has moved aside or up for what changed.
      const rest = side
        ? Math.min(fit, width / 2 / SIDE_ROOM)
        : fit * (narrow ? NARROW_SCALE : STACK_SCALE)
      const words = side ? Math.min(WORDS_SCALE, (width / 2 - 48) / WIDEST_NAME) : WORDS_SCALE
      setFrame({ fit, rest, words, narrow, side })
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // The one button of each phase holds the focus, so Enter and Space skip and then close.
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus when the phase swaps the button.
  useEffect(() => {
    action.current?.focus()
  }, [phase])

  const name = nameOf(to)
  return (
    <div
      ref={stage}
      className="evo"
      role="dialog"
      aria-modal="true"
      aria-label={texts.ui.sheet.evolving}
      data-phase={phase}
      data-calm={calm}
      data-narrow={frame.narrow}
      data-layout={frame.side ? 'side' : 'stack'}
      style={{ '--fit': frame.fit, '--rest': frame.rest, '--words': frame.words } as CSSProperties}
    >
      <div className="evo-floor" aria-hidden="true" />
      <div className="evo-streams" aria-hidden="true">
        {STREAMS.map((stream) => (
          <i key={stream.id} style={stream.style} />
        ))}
      </div>
      <div className="evo-stage">
        <div className="evo-scene">
          <span className="evo-beam" aria-hidden="true" />
          {RINGS.map((ring) => (
            <span key={ring.id} className="evo-orbit" style={{ bottom: ring.bottom }}>
              <Ring size={ring.size} dash={ring.dash} reverse={ring.reverse} />
            </span>
          ))}
          <span className="evo-pad" aria-hidden="true" />
          <Form species={from} tone="old" />
          <Form species={to} tone="new" animate={phase === 'done'} />
          {RINGS.map((ring) => (
            // The near half of the same ring, drawn again over the Digimon.
            <span key={ring.id} className="evo-near" style={{ height: ring.bottom }}>
              <span className="evo-orbit">
                <Ring size={ring.size} dash={ring.dash} reverse={ring.reverse} />
              </span>
            </span>
          ))}
          <span className="evo-bits" aria-hidden="true">
            {BITS.map((bit) => (
              <i key={bit.id} style={bit.style} />
            ))}
          </span>
          <span className="evo-wave" aria-hidden="true" />
        </div>
        <div className="evo-words">
          <p className="evo-call" aria-hidden={phase === 'done'}>
            {fill(texts.ui.sheet.evolveCall, { from: nameOf(from) })}
          </p>
          <h3 className="evo-name" data-long={name.length > LONG_NAME}>
            {name}
          </h3>
        </div>
      </div>
      {phase === 'done' ? <Changes to={to} gains={gains} changes={changes} /> : null}
      <div className="evo-flash" aria-hidden="true" />
      {phase === 'run' ? (
        <button
          ref={action}
          type="button"
          className="evo-skip"
          aria-label={texts.ui.sheet.evolveSkip}
          onClick={() => setPhase('done')}
        >
          <span>{texts.ui.sheet.evolveSkipHint}</span>
        </button>
      ) : (
        <button
          ref={action}
          type="button"
          className="button button-primary evo-go"
          onClick={onClose}
        >
          {texts.ui.sheet.evolveContinue}
        </button>
      )}
    </div>
  )
}
