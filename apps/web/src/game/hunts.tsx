import { fill, sprites, texts, world } from '@dmi/content'
import {
  DROP_SCALE,
  HUNT_CHIP_ODDS,
  HUNT_PROTECTION_CHANCE,
  type HuntDef,
  type HuntResult,
  prepareHunt,
} from '@dmi/game'
import type { DigimonView, GameState, HuntView } from '@dmi/protocol'
import { useId, useState } from 'react'
import type { Api } from '../api'
import { fieldTeam, isHunting } from '../battle/scene'
import {
  ArtIcon,
  Bar,
  Confirm,
  Emblem,
  formatDuration,
  formatNumber,
  formatSize,
  Icon,
  LevelSeal,
  Portrait,
} from '../ui'
import type { Act, Run } from './Game'
import type { Open } from './screens'

const words = texts.ui.huntsScreen

const STAGES = ['rookie', 'champion'] as const

// A result that paid what was asked reads as a victory; a fall, as a defeat; the rest, quietly.
const RESULT_CLASS = {
  target: 'stamp',
  tickets: 'stamp',
  defeat: 'stamp stamp-defeat',
  impasse: 'stamp stamp-quiet',
  gaveUp: 'stamp stamp-quiet',
  disconnected: 'stamp stamp-quiet',
} as const satisfies Record<HuntResult, string>

const percentOf = (chance: number) => formatNumber((chance / DROP_SCALE) * 100)

const nameOf = (species: string) => texts.species[species] ?? species

function ticketsText(count: number): string {
  return count === 1
    ? words.ticketsLeftOne
    : fill(words.ticketsLeft, { count: formatNumber(count) })
}

// The pair's skills in the order they fire, by name: "Terriermon → Tentomon".
function skillsOf(def: HuntDef): string {
  return def.skillOrder.map((slot) => nameOf(def.boss[slot - 1]?.species ?? '')).join(' → ')
}

function teamOf(state: GameState): DigimonView[] {
  return state.farm.team.flatMap((id) => state.digimon.filter((each) => each.id === id))
}

/**
 * The Hunts by ticket (HUNT12): the six pairs by stage with what each one fights with and pays, the
 * entry with its warnings, the sequence under way and the report of the last one.
 */
