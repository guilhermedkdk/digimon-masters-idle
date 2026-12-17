import {
  type Element,
  type EmblemKind,
  type emblemArt,
  fill,
  type IconArt,
  type MoveKind,
  sprites,
  texts,
} from '@dmi/content'
import type { AccountPortrait } from '@dmi/protocol'
import arrowLeft from 'pixelarticons/svg/arrow-left.svg?url'
import close from 'pixelarticons/svg/close.svg?url'
import logout from 'pixelarticons/svg/logout.svg?url'
import minus from 'pixelarticons/svg/minus.svg?url'
import plus from 'pixelarticons/svg/plus.svg?url'
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react'

const ICONS = {
  'arrow-left': arrowLeft,
  close,
  logout,
  minus,
  plus,
} as const

export type IconName = keyof typeof ICONS

/** A small line glyph from pixelarticons, drawn in the current text color. */
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const style = { '--icon': `url("${ICONS[name]}")`, width: size, height: size } as CSSProperties
  return <span className="icon" style={style} aria-hidden="true" />
}

/** A painted icon from `pnpm assets`; decorative, so the control beside it carries the name. */
export function ArtIcon({ name, size = 40 }: { name: IconArt; size?: number }) {
  return (
    <img
      className="art-icon"
      src={`/icons/${name}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  )
}

/** The emblem of an affinity, an element or a subspecies; decorative like `ArtIcon`. */
export function Emblem<Kind extends EmblemKind>(props: {
  kind: Kind
  id: keyof (typeof emblemArt)[Kind] & string
  size?: number
}) {
  const size = props.size ?? 40
  return (
    <img
      className="art-icon"
      src={`/emblems/${props.kind}-${props.id}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  )
}

/** A move's painted icon in the element of the form that uses it; decorative like `ArtIcon`. */
export function MoveIcon(props: { element: Element; kind: MoveKind; size?: number }) {
  const size = props.size ?? 40
  return (
    <img
      className="art-icon move-icon"
      src={`/moves/${props.element}-${props.kind}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  )
}

/** A line's painted egg or DNA vial from `pnpm assets`; decorative like `ArtIcon`. */
export function LineArt(props: { kind: 'eggs' | 'dna'; line: string; size?: number }) {
  const size = props.size ?? 40
  return (
    <img
      className="art-icon"
      src={`/${props.kind}/${props.line}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
    />
  )
}

/** An egg's or a Digimon's grade as a gem colored by grade, with the upgrade beside it. */
export function GradeGem(props: { grade: string; upgrade?: number }) {
  return (
    <span className="grade-gem-row numeric">
      <span className="grade-gem" data-grade={props.grade}>
        {props.grade}
      </span>
      {props.upgrade ? <span className="grade-upgrade">+{props.upgrade}</span> : null}
    </span>
  )
}

/** A well on the table: a quiet dark area with a hairline rim and an optional small title. */
export function Panel(props: { title?: string; className?: string; children: ReactNode }) {
  const id = useId()
  const titleId = props.title ? id : undefined
  return (
    <section className={`panel ${props.className ?? ''}`} aria-labelledby={titleId}>
      {props.title ? (
        <h2 className="panel-title" id={titleId}>
          {props.title}
        </h2>
      ) : null}
      {props.children}
    </section>
  )
}

/** A bar; `tone` picks the fill color, and HP turns red below 30%. */
export function Bar(props: {
  value: number
  max: number
  tone?: 'hp' | 'energy' | 'xp' | 'progress'
  label: string
}) {
  const ratio = props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0
  const fill =
    props.tone === 'energy' || props.tone === 'progress'
      ? 'var(--energy)'
      : props.tone === 'xp'
        ? 'var(--xp)'
        : ratio < 0.3
          ? 'var(--hp-low)'
          : 'var(--hp)'
  // A span, so the bar can sit inside a button.
  return (
    <span className="bar">
      <meter
        className="visually-hidden"
        aria-label={props.label}
        min={0}
        max={props.max}
        value={props.value}
      />
      <span style={{ '--ratio': ratio, '--fill': fill } as CSSProperties} />
    </span>
  )
}

// A portrait never draws the art past 70% of its own size, so small Digimon stay small.
const PORTRAIT_ART = 0.7

/**
 * A species facing the camera, cut from its idle strip. `height` is the box it fits in; small
 * Digimon keep their size relative to the big ones up to that box. `animate` plays the idle loop;
 * `art` lets a hero portrait draw past the usual share of the art's own size.
 */
export function Portrait(props: {
  species: string
  height?: number
  animate?: boolean
  art?: number
}) {
  const { species, height = 56, animate = false, art = PORTRAIT_ART } = props
  const strip = sprites.species[species]?.se.idle
  if (!strip) return <span className="sprite" style={{ width: height, height }} />
  const scale = Math.min(art / strip.scale, height / strip.frameHeight)
  return <Strip strip={strip} scale={scale} motion={animate ? 'loop' : 'still'} />
}

/**
 * A species standing on the bottom edge of its box: the box ends at the art's ground point, so a
 * floor drawn under the box sits under the feet, and the blank rows below them spill out of it.
 * `width` holds a long body to the room a tall one would take.
 */
export function Standing(props: {
  species: string
  height: number
  width?: number
  animate?: boolean
  art?: number
}) {
  const { species, height, width = Infinity, animate = false, art = PORTRAIT_ART } = props
  const strip = sprites.species[species]?.se.idle
  if (!strip) return <span className="standing" style={{ width: height, height }} />
  const scale = Math.min(art / strip.scale, height / strip.frameHeight, width / strip.frameWidth)
  return (
    <span
      className="standing"
      style={{
        width: Math.round(strip.frameWidth * scale),
        height: Math.round(strip.anchor.y * scale),
      }}
    >
      <Strip strip={strip} scale={scale} motion={animate ? 'loop' : 'still'} />
    </span>
  )
}

// A close-up may draw up to this much past the art's own size, and this much taller than its box.
const CLOSEUP_ART = 1.25
const CLOSEUP_DROP = 1.38
// The room left over the head, as a share of the box.
const CLOSEUP_HEAD = 0.07

/**
 * A species seen from close, in a box of `width` × `height` px: its drawing spans the box or runs
 * out of it at the foot, so the head stays in. The box does not cut it; what holds the box does.
 * `whole` keeps the whole body in the box, standing on its floor, so forms of any size come out
 * alike.
 */
export function Closeup(props: {
  species: string
  width: number
  height: number
  animate?: boolean
  whole?: boolean
}) {
  const { species, width, height, animate = false, whole = false } = props
  const strip = sprites.species[species]?.se.idle
  if (!strip) return <span className="closeup" style={{ width, height }} />
  const body = sprites.bodies[species] ?? {
    left: 0,
    right: strip.frameWidth,
    top: 0,
    bottom: strip.frameHeight,
  }
  const wide = body.right - body.left
  const tall = body.bottom - body.top
  const drop = whole ? 1 : CLOSEUP_DROP
  const scale = Math.min(CLOSEUP_ART / strip.scale, width / wide, (height * drop) / tall)
  const head = whole ? 0 : height * CLOSEUP_HEAD
  // A drawing that fits whole stands on the box's floor.
  const top =
    tall * scale > height - head + 0.5 ? head - body.top * scale : height - body.bottom * scale
  const left = (width - wide * scale) / 2 - body.left * scale
  return (
    <span className="closeup" style={{ width, height }}>
      <span style={{ left: Math.round(left), top: Math.round(top) }}>
        <Strip strip={strip} scale={scale} motion={animate ? 'loop' : 'still'} />
      </span>
    </span>
  )
}

/** A Digimon's level on its seal, the same wherever a Digimon shows; the affinity colors it. */
export function LevelSeal({ level, className }: { level: number; className?: string }) {
  return (
    <span className={`level-seal numeric${className ? ` ${className}` : ''}`}>
      {fill(texts.ui.team.level, { level: formatNumber(level) })}
    </span>
  )
}

/** A Digimon's grade as the letter on a chamfered crest in the grade's color. */
export function GradeCrest({ grade }: { grade: string }) {
  return (
    <span className="grade-crest numeric" data-grade={grade} title={texts.ui.sheet.grade}>
      {grade}
    </span>
  )
}

/** A Tamer facing the camera, cut from its idle strip; `animate` plays the idle loop. */
export function TamerPortrait(props: { tamer: string; height?: number; animate?: boolean }) {
  const { tamer, height = 72, animate = false } = props
  const strip = sprites.tamers[tamer]?.idle
  if (!strip) return <span className="sprite" style={{ width: height, height }} />
  const scale = Math.min((PORTRAIT_ART * 1.2) / strip.scale, height / strip.frameHeight)
  return <Strip strip={strip} scale={scale} motion={animate ? 'loop' : 'still'} />
}

// What the plate's medal measures inside: a portrait is laid out for it and scaled to any other.
const PORTRAIT_BOX = 72
// A species fills the frame a third past its whole drawing, centred a little above its middle:
// tried on the 64 forms, that keeps every head in and wings or a tail may leave by the edge.
const SPECIES_ZOOM = 1.35
const SPECIES_FOCUS = 0.42
// A Tamer shows from the waist up.
const TAMER_FIT = 0.84
const TAMER_TOP = 0.2

/**
 * An account's portrait in a square of `size` px, for a round frame to cut: a Tamer from the
 * waist up, a species close enough to know it by. `animate` plays the idle loop.
 */
export function PortraitArt(props: {
  portrait: AccountPortrait
  size?: number
  animate?: boolean
}) {
  const { portrait, size = PORTRAIT_BOX, animate = false } = props
  const tamer = portrait.kind === 'tamer'
  const strip = tamer ? sprites.tamers[portrait.id]?.idle : sprites.species[portrait.id]?.se.idle
  if (!strip) return <span className="portrait-art" style={{ width: size, height: size }} />
  const whole = (PORTRAIT_BOX * 0.94) / Math.max(strip.frameWidth, strip.frameHeight)
  const scale = ((tamer ? TAMER_FIT / strip.scale : SPECIES_ZOOM * whole) * size) / PORTRAIT_BOX
  const left = (size - strip.frameWidth * scale) / 2
  const top = tamer ? size * TAMER_TOP : size / 2 - strip.frameHeight * scale * SPECIES_FOCUS
  return (
    <span className="portrait-art" style={{ width: size, height: size }}>
      <span style={{ left: Math.round(left), top: Math.round(top) }}>
        <Strip strip={strip} scale={scale} motion={animate ? 'loop' : 'still'} />
      </span>
    </span>
  )
}

/**
 * A Tamer at the art's own size with its feet on the parent's origin, so the turn and the idle,
 * cut to different boxes, stand on the same spot. It arrives with one full turn, unless the
 * player asked for less motion; key it by the Tamer to play the turn again.
 */
export function TamerFigure(props: { tamer: string }) {
  const strips = sprites.tamers[props.tamer]
  const [turning, setTurning] = useState(
    () => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  )
  // A timer and not animationend: a hidden tab never ends the animation, and the Tamer would
  // stay on the turn's strip.
  useEffect(() => {
    if (!turning || !strips) return
    const timer = setTimeout(() => setTurning(false), (strips.turn.frames / strips.turn.fps) * 1000)
    return () => clearTimeout(timer)
  }, [turning, strips])
  if (!strips) return null
  const strip = turning ? strips.turn : strips.idle
  const scale = 1 / strip.scale
  const style = {
    left: -Math.round(strip.anchor.x * scale),
    top: -Math.round(strip.anchor.y * scale),
  }
  return (
    <span className="tamer-figure" style={style}>
      <Strip strip={strip} scale={scale} motion={turning ? 'once' : 'loop'} />
    </span>
  )
}

function Strip(props: {
  strip: { file: string; frameWidth: number; frameHeight: number; frames: number; fps: number }
  scale: number
  motion: 'still' | 'loop' | 'once'
}) {
  const { strip, scale, motion } = props
  const width = Math.round(strip.frameWidth * scale)
  const height = Math.round(strip.frameHeight * scale)
  const style = {
    width,
    height,
    backgroundImage: `url("${strip.file}")`,
    backgroundSize: `${width * strip.frames}px ${height}px`,
    '--strip-end': `-${width * strip.frames}px`,
    '--strip-steps': strip.frames,
    '--strip-ms': `${Math.round((strip.frames / strip.fps) * 1000)}ms`,
  } as CSSProperties
  const motionClass = { still: '', loop: 'sprite-idle', once: 'sprite-once' }[motion]
  return <span className={`sprite ${motionClass}`} aria-hidden="true" style={style} />
}

const numbers = new Intl.NumberFormat('pt-BR')

/** A whole number with pt-BR grouping. */
export function formatNumber(value: number): string {
  return numbers.format(Math.round(value))
}

/** A map's range of enemy levels (PVE20). */
export function formatLevels(levels: { min: number; max: number }): string {
  return fill(texts.ui.battle.levels, levels)
}

const sizes = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

/** A Digimon's size, with its two decimals when it has them (BAL3): "130,5%". */
export function formatSize(size: number): string {
  return `${sizes.format(size)}%`
}

/**
 * A question that holds an action until the player confirms it, with what the action does in its
 * body.
 */
export function Confirm(props: {
  title: string
  confirm: string
  onConfirm: () => void
  onCancel: () => void
  children: ReactNode
  /** Seconds the confirm button stays locked, counting down on it (J2). */
  lockSeconds?: number
}) {
  const [locked, setLocked] = useState(props.lockSeconds ?? 0)
  useEffect(() => {
    if (locked <= 0) return
    const timer = setTimeout(() => setLocked(locked - 1), 1000)
    return () => clearTimeout(timer)
  }, [locked])
  // It opens under the button that asked, often below the fold on a phone; the safe answer takes
  // the focus so Enter never confirms by accident.
  const box = useRef<HTMLDivElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    cancel.current?.focus({ preventScroll: true })
  }, [])
  return (
    <div className="notice" role="alertdialog" aria-label={props.title} ref={box}>
      <p className="subhead">{props.title}</p>
      {props.children}
      <div className="notice-actions">
        <button className="button" type="button" onClick={props.onCancel} ref={cancel}>
          {texts.ui.confirm.cancel}
        </button>
        <button
          className="button button-primary"
          type="button"
          disabled={locked > 0}
          onClick={props.onConfirm}
        >
          {locked > 0
            ? fill(texts.ui.confirm.wait, { label: props.confirm, seconds: locked })
            : props.confirm}
        </button>
      </div>
    </div>
  )
}

/** A duration as "1 h 20 min", "4 min 05 s" or "12 s". */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  if (hours > 0) return `${hours} h ${String(minutes).padStart(2, '0')} min`
  if (minutes > 0) return `${minutes} min ${String(seconds).padStart(2, '0')} s`
  return `${seconds} s`
}

/** A wait as a clock reads it, for where the words do not fit: `9:18`. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

const COUNT_MS = 700

/**
 * Digits in boxes of one width: the heading face has no tabular figures, so a number counting up
 * or a clock ticking keeps its size and never shoves what follows it.
 */
export function Steady({ text }: { text: string }) {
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

/** A number that ticks up to each new value instead of jumping, unless motion is reduced. */
export function useCountUp(target: number, ms = COUNT_MS): number {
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
      const progress = Math.min(1, (now - started) / ms)
      const next = Math.round(from + (target - from) * (1 - (1 - progress) ** 3))
      current.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, ms])
  return shown
}
