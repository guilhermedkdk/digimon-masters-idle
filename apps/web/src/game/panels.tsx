import { fill, type IconArt, sprites, texts, world } from '@dmi/content'
import {
  BOSS_CYCLE_MS,
  experienceToNext,
  MAX_DIGIMON_LEVEL,
  naturalStats,
  POTIONS,
  type PotionKind,
} from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react'
import type { Api } from '../api'
import { isHunting, type NextAction, type Session } from '../battle/scene'
import {
  ArtIcon,
  Bar,
  formatDuration,
  formatNumber,
  GradeGem,
  Icon,
  type IconName,
  LineArt,
  Panel,
  Portrait,
  TamerPortrait,
} from '../ui'
import type { Open } from './screens'

type Act = (request: () => Promise<GameState>) => Promise<void>

/** A door in the plate's options menu: the rare ones, like the credits and leaving. */
export type PlateOption = { label: string; icon?: IconName; onClick: () => void }

/** The player's plate: the active Tamer, the account level, the bits and the options menu. */
export function TamerPanel({ state, options }: { state: GameState; options: PlateOption[] }) {
  const tamer = state.tamers.find(({ id }) => id === state.account.activeTamer)
  if (!tamer) return null
  const { level, xp } = state.account
  const toNext = experienceToNext(level)
  const ground = sprites.backgrounds[state.farm.map]
  return (
    <section className="panel tamer-panel" aria-label={state.account.nickname}>
      <div className="plate-head">
        <span
          className="tamer-face"
          style={ground ? { backgroundImage: `url("${ground}")` } : undefined}
        >
          <TamerPortrait tamer={tamer.id} height={84} animate />
        </span>
        <div className="plate-id">
          <p className="tamer-nick">{state.account.nickname}</p>
          <p className="plate-tamer">
            {texts.tamers[tamer.id]}{' '}
            <span className="numeric">
              {fill(texts.ui.tamer.level, { level: formatNumber(tamer.level) })}
            </span>
          </p>
        </div>
        <PlateOptions options={options} />
      </div>
      <div className="account-level">
        <span className="level-digivice" aria-hidden="true">
          <ArtIcon name="digivice" size={60} />
          <span className="level-digivice-screen numeric">{formatNumber(level)}</span>
        </span>
        <span className="account-xp">
          <span className="visually-hidden">
            {fill(texts.ui.tamer.account, { level: formatNumber(level) })}
          </span>
          <span className="account-xp-label numeric" aria-hidden="true">
            {fill(texts.ui.tamer.accountProgress, {
              percent: Math.floor((xp / toNext) * 100),
            })}
          </span>
          <Bar value={xp} max={toNext} tone="xp" label={texts.ui.tamer.accountXp} />
        </span>
      </div>
      <Bits value={state.account.bits} />
    </section>
  )
}

// The bits float their last gain above themselves, so new earnings read at a glance.
function Bits({ value }: { value: number }) {
  const last = useRef(value)
  const [gain, setGain] = useState<{ amount: number; key: number } | null>(null)
  useEffect(() => {
    const amount = value - last.current
    last.current = value
    if (amount > 0) setGain((current) => ({ amount, key: (current?.key ?? 0) + 1 }))
  }, [value])
  return (
    <p className="plate-bits">
      <ArtIcon name="bits" size={30} />
      <span className="plate-bits-value numeric">{formatNumber(value)}</span>
      <span className="plate-bits-label">{texts.ui.resources.bits}</span>
      {gain ? (
        <span
          key={gain.key}
          className="plate-bits-gain numeric"
          aria-hidden="true"
          onAnimationEnd={() => setGain(null)}
        >
          +{formatNumber(gain.amount)}
        </span>
      ) : null}
    </p>
  )
}

