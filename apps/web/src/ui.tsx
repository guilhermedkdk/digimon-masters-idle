import { sprites } from '@dmi/content'
import arrowLeft from 'pixelarticons/svg/arrow-left.svg?url'
import bookOpen from 'pixelarticons/svg/book-open.svg?url'
import coins from 'pixelarticons/svg/coins.svg?url'
import gift from 'pixelarticons/svg/gift.svg?url'
import heart from 'pixelarticons/svg/heart.svg?url'
import home from 'pixelarticons/svg/home.svg?url'
import infoBox from 'pixelarticons/svg/info-box.svg?url'
import login from 'pixelarticons/svg/login.svg?url'
import logout from 'pixelarticons/svg/logout.svg?url'
import map from 'pixelarticons/svg/map.svg?url'
import reload from 'pixelarticons/svg/reload.svg?url'
import shield from 'pixelarticons/svg/shield.svg?url'
import sword from 'pixelarticons/svg/sword.svg?url'
import trophy from 'pixelarticons/svg/trophy.svg?url'
import user from 'pixelarticons/svg/user.svg?url'
import users from 'pixelarticons/svg/users.svg?url'
import zap from 'pixelarticons/svg/zap.svg?url'
import { type CSSProperties, type ReactNode, useId } from 'react'

const ICONS = {
  back: arrowLeft,
  collection: bookOpen,
  bits: coins,
  egg: gift,
  potion: heart,
  hub: home,
  credits: infoBox,
  login,
  logout,
  maps: map,
  reload,
  protection: shield,
  boss: sword,
  trophy,
  tamer: user,
  team: users,
  energy: zap,
} as const

export type IconName = keyof typeof ICONS

/** A pixel icon from pixelarticons, drawn in the current text color. */
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const style = { '--icon': `url("${ICONS[name]}")`, width: size, height: size } as CSSProperties
  return <span className="icon" style={style} aria-hidden="true" />
}

/** A Digivice screen: the neon frame with its magenta title tab. */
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

/** A segmented bar; `tone` picks the fill color. */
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
        ? 'var(--cyan)'
        : ratio < 0.3
          ? 'var(--hp-low)'
          : 'var(--hp)'
  return (
    <div className="bar">
      <meter
        className="visually-hidden"
        aria-label={props.label}
        min={0}
        max={props.max}
        value={props.value}
      />
      <span style={{ width: `${ratio * 100}%`, '--fill': fill } as CSSProperties} />
    </div>
  )
}

/**
 * The first idle frame of a species, facing the camera, cut from its sprite strip. `height` is
 * the box it fits in; small Digimon keep their size relative to the big ones up to that box.
 */
export function Portrait({ species, height = 56 }: { species: string; height?: number }) {
  const strip = sprites.species[species]?.se.idle
  if (!strip) return <span className="sprite" style={{ width: height, height }} />
  const scale = Math.min(1, height / strip.frameHeight)
  return (
    <span
      className="sprite"
      aria-hidden="true"
      style={{
        width: Math.round(strip.frameWidth * scale),
        height: Math.round(strip.frameHeight * scale),
        backgroundImage: `url("${strip.file}")`,
        backgroundSize: `${Math.round(strip.frameWidth * strip.frames * scale)}px ${Math.round(strip.frameHeight * scale)}px`,
        backgroundPosition: '0 0',
      }}
    />
  )
}

/** The first idle frame of a Tamer. */
export function TamerPortrait({ tamer, height = 72 }: { tamer: string; height?: number }) {
  const strip = sprites.tamers[tamer]
  if (!strip) return <span className="sprite" style={{ width: height, height }} />
  const scale = Math.min(1.2, height / strip.frameHeight)
  return (
    <span
      className="sprite"
      aria-hidden="true"
      style={{
        width: Math.round(strip.frameWidth * scale),
        height: Math.round(strip.frameHeight * scale),
        backgroundImage: `url("${strip.file}")`,
        backgroundSize: `${Math.round(strip.frameWidth * strip.frames * scale)}px ${Math.round(strip.frameHeight * scale)}px`,
      }}
    />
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
