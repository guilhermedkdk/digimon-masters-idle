import { fill, texts, world } from '@dmi/content'
import { BOSS_CYCLE_MS, experienceToNext, naturalStats, POTIONS, type PotionKind } from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react'
import type { Api } from '../api'
import type { NextAction, Session } from '../battle/scene'
import {
  ArtIcon,
  Bar,
  formatDuration,
  formatNumber,
  Icon,
  Panel,
  Portrait,
  TamerPortrait,
} from '../ui'
import type { Open } from './screens'

type Act = (request: () => Promise<GameState>) => Promise<void>

export function TamerPanel({ state }: { state: GameState }) {
  const tamer = state.tamers.find(({ id }) => id === state.account.activeTamer)
  if (!tamer) return null
  return (
    <section className="panel tamer-panel" aria-label={state.account.nickname}>
      <span className="tamer-face">
        <TamerPortrait tamer={tamer.id} height={76} />
      </span>
      <div className="tamer-info">
        <p className="tamer-nick">{state.account.nickname}</p>
        <p className="tamer-name">
          {texts.tamers[tamer.id]} ·{' '}
          <span className="numeric">
            {fill(texts.ui.tamer.level, { level: formatNumber(tamer.level) })}
          </span>
        </p>
        <Bar
          value={tamer.xp}
          max={experienceToNext(tamer.level)}
          tone="xp"
          label={texts.ui.tamer.xp}
        />
        <p className="tamer-account muted small numeric">
          {fill(texts.ui.tamer.account, { level: formatNumber(state.account.level) })}
        </p>
      </div>
    </section>
  )
}

/** The counters the player checks at a glance: bits, potions and egg protections. */
export function ResourceBar({ state }: { state: GameState }) {
  const items = [
    { key: 'bits', icon: 'bits', label: texts.ui.resources.bits, value: state.account.bits },
    {
      key: 'potions',
      icon: 'potion',
      label: texts.ui.resources.potions,
      value: Object.values(state.inventory.potions).reduce((sum, count) => sum + count, 0),
    },
    {
      key: 'protections',
      icon: 'protection',
      label: texts.ui.resources.protections,
      value: state.inventory.protections,
    },
  ] as const
  return (
    <section className="resource-bar" aria-label={texts.ui.resources.title}>
      {items.map((item) => (
        <p key={item.key} className="resource">
          <ArtIcon name={item.icon} size={36} />
          <span className="resource-label">{item.label}</span>
          <span className="resource-value numeric">{formatNumber(item.value)}</span>
        </p>
      ))}
    </section>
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
          <Portrait species={incubator.line} height={72} />
          <span className="grade numeric">
            {incubator.grade}
            {incubator.upgrade > 0 ? ` +${incubator.upgrade}` : ''}
          </span>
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
          <p className="incubator-left numeric">
            {now >= incubator.readyAt
              ? texts.ui.incubator.hatching
              : fill(texts.ui.incubator.left, { time: formatDuration(incubator.readyAt - now) })}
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

const POTION_KINDS = Object.keys(POTIONS) as PotionKind[]

const healText = (kind: PotionKind) => {
  const { heal, share } = POTIONS[kind]
  return share > 0
    ? fill(texts.ui.potions.healShare, { share: share * 100 })
    : fill(texts.ui.potions.heal, { hp: formatNumber(heal) })
}

/**
 * The automatic potion: whether it runs and the HP it drinks up to, in steps of ten (ECO9). The
 * team drinks the largest potion it holds (ECO10), so each kind only shows its stock and its shop.
 */
export function PotionsControl(props: { state: GameState; act: Act; api: Api }) {
  const { state, act, api } = props
  const [threshold, setThreshold] = useState(state.account.potionThreshold)
  const sliderId = useId()
  useEffect(() => setThreshold(state.account.potionThreshold), [state.account.potionThreshold])
  const save = () => {
    if (threshold !== state.account.potionThreshold) void act(() => api.setPotions({ threshold }))
  }
  return (
    <section className="potions" aria-label={texts.ui.potions.title}>
      <label className="potion-auto">
        <input
          type="checkbox"
          checked={state.account.autoPotion}
          onChange={(event) => act(() => api.setPotions({ auto: event.target.checked }))}
        />
        <span>{texts.ui.potions.auto}</span>
      </label>
      <label className="potion-threshold" htmlFor={sliderId}>
        <ArtIcon name="potion" size={28} />
        <span>{fill(texts.ui.potions.threshold, { value: threshold })}</span>
      </label>
      <input
        id={sliderId}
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
      <p className="muted small">{texts.ui.potions.order}</p>
      <ul className="potion-kinds">
        {POTION_KINDS.map((kind) => {
          const { price } = POTIONS[kind]
          const name = texts.ui.potions.names[kind]
          return (
            <li key={kind} className="potion-kind">
              <span className="potion-kind-name">{name}</span>
              <span className="muted small numeric">
                {healText(kind)} ·{' '}
                {fill(texts.ui.potions.stock, {
                  count: formatNumber(state.inventory.potions[kind]),
                })}{' '}
                · {fill(texts.ui.potions.price, { price })}
              </span>
              <span className="potion-buy">
                {[1, 10].map((quantity) => (
                  <button
                    key={quantity}
                    className="button button-small"
                    type="button"
                    aria-label={fill(texts.ui.potions.buyKind, { count: quantity, potion: name })}
                    disabled={state.account.bits < price * quantity}
                    onClick={() => act(() => api.buyPotions(kind, quantity))}
                  >
                    +{quantity}
                  </button>
                ))}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** The one thing worth doing now, over the battle; nothing shows while the farm just runs. */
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
              value={digimon.xp}
              max={toNext}
              tone="xp"
              label={fill(texts.ui.team.xp, { species: name })}
            />
            <span className="numeric">{Math.floor((digimon.xp / toNext) * 100)}%</span>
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
 * Editar sets the skill order, Trocar swaps who plays.
 */
export function TeamDock({ state, onOpen }: { state: GameState; onOpen: Open }) {
  const titleId = useId()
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
          <button type="button" className="button dock-action" onClick={() => onOpen('order')}>
            <ArtIcon name="edit" size={36} />
            {texts.ui.dock.edit}
          </button>
          <button type="button" className="button dock-action" onClick={() => onOpen('swap')}>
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

/** A text action in the top bar, for the rare doors: credits and leaving. */
export function TopLink(props: { label: string; icon?: 'logout'; onClick: () => void }) {
  return (
    <button type="button" className="top-link" onClick={props.onClick}>
      {props.icon ? <Icon name={props.icon} size={16} /> : null}
      {props.label}
    </button>
  )
}