// The gear on the plate opens the rare doors; a click elsewhere or Escape closes it.
function PlateOptions({ options }: { options: PlateOption[] }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const menuId = useId()
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  return (
    <div className="plate-options" ref={box}>
      <button
        type="button"
        className="plate-options-toggle"
        aria-label={texts.ui.nav.options}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(!open)}
      >
        <ArtIcon name="options" size={30} />
      </button>
      {open ? (
        <ul id={menuId} className="plate-options-menu">
          {options.map((option) => (
            <li key={option.label}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  option.onClick()
                }}
              >
                {option.icon ? <Icon name={option.icon} size={16} /> : null}
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

type Earnings = Session['total']

/** The parts of an earnings line, in the player's words. */
export function earningsParts(entry: Earnings): { key: string; text: string }[] {
  // A line where only a boss fell leaves out its "0 victories".
  const parts = [
    ...(entry.victories > 0 || entry.bossVictories === 0
      ? [
          {
            key: 'victories',
            text: fill(entry.victories === 1 ? texts.ui.log.victory : texts.ui.log.victories, {
              count: formatNumber(entry.victories),
            }),
          },
        ]
      : []),
    ...(entry.bossVictories > 0
      ? [
          {
            key: 'bosses',
            text: fill(entry.bossVictories === 1 ? texts.ui.log.boss : texts.ui.log.bosses, {
              count: formatNumber(entry.bossVictories),
            }),
          },
        ]
      : []),
    { key: 'bits', text: `${formatNumber(entry.bits)} ${texts.ui.resources.bits.toLowerCase()}` },
    ...Object.entries(entry.dna).map(([line, amount]) => ({
      key: `dna-${line}`,
      text: `${formatNumber(amount)} ${fill(texts.ui.resources.lineDna, { species: texts.species[line] ?? '' })}`,
    })),
    ...Object.entries(entry.chips).map(([chip, count]) => ({
      key: `chip-${chip}`,
      text: `${count}× ${texts.chips[chip]}`,
    })),
  ]
  if (entry.protections > 0) {
    parts.push({
      key: 'protections',
      text: `${entry.protections}× ${texts.ui.resources.protections}`,
    })
  }
  return parts
}

const COUNT_MS = 700

function blend(from: Earnings, to: Earnings, progress: number): Earnings {
  const mix = (a: number, b: number) => Math.round(a + (b - a) * progress)
  const mixAll = (a: Record<string, number>, b: Record<string, number>) =>
    Object.fromEntries(Object.entries(b).map(([key, value]) => [key, mix(a[key] ?? 0, value)]))
  return {
    victories: mix(from.victories, to.victories),
    bossVictories: mix(from.bossVictories, to.bossVictories),
    bossDefeats: mix(from.bossDefeats, to.bossDefeats),
    bits: mix(from.bits, to.bits),
    protections: mix(from.protections, to.protections),
    dna: mixAll(from.dna, to.dna),
    chips: mixAll(from.chips, to.chips),
  }
}

// The session total ticks up to each new value instead of jumping, unless motion is reduced.
function useCountUp(target: Earnings): Earnings {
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
      const next = blend(from, target, 1 - (1 - progress) ** 3)
      current.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target])
  return shown
}

/** The session total in the top bar: lit in gold until the player reads the log it opens. */
export function SessionEarnings(props: { session: Session; onOpen: Open }) {
  const { session, onOpen } = props
  const total = useCountUp(session.total)
  const unseen = session.entries.some((entry) => !entry.seen)
  const dna = Object.values(total.dna).reduce((sum, amount) => sum + amount, 0)
  const rest = earningsParts(total).filter(({ key }) => key !== 'bits' && !key.startsWith('dna-'))
  return (
    <button
      type="button"
      className={`earnings ${unseen ? 'earnings-unseen' : ''}`}
      aria-label={texts.ui.log.open}
      onClick={() => onOpen('log')}
    >
      <ArtIcon name="log" size={36} />
      <span className="earnings-text">
        <span className="earnings-main numeric">
          +{formatNumber(total.bits)} {texts.ui.resources.bits.toLowerCase()}
          {dna > 0 ? ` · +${formatNumber(dna)} ${texts.ui.resources.dna}` : ''}
        </span>
        <span className="earnings-sub">
          {rest.map(({ text }) => text).join(' · ')} {texts.ui.log.session}
        </span>
      </span>
    </button>
  )
}

/** The farm log's entries, newest first, each lit until the player closes the log. */
export function FarmLogBody({ session, onSeen }: { session: Session; onSeen: () => void }) {
  // Closing the log is what marks the entries seen, so they stay lit while it is open.
  useEffect(() => onSeen, [onSeen])
  return (
    <div className="log-body" role="log">
      <p className="log-total-line numeric">
        {earningsParts(session.total).map((part) => (
          <span key={part.key}>{part.text}</span>
        ))}
        {session.total.bossDefeats > 0 ? (
          <span className="error">
            {fill(
              session.total.bossDefeats === 1
                ? texts.ui.log.bossDefeatsTotal
                : texts.ui.log.bossDefeatsTotalPlural,
              { count: formatNumber(session.total.bossDefeats) },
            )}
          </span>
        ) : null}
        <span className="log-scope">{texts.ui.log.session}</span>
      </p>
      {session.entries.length ? (
        <ul className="log-entries">
          {session.entries.map((entry) => (
            <li key={entry.id} className={entry.seen ? '' : 'log-new'}>
              <span className="log-label">
                {entry.away ? texts.ui.log.away : new Date(entry.at).toLocaleTimeString('pt-BR')}
              </span>
              <span className="log-earned">
                {entry.defeated ? <span className="error">{texts.ui.log.defeated}. </span> : null}
                {entry.bossDefeats > 0 ? (
                  <span className="error">
                    {entry.bossDefeats === 1
                      ? texts.ui.log.bossDefeat
                      : fill(texts.ui.log.bossDefeats, {
                          count: formatNumber(entry.bossDefeats),
                        })}
                    .{' '}
                  </span>
                ) : null}
                {entry.hatched.map((species) => (
                  <span key={species} className="lit">
                    {fill(texts.ui.log.hatched, { species: texts.species[species] ?? species })}.{' '}
                  </span>
                ))}
                {entry.eggs.length ? (
                  <span className="lit">
                    {entry.eggs
                      .map((egg) =>
                        fill(texts.ui.log.egg, {
                          grade: egg.grade,
                          species: texts.species[egg.line] ?? egg.line,
                        }),
                      )
                      .join('. ')}
                    .{' '}
                  </span>
                ) : null}
                {entry.victories > 0 || entry.bossVictories > 0
                  ? earningsParts(entry)
                      .map((part) => part.text)
                      .join(' · ')
                  : null}
                {entry.offlineMs > 0 ? (
                  <span className="muted">
                    {' '}
                    ({fill(texts.ui.log.offline, { time: formatDuration(entry.offlineMs) })})
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{texts.ui.log.empty}</p>
      )}
    </div>
  )
}

export function IncubatorPanel(props: { state: GameState; now: number; onOpen: Open }) {
  const { state, now, onOpen } = props
  const incubator = state.incubator
  return (
    <Panel title={texts.ui.incubator.title} className="incubator-panel">
      {incubator ? (
        <div className="incubator-slot">
          <span className="incubator-egg">
            <LineArt kind="eggs" line={incubator.line} size={104} />
          </span>
          <GradeGem grade={incubator.grade} upgrade={incubator.upgrade} />
        </div>
      ) : (
        <button
          type="button"
          className="incubator-slot incubator-vacant"
          aria-label={texts.ui.nav.eggs}
          onClick={() => onOpen('eggs')}
        >
          <ArtIcon name="egg" size={64} />
        </button>
      )}
      {incubator ? (
        // The egg hatches by itself on the next request after its time (INV12).
        <div className="incubator-status">
          <p className="incubator-left">
            <span className="incubator-line">{texts.species[incubator.line]}</span>
            <span className="numeric">
              {now >= incubator.readyAt
                ? texts.ui.incubator.hatching
                : fill(texts.ui.incubator.left, { time: formatDuration(incubator.readyAt - now) })}
            </span>
          </p>
          <Bar
            value={Math.min(now, incubator.readyAt) - incubator.startedAt}
            max={incubator.readyAt - incubator.startedAt}
            tone="progress"
            label={texts.ui.incubator.title}
          />
        </div>
      ) : (
        <p className="incubator-empty muted">{texts.ui.incubator.empty}</p>
      )}
    </Panel>
  )
}

const POTION_KINDS = (Object.keys(POTIONS) as PotionKind[]).reverse()

const POTION_ICONS: Record<PotionKind, IconArt> = {
  small: 'potion',
  medium: 'potion-medium',
  large: 'potion-large',
  superior: 'potion-superior',
  ultimate: 'potion-ultimate',
}

const healText = (kind: PotionKind) => {
  const { heal, share } = POTIONS[kind]
  return share > 0
    ? fill(texts.ui.potions.healShare, { share: share * 100 })
    : fill(texts.ui.potions.heal, { hp: formatNumber(heal) })
}

const MAX_BUY = 999

/**
 * The automatic potion and the potion shop. The potion runs up to an HP threshold in steps of ten
 * (ECO9); the team drinks the largest potion it holds (ECO10), so no kind is picked for it. The
 * shop sells one kind at a time, in any quantity the bits cover.
 */
export function PotionsControl(props: { state: GameState; act: Act; api: Api }) {
  const { state, act, api } = props
  const [threshold, setThreshold] = useState(state.account.potionThreshold)
  const [kind, setKind] = useState<PotionKind>('small')
  const [quantity, setQuantity] = useState(1)
  const [bought, setBought] = useState<{ text: string; key: number } | null>(null)
  const sliderId = useId()
  useEffect(() => setThreshold(state.account.potionThreshold), [state.account.potionThreshold])
  const save = () => {
    if (threshold !== state.account.potionThreshold) void act(() => api.setPotions({ threshold }))
  }
  const name = texts.ui.potions.names[kind]
  const total = POTIONS[kind].price * quantity
  const setCount = (count: number) =>
    setQuantity(Math.max(1, Math.min(MAX_BUY, Math.floor(count) || 1)))
  const buy = async () => {
    await act(() => api.buyPotions(kind, quantity))
    setBought((current) => ({
      text: fill(texts.ui.potions.bought, { count: formatNumber(quantity), potion: name }),
      key: (current?.key ?? 0) + 1,
    }))
  }
  return (
    <section className="screen-block" aria-label={texts.ui.potions.title}>
      <div className="potion-room">
        <div className="potion-main">
          <div className="screen-block-head">
            <h3 className="screen-block-title">{texts.ui.potions.title}</h3>
          </div>
          <div className="potion-auto" data-off={!state.account.autoPotion}>
            <span className="potion-auto-art">
              <ArtIcon name="auto" size={44} />
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={state.account.autoPotion}
                onChange={(event) => act(() => api.setPotions({ auto: event.target.checked }))}
              />
              <span>{texts.ui.potions.auto}</span>
            </label>
            <div className="potion-threshold">
              <label htmlFor={sliderId} className="numeric">
                {fill(texts.ui.potions.threshold, { value: threshold })}
              </label>
              <input
                id={sliderId}
                className="threshold-range"
                style={{ '--value': `${threshold}%` } as CSSProperties}
                type="range"
                min={0}
                max={100}
                step={10}
                value={threshold}
                disabled={!state.account.autoPotion}
                onChange={(event) => setThreshold(Number(event.target.value))}
                onPointerUp={save}
                onKeyUp={save}
              />
            </div>
          </div>
          <ul className="potion-shelf">
            {POTION_KINDS.map((each) => (
              <li key={each}>
                <button
                  type="button"
                  className="potion-tile"
                  aria-pressed={each === kind}
                  onClick={() => setKind(each)}
                >
                  <span className="potion-art">
                    <ArtIcon name={POTION_ICONS[each]} size={52} />
                    <span className="potion-stock numeric" aria-hidden="true">
                      {formatNumber(state.inventory.potions[each])}
                    </span>
                  </span>
                  <span className="visually-hidden">{texts.ui.potions.names[each]}</span>{' '}
                  <span className="visually-hidden">
                    {fill(texts.ui.potions.stock, {
                      count: formatNumber(state.inventory.potions[each]),
                    })}
                  </span>
                  <span className="potion-heal numeric">{healText(each)}</span>
                  <span className="potion-price numeric">
                    <ArtIcon name="bits" size={16} />
                    {formatNumber(POTIONS[each].price)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <article className="potion-panel" aria-label={name}>
          <header className="potion-panel-head">
            <ArtIcon name={POTION_ICONS[kind]} size={40} />
            <span className="potion-panel-name">{name}</span>
            <span className="potion-panel-stock">
              <span className="numeric">{formatNumber(state.inventory.potions[kind])}</span>
              <span className="muted">{texts.ui.potions.inStock}</span>
            </span>
          </header>
          <div className="potion-buy">
            <p className="potion-buy-line numeric">
              <span className="potion-buy-heal">{healText(kind)}</span>
              <span className="potion-buy-price">
                <ArtIcon name="bits" size={20} />
                {fill(texts.ui.potions.price, { price: formatNumber(POTIONS[kind].price) })}
              </span>
            </p>
            <span className="stepper">
              <button
                type="button"
                className="button button-small"
                aria-label={texts.ui.potions.less}
                disabled={quantity <= 1}
                onClick={() => setCount(quantity - 1)}
              >
                −
              </button>
              <input
                type="number"
                className="numeric"
                aria-label={texts.ui.potions.quantity}
                min={1}
                max={MAX_BUY}
                value={quantity}
                onChange={(event) => setCount(Number(event.target.value))}
              />
              <button
                type="button"
                className="button button-small"
                aria-label={texts.ui.potions.more}
                onClick={() => setCount(quantity + 1)}
              >
                +
              </button>
              <button
                type="button"
                className="button button-small"
                aria-label={texts.ui.potions.moreTen}
                onClick={() => setCount(quantity + 10)}
              >
                +10
              </button>
            </span>
            <button
              type="button"
              className="button button-primary"
              aria-label={fill(texts.ui.potions.buyKind, { count: quantity, potion: name })}
              disabled={state.account.bits < total}
              onClick={buy}
            >
              {fill(texts.ui.potions.buy, { price: formatNumber(total) })}
            </button>
            {bought ? (
              <p key={bought.key} className="potion-bought" role="status">
                {bought.text}
              </p>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  )
}

/** How much online farm the map's boss still needs (HUNT5); opens the boss screen (INV17). */
export function BossClock(props: { clockMs: number; onOpen: () => void }) {
  const left = BOSS_CYCLE_MS - props.clockMs
  return (
    <button className="chip boss-clock numeric" type="button" onClick={props.onOpen}>
      <ArtIcon name="boss" size={20} />
      {left > 0
        ? fill(texts.ui.bossScreen.clock, { time: formatDuration(left) })
        : texts.ui.bossScreen.clockReady}
    </button>
  )
}

/** The one thing worth doing now, over the battle; nothing shows while the farm just runs. */
export function NextCallout(props: { action: NextAction; onOpen: Open }) {
  const { action, onOpen } = props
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
    if (action.kind === 'resume') onOpen('maps')
    else onOpen('eggs')
  }
  return (
    <div className="next-callout" role="status">
      <span>{message}</span>
      <button className="button button-primary button-small" type="button" onClick={go}>
        {texts.ui.next.go}
      </button>
    </div>
  )
}

/**
 * A Digimon in the painted frame of its affinity: level, portrait, HP and XP in the window, name
 * and attributes on the panel below. The fan wraps it in a button; the sheet shows it as is.
 */
export function DigimonFace({ digimon }: { digimon: DigimonView }) {
  const species = world.species[digimon.species]
  const stats = species
    ? naturalStats({ ...species, level: digimon.level, size: digimon.size })
    : null
  const name = texts.species[digimon.species] ?? digimon.species
  const fallen = digimon.hp === 0
  const toNext = experienceToNext(digimon.level)
  const capped = digimon.level >= MAX_DIGIMON_LEVEL
  return (
    <>
      <span className="member-window">
        <span className="member-level numeric">
          {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })}
        </span>
        <span className="member-art">
          <Portrait species={digimon.species} height={104} animate={!fallen} />
        </span>
        <span className="member-meters">
          <span className="member-meter">
            <span className="member-meter-label">{texts.ui.collection.statNames.hp}</span>
            <Bar
              value={digimon.hp}
              max={digimon.maxHp}
              label={fill(texts.ui.team.hp, { species: name })}
            />
            <span className="numeric">
              {fallen
                ? texts.ui.team.fallen
                : `${formatNumber(digimon.hp)}/${formatNumber(digimon.maxHp)}`}
            </span>
          </span>
          <span className="member-meter">
            <span className="member-meter-label">{texts.ui.tamer.xp}</span>
            <Bar
              value={capped ? toNext : digimon.xp}
              max={toNext}
              tone="xp"
              label={fill(texts.ui.team.xp, { species: name })}
            />
            <span className="numeric">
              {capped ? texts.ui.team.maxLevel : `${Math.floor((digimon.xp / toNext) * 100)}%`}
            </span>
          </span>
        </span>
      </span>
      <img
        className="member-frame"
        src={`/frames/${species?.affinity ?? 'free'}.webp`}
        alt=""
        draggable={false}
      />
      <span className="member-panel">
        <span className="member-name">{name}</span>
        {stats ? (
          <span className="member-stats">
            {(['atk', 'ski', 'def'] as const).map((stat) => (
              <span key={stat}>
                {texts.ui.collection.statNames[stat]}
                <span className="numeric">{formatNumber(stats[stat])}</span>
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </>
  )
}

// The frame of a Digimon tells its affinity at a glance.
function affinityOf(digimon: Pick<DigimonView, 'species'>) {
  return world.species[digimon.species]?.affinity ?? 'free'
}

function TeamMember({ digimon, onOpen }: { digimon: DigimonView; onOpen: Open }) {
  const name = texts.species[digimon.species] ?? digimon.species
  return (
    <button
      type="button"
      className={`member ${digimon.hp === 0 ? 'member-fallen' : ''}`}
      data-affinity={affinityOf(digimon)}
      aria-label={fill(texts.ui.dock.open, { species: name })}
      onClick={() => onOpen('team', digimon.id)}
    >
      <DigimonFace digimon={digimon} />
    </button>
  )
}

/**
 * The team in play, fanned in front of the player; a Digimon opens the team panel on its sheet.
 * Editar sets the skill order, Trocar swaps who plays; both wait while a Hunt runs (HUNT10).
 */
export function TeamDock({ state, onOpen }: { state: GameState; onOpen: Open }) {
  const titleId = useId()
  const locked = isHunting(state)
  const slots = [0, 1, 2].map((index) => {
    const id = state.farm.team[index]
    return id ? state.digimon.find((each) => each.id === id) : undefined
  })
  return (
    <section className="dock" aria-labelledby={titleId}>
      <h2 className="visually-hidden" id={titleId}>
        {texts.ui.team.title}
      </h2>
      <ol className="fan">
        {slots.map((digimon, index) => (
          <li
            key={digimon?.id ?? `vacant-${index}`}
            className="fan-slot"
            style={{ '--slot': index } as CSSProperties}
          >
            {digimon ? (
              <TeamMember digimon={digimon} onOpen={onOpen} />
            ) : (
              <button
                type="button"
                className="member member-vacant"
                aria-label={texts.ui.dock.vacant}
                disabled={locked}
                onClick={() => onOpen('swap')}
              >
                <span>{texts.ui.team.empty}</span>
              </button>
            )}
          </li>
        ))}
      </ol>
      <div className="dock-side">
        <div className="dock-actions">
          <button
            type="button"
            className="button dock-action"
            disabled={locked}
            title={locked ? texts.ui.huntsScreen.lockedNote : undefined}
            onClick={() => onOpen('order')}
          >
            <ArtIcon name="edit" size={36} />
            {texts.ui.dock.edit}
          </button>
          <button
            type="button"
            className="button dock-action"
            disabled={locked}
            title={locked ? texts.ui.huntsScreen.lockedNote : undefined}
            onClick={() => onOpen('swap')}
          >
            <ArtIcon name="swap" size={36} />
            {texts.ui.dock.swap}
          </button>
        </div>
      </div>
    </section>
  )
}

/** The right column, held for the chat that comes after the alpha. */
export function ChatPanel() {
  return (
    <section className="panel chat-panel" aria-label={texts.ui.chat.title}>
      <header className="chat-head">
        <ArtIcon name="chat" size={36} />
        <h2>{texts.ui.chat.title}</h2>
        <span className="chat-soon">{texts.ui.chat.soon}</span>
      </header>
      <p className="chat-hint">{texts.ui.chat.hint}</p>
    </section>
  )
}