export function HuntsScreen(props: {
  state: GameState
  api: Api
  act: Act
  run: Run
  focus?: string | undefined
  onOpen: Open
  onClose: () => void
}) {
  const { state, onOpen } = props
  const [picked, setPicked] = useState<string | null>(null)
  const hunt = state.hunt
  const hunting = isHunting(state)
  if (hunt?.report && hunt.status === 'ended' && props.focus === 'report') {
    return <HuntReport {...props} hunt={hunt} report={hunt.report} />
  }
  const def = world.hunts.find(({ id }) => id === picked)
  if (def && !hunting) {
    return <HuntEntry {...props} def={def} onCancel={() => setPicked(null)} />
  }
  return (
    <div className="screen-body hunts">
      {hunt && hunting ? (
        <section className="screen-block hunt-live" aria-label={words.inProgress}>
          <div className="screen-block-head">
            <h3 className="screen-block-title">
              <span className="live-dot" aria-hidden="true" /> {texts.hunts[hunt.hunt]}
            </h3>
          </div>
          <HuntStatus state={state} hunt={hunt} api={props.api} act={props.act} />
          <p className="muted small">{words.lockedNote}</p>
        </section>
      ) : null}
      {hunt?.report && hunt.status === 'ended' ? (
        <p className="hunt-last">
          <span>
            {fill(words.last, { hunt: texts.hunts[hunt.hunt] ?? '' })} ·{' '}
            <span className="muted">{words.results[hunt.report.result]}</span>
          </span>
          <button
            className="button button-small"
            type="button"
            onClick={() => onOpen('hunts', 'report')}
          >
            {words.seeReport}
          </button>
        </p>
      ) : null}
      <section className="screen-block hunt-rules" aria-label={words.rewards}>
        <p className="hunt-ticket">
          <ArtIcon name="ticket" size={52} />
          <span className="hunt-ticket-count numeric">{formatNumber(state.inventory.tickets)}</span>
          <span className="hunt-ticket-text">
            <span className="hunt-ticket-name">{words.tickets}</span>
            <span className="muted small">{words.ticketsHint}</span>
          </span>
        </p>
        <HuntOdds />
      </section>
      {STAGES.map((stage) => {
        const hunts = world.hunts.filter((each) => each.stage === stage)
        return (
          <section key={stage} className="hunt-group" aria-label={words.stage[stage]}>
            <div className="screen-block-head">
              <h3 className="screen-block-title">{words.stage[stage]}</h3>
              <span className="muted small">
                {fill(words.opensAt, { level: hunts[0]?.unlock.accountLevel ?? 0 })}
              </span>
            </div>
            <ul className="hunt-list">
              {hunts.map((each) => (
                <HuntCard
                  key={each.id}
                  def={each}
                  state={state}
                  onPick={() => setPicked(each.id)}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

// What every victory pays, the same in the six Hunts (HUNT11), and what it costs.
function HuntOdds() {
  return (
    <div className="hunt-odds">
      <p className="hunt-odds-head">
        <span className="subhead">{words.rewards}</span>
        <span className="hunt-cost">
          <ArtIcon name="ticket" size={22} />
          {words.cost}
        </span>
      </p>
      <div className="hunt-odds-row">
        <ArtIcon name="items" size={32} />
        <span className="hunt-odds-name">{words.chipsOdds}</span>
        <ol className="hunt-chip-odds" aria-label={words.chipsOdds}>
          {HUNT_CHIP_ODDS.map(({ amount, chance }) => (
            <li key={amount} className="numeric">
              <span className="visually-hidden">
                {fill(words.chipOdd, { count: amount, percent: percentOf(chance) })}
              </span>
              <span className="hunt-chip-amount" aria-hidden="true">
                {amount}
              </span>
              <span className="hunt-chip-chance" aria-hidden="true">
                {percentOf(chance)}%
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="hunt-odds-row">
        <ArtIcon name="protection" size={32} />
        <span className="hunt-odds-name numeric">
          {fill(words.protectionOdd, { percent: percentOf(HUNT_PROTECTION_CHANCE) })}
        </span>
      </div>
      <p className="muted small">
        {words.costNote} {words.noXp}
      </p>
    </div>
  )
}

// The pair on their feet in slot order, each with its slot and name under it.
function HuntDuo(props: { def: HuntDef; height: number; animate: boolean }) {
  return (
    <ol className="hunt-duo" aria-label={fill(words.duo, { names: skillsOf(props.def) })}>
      {props.def.boss.map((member, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the slot is the identity of a pair member.
        <li key={index}>
          <span className="map-boss-sprite">
            <Portrait species={member.species} height={props.height} animate={props.animate} />
          </span>
          <span className="hunt-duo-name">
            <span className="hunt-slot numeric">{index + 1}</span>
            {nameOf(member.species)}
          </span>
        </li>
      ))}
    </ol>
  )
}

function HuntFacts({ def }: { def: HuntDef }) {
  const [first] = def.boss
  return (
    <span className="map-levels numeric">
      {fill(words.level, { level: first?.level ?? 0 })} ·{' '}
      {fill(words.size, { size: formatSize(first?.size ?? 0) })}
    </span>
  )
}

function HuntCard(props: { def: HuntDef; state: GameState; onPick: () => void }) {
  const { def, state } = props
  const name = texts.hunts[def.id] ?? def.id
  const open = state.hunts.includes(def.id)
  const hunting = isHunting(state)
  const here = hunting && state.hunt?.hunt === def.id
  const missing = def.unlock.accountLevel - state.account.level
  const ground = sprites.backgrounds.cave
  return (
    <li
      className="map-card hunt-card"
      data-affinity={def.affinity}
      data-state={here ? 'here' : open ? 'open' : 'locked'}
    >
      <span
        className="map-ground"
        style={ground ? { backgroundImage: `url("${ground}")` } : undefined}
      />
      <div className="map-head">
        <h3>{name}</h3>
        <HuntFacts def={def} />
      </div>
      <span className="map-drops">
        <Emblem kind="affinity" id={def.affinity} size={36} />
        <span className="visually-hidden">{texts.ui.collection.affinity[def.affinity]}</span>
      </span>
      <HuntDuo def={def} height={84} animate={open} />
      <p className="hunt-skills">{fill(words.skills, { order: skillsOf(def) })}</p>
      <p className="map-foot">
        {here ? (
          <>
            <span className="live-dot" aria-hidden="true" />
            <span>{words.here}</span>
          </>
        ) : open ? (
          hunting ? null : (
            <>
              <span>{words.prepareHint}</span>
              <span className="map-go">{words.prepare}</span>
            </>
          )
        ) : (
          <>
            <ArtIcon name="lock" size={22} />
            <span>{fill(words.locked, { level: def.unlock.accountLevel })}</span>
            <span className="map-missing numeric">
              {missing === 1
                ? texts.ui.mapsScreen.missingOne
                : fill(texts.ui.mapsScreen.missing, { count: missing })}
            </span>
          </>
        )}
      </p>
      {open && !hunting ? (
        <button
          className="map-hit"
          type="button"
          aria-label={fill(words.prepareTo, { hunt: name })}
          onClick={props.onPick}
        />
      ) : null}
    </li>
  )
}

// The entry: both sides, the target, what it costs and the HP warning of HUNT10, then the go.
function HuntEntry(props: {
  def: HuntDef
  state: GameState
  api: Api
  act: Act
  run: Run
  onCancel: () => void
  onClose: () => void
}) {
  const { def, state } = props
  const name = texts.hunts[def.id] ?? def.id
  const title = fill(words.confirmTitle, { hunt: name })
  const tickets = state.inventory.tickets
  const [all, setAll] = useState(false)
  const [count, setCount] = useState(1)
  const targetId = useId()
  const team = teamOf(state)
  const { team: fielded } = fieldTeam(state)
  // The same entry the server runs: the fallen come back with 1 HP, then potions toward full.
  const prepared = fielded
    ? prepareHunt({ team: fielded, potions: state.inventory.potions, world })
    : null
  const notFull = team.some((digimon) => digimon.hp < digimon.maxHp)
  const short =
    prepared?.team.some((member, index) => member.hp < (team[index]?.maxHp ?? 0)) ?? false
  const potionsUsed = prepared?.potionsUsed ?? 0
  const tamer = state.account.activeTamer
  const passive = world.tamers[tamer]?.passive
  const most = Math.max(1, tickets)
  const setTarget = (value: number) => setCount(Math.max(1, Math.min(most, Math.floor(value) || 1)))
  const enter = async () => {
    const next = await props.run(() => props.api.hunt(def.id, all ? 'all' : count))
    if (!next) return
    await props.act(async () => next)
    props.onClose()
  }
  return (
    <div className="screen-body hunts">
      <button
        className="button button-small button-quiet team-edit-back"
        type="button"
        onClick={props.onCancel}
      >
        <Icon name="arrow-left" size={18} />
        {words.back}
      </button>
      <section className="screen-block hunt-entry" role="dialog" aria-label={title}>
        <h3 className="screen-block-title">{title}</h3>
        <div className="hunt-sides">
          <div className="hunt-side hunt-foe" data-affinity={def.affinity}>
            <p className="subhead">{words.enemies}</p>
            <HuntDuo def={def} height={72} animate />
            <p className="hunt-side-line">
              <Emblem kind="affinity" id={def.affinity} size={22} />
              {texts.ui.collection.affinity[def.affinity]} · <HuntFacts def={def} />
            </p>
            <p className="hunt-side-line">{fill(words.skills, { order: skillsOf(def) })}</p>
          </div>
          <div className="hunt-side">
            <p className="subhead">{words.team}</p>
            <ol className="hunt-team" aria-label={words.formation}>
              {team.map((digimon, index) => {
                const species = nameOf(digimon.species)
                const fallen = digimon.hp === 0
                return (
                  <li
                    key={digimon.id}
                    data-fallen={fallen}
                    data-affinity={world.species[digimon.species]?.affinity ?? 'free'}
                  >
                    <span className="hunt-slot numeric">{index + 1}</span>
                    <Portrait species={digimon.species} height={40} />
                    <span className="hunt-team-name">
                      {species} <LevelSeal level={digimon.level} />
                    </span>
                    <Bar
                      value={digimon.hp}
                      max={digimon.maxHp}
                      label={fill(texts.ui.team.hp, { species })}
                    />
                    <span className="hunt-team-hp numeric">
                      {fallen
                        ? words.fallen
                        : `${formatNumber(digimon.hp)}/${formatNumber(digimon.maxHp)}`}
                    </span>
                  </li>
                )
              })}
            </ol>
            <p className="hunt-side-line">
              <span className="muted">{words.skillOrder}:</span>{' '}
              {state.farm.skillOrder
                .map((id) => nameOf(state.digimon.find((each) => each.id === id)?.species ?? ''))
                .join(' → ')}
            </p>
            <p className="hunt-side-line">
              <span className="muted">{words.tamer}:</span> {texts.tamers[tamer] ?? tamer}
              {passive
                ? ` · ${fill(texts.passives[passive.kind] ?? '', { bonus: Math.round(passive.bonus * 100) })}`
                : ''}
            </p>
          </div>
        </div>
        <HuntOdds />
        <fieldset className="hunt-target">
          <legend className="subhead">{words.target}</legend>
          <label className="hunt-target-option">
            <input type="radio" name={targetId} checked={!all} onChange={() => setAll(false)} />
            {words.targetCount}
          </label>
          <span className="stepper">
            <button
              type="button"
              className="button button-small"
              aria-label={words.less}
              disabled={all || count <= 1}
              onClick={() => setTarget(count - 1)}
            >
              −
            </button>
            <input
              type="number"
              className="numeric"
              aria-label={words.targetCount}
              min={1}
              max={most}
              value={count}
              disabled={all}
              onChange={(event) => setTarget(Number(event.target.value))}
            />
            <button
              type="button"
              className="button button-small"
              aria-label={words.more}
              disabled={all || count >= most}
              onClick={() => setTarget(count + 1)}
            >
              +
            </button>
          </span>
          <label className="hunt-target-option">
            <input type="radio" name={targetId} checked={all} onChange={() => setAll(true)} />
            {fill(words.targetAll, { count: formatNumber(tickets) })}
          </label>
        </fieldset>
        <p className="hunt-notes">{words.leaveFarm}</p>
        {notFull ? (
          <div className="hunt-warning" role="note">
            <p>{words.hpWarning}</p>
            {potionsUsed > 0 ? (
              <p>
                {potionsUsed === 1
                  ? words.potionsSpentOne
                  : fill(words.potionsSpent, { count: formatNumber(potionsUsed) })}
              </p>
            ) : null}
            {short ? <p>{words.potionsShort}</p> : null}
          </div>
        ) : null}
        {tickets < 1 ? <p className="error">{words.noTickets}</p> : null}
        <div className="notice-actions">
          <button className="button" type="button" onClick={props.onCancel}>
            {texts.ui.confirm.cancel}
          </button>
          <button
            className="button button-primary"
            type="button"
            disabled={tickets < 1 || team.length === 0}
            onClick={enter}
          >
            {words.enter}
          </button>
        </div>
      </section>
    </div>
  )
}

/**
 * Where the Hunt under way stands: victories toward the target, what they paid, the tickets left
 * and the way out, which asks first. Each pill says itself twice: in words, and short for the one
 * line of a phone's stage head.
 */
export function HuntStatus(props: { state: GameState; hunt: HuntView; api: Api; act: Act }) {
  const { state, hunt, api, act } = props
  const [asking, setAsking] = useState(false)
  return (
    <div className="hunt-status">
      <span className="hunt-pill numeric">
        <span className="hunt-long">
          {hunt.target === null
            ? fill(words.progressAll, { count: formatNumber(hunt.victories) })
            : fill(words.progress, {
                count: formatNumber(hunt.victories),
                target: formatNumber(hunt.target),
              })}
        </span>
        <span className="hunt-short" aria-hidden="true">
          {hunt.target === null
            ? fill(words.progressAllShort, { count: formatNumber(hunt.victories) })
            : fill(words.progressShort, {
                count: formatNumber(hunt.victories),
                target: formatNumber(hunt.target),
              })}
        </span>
        {hunt.target === null ? (
          <span className="hunt-pill-hint hunt-long">{words.progressAllHint}</span>
        ) : null}
      </span>
      <span className="hunt-pill hunt-rewards numeric">
        <ArtIcon name="items" size={20} />
        <span className="hunt-long">
          {fill(words.rewardChips, { count: formatNumber(hunt.rewards.chips) })}
        </span>
        <span className="hunt-short" aria-hidden="true">
          {fill(words.rewardShort, { count: formatNumber(hunt.rewards.chips) })}
        </span>
        <ArtIcon name="protection" size={20} />
        <span className="hunt-long">
          {fill(words.rewardProtections, { count: formatNumber(hunt.rewards.protections) })}
        </span>
        <span className="hunt-short" aria-hidden="true">
          {fill(words.rewardShort, { count: formatNumber(hunt.rewards.protections) })}
        </span>
      </span>
      <span className="hunt-pill numeric">
        <ArtIcon name="ticket" size={20} />
        <span className="hunt-long">{ticketsText(state.inventory.tickets)}</span>
        <span className="hunt-short" aria-hidden="true">
          {formatNumber(state.inventory.tickets)}
        </span>
      </span>
      <button
        className="button button-small button-danger"
        type="button"
        onClick={() => setAsking(true)}
      >
        {words.giveUp}
      </button>
      {asking ? (
        <Confirm
          title={words.giveUpTitle}
          confirm={words.giveUp}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false)
            void act(() => api.giveUpHunt())
          }}
        >
          <p>{words.giveUpBody}</p>
        </Confirm>
      ) : null}
    </div>
  )
}

// The closing report (HUNT12): why it ended, how long it ran, what it paid and the way to go again.
function HuntReport(props: {
  state: GameState
  hunt: HuntView
  report: NonNullable<HuntView['report']>
  api: Api
  act: Act
  run: Run
  onOpen: Open
  onClose: () => void
}) {
  const { state, hunt, report } = props
  const name = texts.hunts[hunt.hunt] ?? hunt.hunt
  const canRepeat = state.inventory.tickets > 0 && state.hunts.includes(hunt.hunt)
  const target = hunt.target ?? 'all'
  const repeat = async () => {
    const next = await props.run(() => props.api.hunt(hunt.hunt, target))
    if (!next) return
    await props.act(async () => next)
    props.onClose()
  }
  const rows = [
    { key: 'victories', label: words.victories, value: formatNumber(hunt.victories) },
    { key: 'duration', label: words.duration, value: formatDuration(report.durationMs) },
    { key: 'chips', label: words.chips, value: `+${formatNumber(hunt.rewards.chips)}` },
    {
      key: 'protections',
      label: words.protections,
      value: `+${formatNumber(hunt.rewards.protections)}`,
    },
    { key: 'tickets', label: words.ticketsRemaining, value: formatNumber(report.ticketsLeft) },
  ]
  return (
    <div className="screen-body hunts">
      <section className="screen-block hunt-report" aria-label={words.report}>
        <div className="screen-block-head">
          <h3 className="screen-block-title">{name}</h3>
          <span className="subhead">{words.report}</span>
        </div>
        <p className={`hunt-result ${RESULT_CLASS[report.result]}`}>
          {words.results[report.result]}
        </p>
        <dl className="hunt-report-rows">
          {rows.map((row) => (
            <div key={row.key}>
              <dt>{row.label}</dt>
              <dd className="numeric">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="muted">{words.backHub}</p>
        {canRepeat ? null : <p className="error">{words.noTickets}</p>}
        <div className="notice-actions">
          <button className="button" type="button" onClick={() => props.onOpen('hunts')}>
            {words.close}
          </button>
          <button
            className="button button-primary"
            type="button"
            disabled={!canRepeat}
            onClick={repeat}
          >
            {words.repeat}
          </button>
          <span className="muted small">
            {fill(words.repeatHint, {
              target:
                target === 'all'
                  ? words.repeatAll
                  : fill(words.repeatCount, { count: formatNumber(target) }),
            })}
          </span>
        </div>
      </section>
    </div>
  )
}
