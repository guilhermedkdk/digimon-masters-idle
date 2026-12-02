import { type IconArt, sprites } from '@dmi/content'
import arrowLeft from 'pixelarticons/svg/arrow-left.svg?url'
import close from 'pixelarticons/svg/close.svg?url'
import login from 'pixelarticons/svg/login.svg?url'
import logout from 'pixelarticons/svg/logout.svg?url'
import { type CSSProperties, type ReactNode, useId } from 'react'

const ICONS = {
  back: arrowLeft,
  close,
  login,
  logout,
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

/**
 * A species facing the camera, cut from its idle strip. `height` is the box it fits in; small
 * Digimon keep their size relative to the big ones up to that box. `animate` plays the idle loop.
 */
export function Portrait(props: { species: string; height?: number; animate?: boolean }) {
  const { species, height = 56, animate = false } = props
  const strip = sprites.species[species]?.se.idle
  if (!strip) return <span className="sprite" style={{ width: height, height }} />
  const scale = Math.min(1, height / strip.frameHeight)
  return <Strip strip={strip} scale={scale} animate={animate} />
}

/** A Tamer facing the camera, cut from its idle strip. */
export function TamerPortrait({ tamer, height = 72 }: { tamer: string; height?: number }) {
  const strip = sprites.tamers[tamer]
  if (!strip) return <span className="sprite" style={{ width: height, height }} />
  const scale = Math.min(1.2, height / strip.frameHeight)
  return <Strip strip={strip} scale={scale} animate={false} />
}

function Strip(props: {
  strip: { file: string; frameWidth: number; frameHeight: number; frames: number; fps: number }
  scale: number
  animate: boolean
}) {
  const { strip, scale, animate } = props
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
  return (
    <span className={`sprite ${animate ? 'sprite-idle' : ''}`} aria-hidden="true" style={style} />
  )
}

const numbers = new Intl.NumberFormat('pt-BR')

/** A whole number with pt-BR grouping. */
export function formatNumber(value: number): string {
  return numbers.format(Math.round(value))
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
