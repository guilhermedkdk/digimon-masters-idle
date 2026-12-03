import { fill, texts } from '@dmi/content'
import { DATA_PER_EXCHANGE, experienceToNext, POTION_PRICE } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import { useEffect, useRef, useState } from 'react'
import type { Api } from '../api'
import type { NextAction, Session } from '../battle/scene'
import { Bar, formatDuration, formatNumber, Icon, Panel, Portrait, TamerPortrait } from '../ui'
import type { ScreenId } from './screens'

type Act = (request: () => Promise<GameState>) => Promise<void>

export function TamerPanel({ state }: { state: GameState }) {
  const tamer = state.tamers.find(({ id }) => id === state.account.activeTamer)
  if (!tamer) return null
  return (
    <Panel className="tamer-panel">
      <div className="tamer-card">
        <TamerPortrait tamer={tamer.id} height={84} />
        <div className="tamer-info">
          <p className="tamer-nick">{state.account.nickname}</p>
          <p className="tamer-name">
            {texts.tamers[tamer.id]}{' '}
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
        </div>
      </div>
    </Panel>
  )
}

export function ResourcesPanel({ state }: { state: GameState }) {
  const lines = Object.entries(state.data)
  const items = [
    ...Object.entries(state.inventory.chips).map(([chip, count]) => ({
      key: chip,
      name: texts.chips[chip] ?? chip,
      count,
    })),
    ...Object.entries(state.inventory.upgradeItems).map(([line, count]) => ({
      key: `upgrade-${line}`,
      name: fill(texts.ui.resources.upgradeItem, { line: texts.species[line] ?? line }),
      count,
    })),
  ].filter(({ count }) => count > 0)
  return (
    <Panel title={texts.ui.resources.title} className="resources-panel">
      <dl className="resources">
        <div>
          <dt>
            <Icon name="bits" /> {texts.ui.resources.bits}
          </dt>
          <dd className="numeric">{formatNumber(state.account.bits)}</dd>
        </div>
        <div>
          <dt>
            <Icon name="potion" /> {texts.ui.resources.potions}
          </dt>
          <dd className="numeric">{formatNumber(state.inventory.potions)}</dd>
        </div>
        <div>
          <dt>
            <Icon name="protection" /> {texts.ui.resources.protections}
          </dt>
          <dd className="numeric">{formatNumber(state.inventory.protections)}</dd>
        </div>
      </dl>
      <h3 className="subhead">{texts.ui.resources.data}</h3>
      {lines.length ? (
        <ul className="data-lines">
          {lines.map(([line, amount]) => (
            <li key={line} className={amount >= DATA_PER_EXCHANGE ? 'data-ready' : ''}>
              <Portrait species={line} height={28} />
              <span>{texts.species[line]}</span>
              <span className="numeric">{formatNumber(amount)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{texts.ui.resources.noData}</p>
      )}
      {items.length ? (
        <>
          <h3 className="subhead">{texts.ui.resources.items}</h3>
          <ul className="item-lines">
            {items.map(({ key, name, count }) => (
              <li key={key}>
                <span>{name}</span>
                <span className="numeric">{formatNumber(count)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Panel>
  )
}

/** The phone's glance under the battle: team HP, bits and Data, which the side columns hold on a PC. */
export function PhoneStrip({ state }: { state: GameState }) {
  const team = state.farm.team.flatMap((id) => {
    const digimon = state.digimon.find((each) => each.id === id)
    return digimon ? [digimon] : []
  })
  return (
    <section className="panel phone-strip" aria-label={texts.ui.team.summary}>
      <ul className="strip-team">
        {team.map((digimon) => (
          <li key={digimon.id} className={digimon.hp === 0 ? 'fallen' : ''}>
            <Portrait species={digimon.species} height={32} />
            <Bar
              value={digimon.hp}
              max={digimon.maxHp}
              label={fill(texts.ui.team.hp, { species: texts.species[digimon.species] ?? '' })}
            />
          </li>
        ))}
      </ul>
      <p className="strip-resources numeric">
        <span>
          <Icon name="bits" />
          <span className="visually-hidden">{texts.ui.resources.bits}</span>{' '}
          {formatNumber(state.account.bits)}
        </span>
        {Object.entries(state.data).map(([line, amount]) => (
          <span key={line}>
            <Portrait species={line} height={20} />
            <span className="visually-hidden">
              {fill(texts.ui.resources.lineData, { species: texts.species[line] ?? '' })}
            </span>{' '}
            {formatNumber(amount)}
          </span>
        ))}
      </p>
    </section>
  )
}

export function TeamPanel({ state }: { state: GameState }) {
  const slots = [0, 1, 2].map((index) => {
    const id = state.farm.team[index]
    return id ? state.digimon.find((each) => each.id === id) : undefined
  })
  return (
    <Panel title={texts.ui.team.title} className="team-panel">
      <ol className="team-slots">
        {slots.map((digimon, index) => (
          <li key={digimon?.id ?? `empty-${index}`} className={digimon?.hp === 0 ? 'fallen' : ''}>
            {digimon ? (
              <>
                <Portrait species={digimon.species} height={48} />
                <div className="team-info">
                  <p>
                    <span className="team-name">{texts.species[digimon.species]}</span>{' '}
                    <span className="numeric muted">
                      {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })}
                    </span>
                  </p>
                  <Bar
                    value={digimon.hp}
                    max={digimon.maxHp}
                    label={fill(texts.ui.team.hp, {
                      species: texts.species[digimon.species] ?? '',
                    })}
                  />
                  <p className="numeric team-hp">
                    {digimon.hp === 0
                      ? texts.ui.team.fallen
                      : `${formatNumber(digimon.hp)} / ${formatNumber(digimon.maxHp)}`}
                  </p>
                </div>
              </>
            ) : (
              <span className="muted team-empty">{texts.ui.team.empty}</span>
            )}
          </li>
        ))}
      </ol>
    </Panel>
  )
}

type Earnings = Session['total']

function earningsParts(entry: Earnings): { key: string; text: string }[] {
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
    ...Object.entries(entry.data).map(([line, amount]) => ({
      key: `data-${line}`,
      text: `${formatNumber(amount)} ${fill(texts.ui.resources.lineData, { species: texts.species[line] ?? '' })}`,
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
    bits: mix(from.bits, to.bits),
    protections: mix(from.protections, to.protections),
    data: mixAll(from.data, to.data),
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

/** The farm log: what the session earned, with the newest lines lit until the player looks. */
export function FarmLog({ session, onSeen }: { session: Session; onSeen: () => void }) {
  const total = useCountUp(session.total)
  const unseen = session.entries.some((entry) => !entry.seen)
  return (
    <Panel title={texts.ui.log.title} className="farm-log">
      <div className="log-body" role="log" onPointerEnter={onSeen} onFocus={onSeen}>
        <p className={`log-total-line numeric ${unseen ? 'log-unseen' : ''}`}>
          {earningsParts(total).map((part) => (
            <span key={part.key}>{part.text}</span>
          ))}
          <span className="log-scope muted">{texts.ui.log.session}</span>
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
                  {entry.victories > 0 || entry.bossVictories > 0
                    ? earningsParts(entry)
                        .map((part) => part.text)
                        .join(' · ')
                    : null}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">{texts.ui.log.empty}</p>
        )}
      </div>
    </Panel>
  )
}

export function IncubatorPanel(props: { state: GameState; now: number; act: Act; api: Api }) {
  const { state, now, act, api } = props
  const incubator = state.incubator
  return (
    <Panel title={texts.ui.incubator.title} className="incubator-panel">
      {incubator ? (
        <div className="incubator">
          <div className="egg-badge">
            <Portrait species={incubator.line} height={40} />
            <span className="grade numeric">{incubator.grade}</span>
            {incubator.upgrade > 0 ? (
              <span className="numeric muted">+{incubator.upgrade}</span>
            ) : null}
          </div>
          <Bar
            value={Math.min(now, incubator.readyAt) - incubator.startedAt}
            max={incubator.readyAt - incubator.startedAt}
            tone="progress"
            label={texts.ui.incubator.title}
          />
          {now >= incubator.readyAt ? (
            <button
              className="button button-primary"
              type="button"
              onClick={() => act(async () => (await api.collectHatch()).state)}
            >
              <Icon name="egg" />
              {texts.ui.incubator.collect}
            </button>
          ) : (
            <div className="incubator-row">
              <span className="numeric">
                {fill(texts.ui.incubator.left, { time: formatDuration(incubator.readyAt - now) })}
              </span>
              <button
                className="button button-small"
                type="button"
                onClick={() => act(() => api.cancelIncubation())}
              >
                {texts.ui.incubator.cancel}
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="muted">{texts.ui.incubator.empty}</p>
      )}
    </Panel>
  )
}

export function PotionsPanel(props: { state: GameState; act: Act; api: Api }) {
  const { state, act, api } = props
  const [threshold, setThreshold] = useState(state.account.potionThreshold)
  useEffect(() => setThreshold(state.account.potionThreshold), [state.account.potionThreshold])
  const save = () => {
    if (threshold !== state.account.potionThreshold)
      void act(() => api.setPotionThreshold(threshold))
  }
  return (
    <Panel title={texts.ui.potions.title} className="potions-panel">
      <label className="potion-threshold">
        <span>{fill(texts.ui.potions.threshold, { value: threshold })}</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={threshold}
          onChange={(event) => setThreshold(Number(event.target.value))}
          onPointerUp={save}
          onKeyUp={save}
        />
      </label>
      <div className="incubator-row">
        <span className="muted">{fill(texts.ui.potions.price, { price: POTION_PRICE })}</span>
        <span className="potion-buy">
          {(
            [
              [1, texts.ui.potions.buyOne],
              [10, texts.ui.potions.buy],
            ] as const
          ).map(([quantity, label]) => (
            <button
              key={quantity}
              className="button button-small"
              type="button"
              disabled={state.account.bits < POTION_PRICE * quantity}
              onClick={() => act(() => api.buyPotions(quantity))}
            >
              {label}
            </button>
          ))}
        </span>
      </div>
    </Panel>
  )
}

/** The one call to action that matters now, in the Digivice's alert style. */
export function NextActionPanel(props: {
  action: NextAction
  onGo: (screen: ScreenId) => void
  act: Act
  api: Api
}) {
  const { action, onGo, act, api } = props
  const message = (() => {
    switch (action.kind) {
      case 'collect':
        return texts.ui.next.collect
      case 'resume':
        return texts.ui.next.resume
      case 'exchange':
        return fill(texts.ui.next.exchange, { line: texts.species[action.line] ?? '' })
      case 'incubate':
        return texts.ui.next.incubate
      case 'nothing':
        return texts.ui.next.nothing
      default: {
        const unknown: never = action
        throw new Error(`Unknown action ${JSON.stringify(unknown)}`)
      }
    }
  })()
  const go = () => {
    if (action.kind === 'collect') void act(async () => (await api.collectHatch()).state)
    else if (action.kind === 'resume') onGo('maps')
    else if (action.kind === 'exchange' || action.kind === 'incubate') onGo('eggs')
  }
  return (
    <Panel
      title={texts.ui.next.title}
      className={`next-panel ${action.kind === 'nothing' ? '' : 'next-alert'}`}
    >
      <div className="next-row">
        <p>{message}</p>
        {action.kind === 'nothing' ? null : (
          <button className="button button-primary button-small" type="button" onClick={go}>
            {texts.ui.next.go}
          </button>
        )}
      </div>
    </Panel>
  )
}
