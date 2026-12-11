import { fill, type IconArt, sprites, texts, world } from '@dmi/content'
import {
  BITS_PER_EGG,
  breakChance,
  DNA_PER_EGG,
  EGG_LIMIT,
  experienceToNext,
  fuse,
  type Milestone,
  naturalStats,
  recycleEnergy,
  SIZE_RANGES,
  sizeRange,
  upgradeCost,
} from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { type CSSProperties, useId, useState } from 'react'
import type { Api } from '../api'
import type { Session } from '../battle/scene'
import {
  ArtIcon,
  Bar,
  Confirm,
  formatDuration,
  formatLevels,
  formatNumber,
  formatSize,
  GradeGem,
  Icon,
  LineArt,
  Portrait,
  TamerFigure,
  TamerPortrait,
} from '../ui'
import { AccountScreen } from './account'
import { AdminScreen } from './admin'
import type { Run } from './Game'
import { DigimonFace, FarmLogBody, PotionsControl } from './panels'
import { describeBasic, describeEffects, describeTiming, describeTraits } from './skill'

export type ScreenId =
  | 'team'
  | 'swap'
  | 'order'
  | 'collection'
  | 'eggs'
  | 'items'
  | 'tamers'
  | 'maps'
  | 'boss'
  | 'credits'
  | 'account'
  | 'log'
  | 'admin'

/** Opens a screen; `focus` picks the Digimon a team screen starts on. */
export type Open = (screen: ScreenId, focus?: string) => void

type Act = (request: () => Promise<GameState>) => Promise<void>

interface ScreenProps {
  state: GameState
  api: Api
  act: Act
  run: Run
  now: number
  onOpen: Open
}

const SCREENS: Record<ScreenId, { title: string; icon: IconArt }> = {
  team: { title: texts.ui.teamScreen.title, icon: 'team' },
  swap: { title: texts.ui.teamScreen.swapTitle, icon: 'swap' },
  order: { title: texts.ui.teamScreen.orderTitle, icon: 'edit' },
  collection: { title: texts.ui.collection.title, icon: 'collection' },
  eggs: { title: texts.ui.eggs.title, icon: 'eggs' },
  items: { title: texts.ui.resources.items, icon: 'items' },
  tamers: { title: texts.ui.tamersScreen.title, icon: 'tamers' },
  maps: { title: texts.ui.mapsScreen.title, icon: 'maps' },
  boss: { title: texts.ui.bossScreen.title, icon: 'boss' },
  credits: { title: texts.ui.credits.title, icon: 'credits' },
  account: { title: texts.ui.account.title, icon: 'options' },
  log: { title: texts.ui.log.title, icon: 'log' },
  admin: { title: texts.ui.admin.title, icon: 'edit' },
}

/** The screen the player opened, risen over the lower half of the table while the battle runs. */
export function Screens(
  props: ScreenProps & {
    screen: ScreenId
    focus?: string | undefined
    session: Session
    onSeen: () => void
    onClose: () => void
    onLogout: () => void
    onSignedOut: () => void
  },
) {
  const titleId = useId()
  const { title, icon } = SCREENS[props.screen]
  return (
    <section className="screen" aria-labelledby={titleId}>
      <header className="screen-head">
        <ArtIcon name={icon} size={44} />
        <h2 id={titleId}>{title}</h2>
        <button
          className="button button-small screen-close"
          type="button"
          onClick={props.onClose}
          aria-label={texts.ui.nav.close}
        >
          <Icon name="close" size={18} />
        </button>
      </header>
      <div className="screen-scroll">
        {props.screen === 'team' ? <TeamScreen {...props} /> : null}
        {props.screen === 'swap' ? <SwapScreen {...props} /> : null}
        {props.screen === 'order' ? <OrderScreen {...props} /> : null}
        {props.screen === 'collection' ? <CollectionScreen {...props} /> : null}
        {props.screen === 'eggs' ? <EggsScreen {...props} /> : null}
        {props.screen === 'items' ? <ItemsScreen {...props} /> : null}
        {props.screen === 'tamers' ? <TamersScreen {...props} /> : null}
        {props.screen === 'maps' ? <MapsScreen {...props} /> : null}
        {props.screen === 'boss' ? <BossScreen {...props} /> : null}
        {props.screen === 'credits' ? <CreditsScreen /> : null}
        {props.screen === 'account' ? <AccountScreen {...props} /> : null}
        {props.screen === 'admin' ? <AdminScreen {...props} /> : null}
        {props.screen === 'log' ? (
          <FarmLogBody session={props.session} onSeen={props.onSeen} />
        ) : null}
      </div>
    </section>
  )
}

function teamOf(state: GameState): DigimonView[] {
  return state.farm.team.flatMap((id) => {
    const digimon = state.digimon.find((each) => each.id === id)
    return digimon ? [digimon] : []
  })
}

// The team in play, one tab per Digimon, with the chosen one's sheet.
function TeamScreen(props: ScreenProps & { focus?: string | undefined }) {
  const { state, onOpen } = props
  const team = teamOf(state)
  const [selected, setSelected] = useState(props.focus ?? team[0]?.id)
  const digimon = team.find(({ id }) => id === selected) ?? team[0]
  return (
    <div className="screen-body">
      <div className="team-tabs" role="tablist" aria-label={texts.ui.team.title}>
        {team.map((each) => (
          <button
            key={each.id}
            type="button"
            role="tab"
            className="team-tab"
            aria-selected={each.id === digimon?.id}
            onClick={() => setSelected(each.id)}
          >
            <Portrait species={each.species} height={40} />
            <span className="team-name">{texts.species[each.species]}</span>
            <span className="numeric muted">
              {fill(texts.ui.team.level, { level: formatNumber(each.level) })}
            </span>
          </button>
        ))}
        <p className="team-tab-hint muted small">{texts.ui.sheet.skillHint}</p>
        <span className="team-tab-actions">
          <button className="button button-small" type="button" onClick={() => onOpen('order')}>
            <ArtIcon name="edit" size={22} />
            {texts.ui.dock.edit}
          </button>
          <button className="button button-small" type="button" onClick={() => onOpen('swap')}>
            <ArtIcon name="swap" size={22} />
            {texts.ui.dock.swap}
          </button>
        </span>
      </div>
      {digimon ? <DigimonSheet {...props} digimon={digimon} skillHint={false} /> : null}
    </div>
  )
}

// Swaps who plays: up to three, in slot order; the skill order keeps the ones that stay.
function SwapScreen({ state, api, act }: ScreenProps) {
  const [chosen, setChosen] = useState<string[]>(state.farm.team)
  const toggle = (id: string) => {
    if (chosen.includes(id)) setChosen(chosen.filter((each) => each !== id))
    else if (chosen.length < 3) setChosen([...chosen, id])
  }
  const order = [
    ...state.farm.skillOrder.filter((id) => chosen.includes(id)),
    ...chosen.filter((id) => !state.farm.skillOrder.includes(id)),
  ]
  return (
    <div className="screen-body">
      <p className="muted">{texts.ui.teamScreen.hint}</p>
      <ul className="digimon-grid">
        {state.digimon.map((digimon) => {
          const slot = chosen.indexOf(digimon.id)
          return (
            <li key={digimon.id}>
              <button
                type="button"
                className="digimon-tile"
                data-affinity={world.species[digimon.species]?.affinity ?? 'free'}
                aria-pressed={slot >= 0}
                onClick={() => toggle(digimon.id)}
              >
                <Portrait species={digimon.species} height={56} />
                <span className="team-name">{texts.species[digimon.species]}</span>
                <span className="numeric muted">
                  {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })} ·{' '}
                  {formatSize(digimon.size)}
                </span>
                {slot >= 0 ? (
                  <span className="chip chip-on">
                    {fill(texts.ui.teamScreen.slot, { slot: slot + 1 })}
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
      </ul>
      <button
        className="button button-primary"
        type="button"
        disabled={chosen.length === 0}
        onClick={() => act(() => api.setTeam(chosen, order))}
      >
        {texts.ui.teamScreen.save}
      </button>
      <Presets state={state} api={api} act={act} />
    </div>
  )
}

// Saved teams with their settings, put back in play in one go (INV9, INV14).
function Presets({ state, api, act }: Pick<ScreenProps, 'state' | 'api' | 'act'>) {
  const [name, setName] = useState('')
  const nameId = useId()
  const nameOf = (id: string) =>
    texts.species[state.digimon.find((each) => each.id === id)?.species ?? ''] ?? ''
  return (
    <section className="presets" aria-label={texts.ui.teamScreen.presets}>
      <h3 className="subhead">{texts.ui.teamScreen.presets}</h3>
      <p className="muted small">{texts.ui.teamScreen.presetsHint}</p>
      {state.presets.length ? (
        <ul className="preset-list">
          {state.presets.map((preset) => (
            <li key={preset.id}>
              <span className="team-name">{preset.name}</span>
              <span className="muted small">
                {preset.valid
                  ? `${preset.team.map(nameOf).join(' · ')} · ${texts.tamers[preset.tamer]}`
                  : texts.ui.teamScreen.presetBlocked}
              </span>
              <button
                className="button button-small button-primary"
                type="button"
                disabled={!preset.valid}
                onClick={() => act(() => api.applyPreset(preset.id))}
              >
                {texts.ui.teamScreen.presetApply}
              </button>
              <button
                className="button button-small"
                type="button"
                onClick={() => act(() => api.updatePreset(preset.id))}
              >
                {texts.ui.teamScreen.presetUpdate}
              </button>
              <button
                className="button button-small button-quiet"
                type="button"
                onClick={() => act(() => api.deletePreset(preset.id))}
              >
                {texts.ui.teamScreen.presetDelete}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">{texts.ui.teamScreen.presetNone}</p>
      )}
      <form
        className="preset-save"
        onSubmit={async (event) => {
          event.preventDefault()
          await act(() => api.savePreset(name.trim()))
          setName('')
        }}
      >
        <label htmlFor={nameId} className="muted small">
          {texts.ui.teamScreen.presetName}
        </label>
        <input
          id={nameId}
          type="text"
          maxLength={20}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button className="button button-small" type="submit" disabled={!name.trim()}>
          {texts.ui.teamScreen.presetSave}
        </button>
      </form>
    </section>
  )
}

// The order the skills fire in, apart from the field order.
function OrderScreen({ state, api, act }: ScreenProps) {
  const [order, setOrder] = useState<string[]>(state.farm.skillOrder)
  const listId = useId()
  // Swaps a Digimon with the one before it in the skill order.
  const moveUp = (index: number) => {
    const previous = order[index - 1]
    const current = order[index]
    if (previous === undefined || current === undefined) return
    setOrder(order.with(index - 1, current).with(index, previous))
  }
  const digimonOf = (id: string) => state.digimon.find((each) => each.id === id)
  const nameOf = (id: string) => {
    const species = digimonOf(id)?.species
    return species ? (texts.species[species] ?? species) : id
  }
  return (
    <div className="screen-body">
      <p className="muted" id={listId}>
        {texts.ui.teamScreen.skillOrderHint}
      </p>
      <ol className="skill-order" aria-label={texts.ui.teamScreen.skillOrder}>
        {order.map((id, index) => {
          const species = digimonOf(id)?.species
          return (
            <li key={id}>
              <span className="skill-slot numeric">{index + 1}</span>
              {species ? <Portrait species={species} height={40} /> : null}
              <span className="team-name">{nameOf(id)}</span>
              {index > 0 ? (
                <button
                  type="button"
                  className="button button-small"
                  aria-label={fill(texts.ui.teamScreen.moveUp, { name: nameOf(id) })}
                  onClick={() => moveUp(index)}
                >
                  ↑
                </button>
              ) : null}
            </li>
          )
        })}
      </ol>
      <button
        className="button button-primary"
        type="button"
        onClick={() => act(() => api.setTeam(state.farm.team, order))}
      >
        {texts.ui.teamScreen.save}
      </button>
    </div>
  )
}

const SIZE_MIN = Math.min(...Object.values(SIZE_RANGES).map(({ min }) => min))
const SIZE_MAX = Math.max(...Object.values(SIZE_RANGES).map(({ max }) => max))
const STATS = ['vit', 'atk', 'ski', 'def'] as const
type Stat = (typeof STATS)[number]
// The diamond walks its corners in order around the centre.
const AROUND = ['vit', 'atk', 'def', 'ski'] as const satisfies readonly Stat[]

// Each axis of the diamond reaches the rim at the largest share of that attribute in the world.
const PEAK_SHARE = Object.fromEntries(
  STATS.map((stat) => [
    stat,
    Math.max(...Object.values(world.species).map(({ distribution }) => distribution[stat])),
  ]),
) as Record<Stat, number>

function sizeAt(size: number) {
  return `${((size - SIZE_MIN) / (SIZE_MAX - SIZE_MIN)) * 100}%`
}

// The size on the scale of every grade, with the band the origin egg allowed.
function SizeGauge({ digimon }: { digimon: DigimonView }) {
  const band = digimon.origin ? sizeRange(digimon.origin) : null
  return (
    <section className="size-gauge" aria-label={texts.ui.sheet.size}>
      <h4 className="subhead">{texts.ui.sheet.size}</h4>
      <div className="size-row">
        <span className="size-grade" title={texts.ui.sheet.grade}>
          {digimon.origin?.grade ?? texts.ui.sheet.noGrade}
        </span>
        <span className="size-track">
          <meter
            className="visually-hidden"
            aria-label={texts.ui.sheet.size}
            min={SIZE_MIN}
            max={SIZE_MAX}
            value={digimon.size}
          />
          {band ? (
            <span
              className="size-band"
              style={{ '--from': sizeAt(band.min), '--to': sizeAt(band.max) } as CSSProperties}
            />
          ) : null}
          <span className="size-mark" style={{ '--at': sizeAt(digimon.size) } as CSSProperties} />
        </span>
        <span className="size-value numeric">{formatSize(digimon.size)}</span>
      </div>
      <p className="size-scale numeric" aria-hidden="true">
        <span>{SIZE_MIN}%</span>
        <span>{SIZE_MAX}%</span>
      </p>
    </section>
  )
}

// VIT up, ATK right, DEF down, SKI left: the shape is the species, apart from level and size; the
// numbers at the tips are this Digimon's natural attributes.
function StatDiamond({
  distribution,
  stats,
}: {
  distribution: Record<Stat, number>
  stats: Record<Stat, number>
}) {
  const ratio = (stat: Stat) => Math.min(1, distribution[stat] / PEAK_SHARE[stat])
  const cx = 130
  const cy = 110
  const radius = 78
  const at = (stat: Stat, scale: number): [number, number] => {
    const r = radius * scale
    if (stat === 'vit') return [cx, cy - r]
    if (stat === 'atk') return [cx + r, cy]
    if (stat === 'def') return [cx, cy + r]
    return [cx - r, cy]
  }
  const points = (scale: (stat: Stat) => number) =>
    AROUND.map((stat) => at(stat, scale(stat)).join(',')).join(' ')
  const label = fill(texts.ui.sheet.profile, {
    vit: Math.round(ratio('vit') * 100),
    atk: Math.round(ratio('atk') * 100),
    ski: Math.round(ratio('ski') * 100),
    def: Math.round(ratio('def') * 100),
  })
  const shape = (stat: Stat) => Math.max(0.08, ratio(stat))
  const tip = (stat: Stat) => (
    <>
      <tspan className="diamond-label">{texts.ui.collection.statNames[stat]}</tspan>
      <tspan className="diamond-value numeric" dx={6}>
        {formatNumber(stats[stat])}
      </tspan>
    </>
  )
  return (
    <svg className="stat-diamond" viewBox="0 0 260 220" role="img" aria-label={label}>
      {[1, 2 / 3, 1 / 3].map((scale) => (
        <polygon key={scale} className="diamond-ring" points={points(() => scale)} />
      ))}
      <line className="diamond-axis" x1={cx} y1={cy - radius} x2={cx} y2={cy + radius} />
      <line className="diamond-axis" x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} />
      <polygon className="diamond-shape" points={points(shape)} />
      {AROUND.map((stat) => {
        const [x, y] = at(stat, shape(stat))
        return <circle key={stat} className="diamond-dot" cx={x} cy={y} r={3.5} />
      })}
      <text x={cx} y={20} textAnchor="middle">
        {tip('vit')}
      </text>
      <text x={cx} y={214} textAnchor="middle">
        {tip('def')}
      </text>
      <text x={cx + radius + 10} y={cy - 4} textAnchor="start">
        <tspan className="diamond-label">{texts.ui.collection.statNames.atk}</tspan>
        <tspan className="diamond-value numeric" x={cx + radius + 10} dy={20}>
          {formatNumber(stats.atk)}
        </tspan>
      </text>
      <text x={cx - radius - 10} y={cy - 4} textAnchor="end">
        <tspan className="diamond-label">{texts.ui.collection.statNames.ski}</tspan>
        <tspan className="diamond-value numeric" x={cx - radius - 10} dy={20}>
          {formatNumber(stats.ski)}
        </tspan>
      </text>
    </svg>
  )
}

// The team screen shows the skill hint once above its tabs, so long skills keep the sheet unscrolled.
function DigimonSheet({
  digimon,
  state,
  api,
  act,
  run,
  skillHint = true,
}: ScreenProps & { digimon: DigimonView; skillHint?: boolean }) {
  const [notice, setNotice] = useState<string | null>(null)
  const [removed, setRemoved] = useState<string[]>([])
  const species = world.species[digimon.species]
  if (!species) return null
  const stats = naturalStats({ ...species, level: digimon.level, size: digimon.size })
  const inTeam = state.farm.team.includes(digimon.id)
  const evolutions = world.evolutions.filter(({ from }) => from === digimon.species)
  const name = texts.species[digimon.species] ?? digimon.species
  const facts = [
    { key: 'level', label: texts.ui.sheet.level, value: formatNumber(digimon.level) },
    { key: 'stage', label: texts.ui.sheet.stage, value: texts.ui.collection.stage[species.stage] },
    { key: 'line', label: texts.ui.sheet.line, value: texts.species[species.line] ?? species.line },
    {
      key: 'affinity',
      label: texts.ui.sheet.affinity,
      value: texts.ui.collection.affinity[species.affinity],
    },
    {
      key: 'origin',
      label: texts.ui.collection.origin,
      value: digimon.origin
        ? `${digimon.origin.grade} +${digimon.origin.upgrade}`
        : texts.ui.sheet.noGrade,
    },
    {
      key: 'xp',
      label: texts.ui.sheet.xp,
      value: `${formatNumber(digimon.xp)} / ${formatNumber(experienceToNext(digimon.level))}`,
    },
  ]
  return (
    <div className="sheet" data-affinity={species.affinity}>
      <div className="sheet-side">
        <div
          className={`member sheet-card ${digimon.hp === 0 ? 'member-fallen' : ''}`}
          data-affinity={species.affinity}
        >
          <DigimonFace digimon={digimon} />
        </div>
        <div className="sheet-tools">
          <button
            className="button button-small"
            type="button"
            aria-pressed={digimon.favorite}
            aria-label={fill(
              digimon.favorite ? texts.ui.collection.favoriteOff : texts.ui.collection.favoriteOn,
              { name },
            )}
            onClick={() => act(() => api.setDigimonFavorite(digimon.id, !digimon.favorite))}
          >
            <span className="favorite-star" aria-hidden="true">
              {digimon.favorite ? '★' : '☆'}
            </span>
            {texts.ui.collection.favorite}
          </button>
          <button
            className="button button-small button-quiet"
            type="button"
            onClick={() => setNotice(texts.ui.collection.releaseSoon)}
          >
            {texts.ui.collection.release}
          </button>
          {inTeam ? <span className="chip">{texts.ui.collection.inTeam}</span> : null}
        </div>
        {notice ? (
          <p className="sheet-notice muted small" role="status">
            {notice}
          </p>
        ) : null}
      </div>
      <div className="sheet-info">
        <dl className="sheet-facts" aria-label={fill(texts.ui.sheet.facts, { species: name })}>
          {facts.map(({ key, label, value }) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd className="numeric">{value}</dd>
            </div>
          ))}
        </dl>
        <SizeGauge digimon={digimon} />
      </div>
      <section className="sheet-stats" aria-label={texts.ui.sheet.stats}>
        <StatDiamond distribution={species.distribution} stats={stats} />
        <dl className="visually-hidden">
          {STATS.map((stat) => (
            <div key={stat}>
              <dt>{texts.ui.collection.statNames[stat]}</dt>
              <dd>{formatNumber(stats[stat])}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="sheet-moves">
        <section className="sheet-move" aria-label={texts.ui.sheet.basic}>
          <h4 className="subhead">{texts.ui.sheet.basic}</h4>
          <p>{describeBasic(species)}</p>
        </section>
        <section className="sheet-move" aria-label={texts.ui.sheet.skill}>
          <h4 className="subhead">
            {texts.ui.sheet.skill}
            <span className="sheet-skill-name">
              {texts.skills[digimon.species] ?? texts.ui.sheet.skillUnnamed}
            </span>
          </h4>
          <ul className="sheet-effects">
            {describeEffects(species, { ski: stats.ski, level: digimon.level }).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {describeTraits(species).map((line) => (
            <p key={line} className="small">
              {line}
            </p>
          ))}
          <p className="muted small">
            {describeTiming(species)}.{skillHint ? ` ${texts.ui.sheet.skillHint}` : ''}
          </p>
        </section>
      </div>
      {evolutions.length ? (
        <div className="sheet-evolve">
          {evolutions.map((evolution) => {
            const have = state.inventory.chips[evolution.chip] ?? 0
            const levelMet = digimon.level >= evolution.level
            const chipsMet = have >= evolution.chipCost
            const title = fill(texts.ui.collection.evolve, {
              species: texts.species[evolution.to] ?? evolution.to,
            })
            return (
              <button
                key={evolution.to}
                className="evolve"
                type="button"
                data-affinity={world.species[evolution.to]?.affinity ?? 'free'}
                disabled={!levelMet || !chipsMet}
                onClick={async () => {
                  const response = await run(() => api.evolve(digimon.id, evolution.to))
                  if (!response) return
                  await act(async () => response.state)
                  setRemoved(response.result.removed)
                }}
              >
                <span className="evolve-art">
                  <Portrait species={evolution.to} height={40} animate={levelMet && chipsMet} />
                </span>
                <span className="evolve-body">
                  <span className="evolve-title" data-long={title.length > 24}>
                    {title}
                  </span>
                  <span className="evolve-needs">
                    <span className="evolve-need" data-met={levelMet}>
                      {fill(texts.ui.team.level, { level: evolution.level })}
                    </span>
                    <span className="evolve-need" data-met={chipsMet}>
                      {fill(texts.ui.collection.evolveChips, {
                        have,
                        count: evolution.chipCost,
                        chip: texts.chips[evolution.chip] ?? evolution.chip,
                      })}
                    </span>
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      ) : null}
      {removed.length ? (
        // INV13: the reason shows after the fact and waits for the player to close it.
        <div className="notice" role="alertdialog" aria-label={texts.ui.teamScreen.removedTitle}>
          <p>
            {fill(texts.ui.teamScreen.removed, {
              names: removed
                .map(
                  (id) =>
                    texts.species[state.digimon.find((each) => each.id === id)?.species ?? ''],
                )
                .join(', '),
            })}
          </p>
          <button className="button button-primary" type="button" onClick={() => setRemoved([])}>
            {texts.ui.teamScreen.removedClose}
          </button>
        </div>
      ) : null}
    </div>
  )
}

// The picked Digimon at a glance: its card, its egg, its next step and the way into the full sheet.
function CollectionPeek(props: {
  id: string
  digimon: DigimonView
  state: GameState
  api: Api
  act: Act
  onOpen: () => void
}) {
  const { id, digimon, state, api, act, onOpen } = props
  const species = world.species[digimon.species]
  if (!species) return null
  const name = texts.species[digimon.species] ?? digimon.species
  const evolutions = world.evolutions.filter(({ from }) => from === digimon.species)
  return (
    <article id={id} className="collection-peek" data-affinity={species.affinity} aria-label={name}>
      <div className="collection-peek-head">
        <div className="member sheet-card collection-peek-card" data-affinity={species.affinity}>
          <DigimonFace digimon={digimon} />
        </div>
        <div className="collection-peek-info">
          <h3>{name}</h3>
          <span className="collection-peek-pills">
            <span className="affinity-pill">{texts.ui.collection.affinity[species.affinity]}</span>
            <span className="stage-pill">{texts.ui.collection.stage[species.stage]}</span>
          </span>
          {digimon.origin ? (
            <GradeGem grade={digimon.origin.grade} upgrade={digimon.origin.upgrade} />
          ) : null}
          <span className="muted small numeric">
            {texts.ui.sheet.size} {formatSize(digimon.size)}
          </span>
          {state.farm.team.includes(digimon.id) ? (
            <span className="collection-tile-team">{texts.ui.collection.inTeam}</span>
          ) : null}
        </div>
      </div>
      {evolutions.length ? (
        <ul className="collection-peek-evolutions">
          {evolutions.map((next) => {
            const have = state.inventory.chips[next.chip] ?? 0
            return (
              <li
                key={next.to}
                className="collection-peek-next"
                data-affinity={world.species[next.to]?.affinity}
              >
                <span className="evolve-art">
                  <Portrait species={next.to} height={36} />
                </span>
                <span className="collection-peek-next-body">
                  <span className="collection-peek-next-title">
                    {fill(texts.ui.collection.next, {
                      species: texts.species[next.to] ?? next.to,
                    })}
                  </span>
                  <span className="evolve-needs">
                    <span className="evolve-need" data-met={digimon.level >= next.level}>
                      {fill(texts.ui.team.level, { level: next.level })}
                    </span>
                    <span className="evolve-need" data-met={have >= next.chipCost}>
                      {fill(texts.ui.collection.evolveChips, {
                        have: formatNumber(have),
                        count: formatNumber(next.chipCost),
                        chip: texts.chips[next.chip] ?? next.chip,
                      })}
                    </span>
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="muted small collection-peek-next">{texts.ui.collection.lastStage}</p>
      )}
      <div className="collection-peek-actions">
        <button
          className="button button-small"
          type="button"
          aria-pressed={digimon.favorite}
          aria-label={fill(
            digimon.favorite ? texts.ui.collection.favoriteOff : texts.ui.collection.favoriteOn,
            { name },
          )}
          onClick={() => act(() => api.setDigimonFavorite(digimon.id, !digimon.favorite))}
        >
          <span className="favorite-star" aria-hidden="true">
            {digimon.favorite ? '★' : '☆'}
          </span>
          {texts.ui.collection.favorite}
        </button>
        <button className="button button-primary" type="button" onClick={onOpen}>
          {texts.ui.collection.open}
        </button>
      </div>
    </article>
  )
}

type Stage = keyof typeof texts.ui.collection.stage
type Affinity = keyof typeof texts.ui.collection.affinity
const STAGES = Object.keys(texts.ui.collection.stage) as Stage[]
const AFFINITIES = Object.keys(texts.ui.collection.affinity) as Affinity[]

function CollectionScreen(props: ScreenProps) {
  const { state, api, run, act } = props
  // Highest level first; the sort is stable, so ties keep the order they were hatched in.
  const sorted = [...state.digimon].sort((a, b) => b.level - a.level)
  const [selected, setSelected] = useState(sorted[0]?.id ?? '')
  const [stage, setStage] = useState<Stage | 'all'>('all')
  const [affinities, setAffinities] = useState<Affinity[]>([])
  const [reading, setReading] = useState(false)
  const [fusion, setFusion] = useState<string[]>([])
  const [confirming, setConfirming] = useState(false)
  const peekId = useId()
  const sheetId = useId()
  const shown = sorted.filter(({ species }) => {
    const entry = world.species[species]
    if (stage !== 'all' && entry?.stage !== stage) return false
    return affinities.length === 0 || affinities.includes(entry?.affinity as Affinity)
  })
  const digimon = shown.find(({ id }) => id === selected) ?? shown[0]
  const pick = (id: string) => {
    setSelected(id)
    revealOnPhone(peekId)
  }
  // Either view swaps in where the other was scrolled to, so each opens at its own top.
  const read = (open: boolean) => {
    setReading(open)
    if (!open) return revealOnPhone(peekId)
    requestAnimationFrame(() =>
      document.getElementById(sheetId)?.scrollIntoView?.({ block: 'nearest' }),
    )
  }
  const toggleAffinity = (id: Affinity) =>
    setAffinities((current) =>
      current.includes(id) ? current.filter((each) => each !== id) : [...current, id],
    )
  const parents = fusion.flatMap((id) => state.digimon.filter((each) => each.id === id))
  const recipe = (() => {
    const [a, b] = parents.map((each) => each.species)
    return world.recipes.find(({ parents: [x, y] }) => (x === a && y === b) || (x === b && y === a))
  })()
  const [first, second] = parents
  const chips = recipe ? (state.inventory.chips[recipe.chip] ?? 0) : 0
  const preview =
    recipe && first && second
      ? fuse({ first, second, recipe, chips: Math.max(chips, recipe.chipCost) })
      : null
  // J11: the parents may be in the team; the Jogress takes them out.
  const champions = state.digimon.filter(
    ({ species }) => world.species[species]?.stage === 'champion',
  )
  if (reading && digimon) {
    return (
      <div className="screen-body collection">
        <button
          id={sheetId}
          className="button button-small button-quiet collection-back"
          type="button"
          onClick={() => read(false)}
        >
          <span aria-hidden="true">←</span> {texts.ui.collection.back}
        </button>
        <DigimonSheet {...props} digimon={digimon} />
      </div>
    )
  }
  return (
    <div className="screen-body collection">
      <div className="collection-filters">
        <fieldset className="filter-group" aria-label={texts.ui.sheet.stage}>
          {(['all', ...STAGES] as const).map((id) => (
            <button
              key={id}
              type="button"
              className="filter-chip"
              aria-pressed={stage === id}
              onClick={() => setStage(id)}
            >
              {id === 'all' ? texts.ui.collection.all : texts.ui.collection.stage[id]}
            </button>
          ))}
        </fieldset>
        <fieldset className="filter-group" aria-label={texts.ui.sheet.affinity}>
          {AFFINITIES.map((id) => (
            <button
              key={id}
              type="button"
              className="filter-chip filter-affinity"
              data-affinity={id}
              aria-pressed={affinities.includes(id)}
              onClick={() => toggleAffinity(id)}
            >
              <span className="affinity-dot" aria-hidden="true" />
              {texts.ui.collection.affinity[id]}
            </button>
          ))}
        </fieldset>
        <span className="collection-count numeric">
          {fill(texts.ui.collection.count, { count: formatNumber(shown.length) })}
        </span>
      </div>
      <div className="collection-room">
        {shown.length ? (
          <ul className="collection-grid">
            {shown.map((each) => {
              const name = texts.species[each.species] ?? each.species
              const picked = each.id === digimon?.id
              return (
                <li key={each.id}>
                  <button
                    type="button"
                    className="collection-tile"
                    data-affinity={world.species[each.species]?.affinity ?? 'free'}
                    aria-pressed={picked}
                    onClick={() => pick(each.id)}
                  >
                    <span className="collection-tile-level numeric">
                      {fill(texts.ui.team.level, { level: formatNumber(each.level) })}
                    </span>
                    {each.origin ? <GradeGem grade={each.origin.grade} /> : null}
                    <span className="collection-tile-art">
                      <Portrait species={each.species} height={64} animate={picked} />
                    </span>
                    <span className="collection-tile-name">{name}</span>
                    {state.farm.team.includes(each.id) ? (
                      <span className="collection-tile-team">{texts.ui.collection.inTeam}</span>
                    ) : null}
                    {each.favorite ? (
                      <span className="collection-tile-star">
                        <span aria-hidden="true">★</span>
                        <span className="visually-hidden">{texts.ui.collection.favorite}</span>
                      </span>
                    ) : null}
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="muted collection-none">{texts.ui.collection.none}</p>
        )}
        {digimon ? (
          <CollectionPeek
            id={peekId}
            digimon={digimon}
            state={state}
            api={api}
            act={act}
            onOpen={() => read(true)}
          />
        ) : null}
      </div>
      {champions.length >= 2 ? (
        <div className="fusion">
          <h3 className="subhead">{texts.ui.collection.fuse}</h3>
          <p className="muted">{texts.ui.collection.fuseHint}</p>
          <div className="fusion-picks">
            {champions.map((each) => (
              <button
                key={each.id}
                type="button"
                className="chip"
                aria-pressed={fusion.includes(each.id)}
                onClick={() => {
                  // A confirmation answers one pair; a new pick asks again.
                  setConfirming(false)
                  setFusion((current) =>
                    current.includes(each.id)
                      ? current.filter((id) => id !== each.id)
                      : [...current, each.id].slice(-2),
                  )
                }}
              >
                {texts.species[each.species]} {fill(texts.ui.team.level, { level: each.level })}
              </button>
            ))}
          </div>
          {recipe && first && second ? (
            <>
              {first.level < recipe.level || second.level < recipe.level ? (
                <p className="muted">
                  {fill(texts.ui.collection.fuseLevel, { level: recipe.level })}
                </p>
              ) : chips < recipe.chipCost ? (
                <p className="muted">
                  {fill(texts.ui.collection.fuseChips, {
                    chips: formatNumber(recipe.chipCost),
                    have: formatNumber(chips),
                  })}
                </p>
              ) : null}
              <button
                className="button button-primary"
                type="button"
                disabled={
                  first.level < recipe.level ||
                  second.level < recipe.level ||
                  chips < recipe.chipCost
                }
                onClick={() => setConfirming(true)}
              >
                {fill(texts.ui.collection.fuseInto, {
                  species: texts.species[recipe.result] ?? recipe.result,
                })}
              </button>
              {confirming && preview?.kind === 'fused' ? (
                <Confirm
                  title={fill(texts.ui.collection.fuseTitle, {
                    species: texts.species[recipe.result] ?? recipe.result,
                  })}
                  confirm={texts.ui.collection.fuseConfirm}
                  // J2 and INV8: a favorite parent locks the confirmation for 5 s.
                  {...(first.favorite || second.favorite ? { lockSeconds: 5 } : {})}
                  onCancel={() => setConfirming(false)}
                  onConfirm={async () => {
                    setConfirming(false)
                    const response = await run(() => api.fuse(first.id, second.id))
                    if (response) {
                      await act(async () => response.state)
                      setFusion([])
                      setSelected(response.result.digimon)
                    }
                  }}
                >
                  <p>
                    {fill(texts.ui.collection.fusePreview, {
                      level: formatNumber(preview.digimon.level),
                      size: formatSize(preview.digimon.size),
                      grade: preview.digimon.origin?.grade ?? '',
                      chips: formatNumber(recipe.chipCost),
                    })}
                  </p>
                  <p className="error">
                    {fill(texts.ui.collection.fuseWarning, {
                      first: texts.species[first.species] ?? first.species,
                      second: texts.species[second.species] ?? second.species,
                    })}
                  </p>
                  {first.favorite || second.favorite ? (
                    <p className="error">{texts.ui.collection.fuseFavorite}</p>
                  ) : null}
                </Confirm>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function EggsScreen({ state, api, act, run, now }: ScreenProps) {
  const [protect, setProtect] = useState(false)
  // BAL4: an attempt that can break the egg unprotected waits for the player's word.
  const [asking, setAsking] = useState<{
    egg: string
    step: 'unprotected' | 'noProtection'
  } | null>(null)
  const [outcome, setOutcome] = useState<string | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const energy = state.inventory.energy
  const pickedEggs = state.eggs.filter((egg) => picked.includes(egg.id) && !egg.favorite)
  const askedEgg = state.eggs.find((egg) => egg.id === asking?.egg)
  const shown = state.eggs.find((egg) => egg.id === selected) ?? state.eggs[0]
  const attempt = async (id: string, protectIt: boolean) => {
    const response = await run(() => api.upgradeEgg(id, protectIt))
    if (!response) return
    await act(async () => response.state)
    setOutcome(texts.ui.eggs.outcome[response.result.outcome])
  }
  return (
    <div className="screen-body screen-fit eggs">
      <section className="screen-block" aria-label={texts.ui.eggs.hatchery}>
        <div className="egg-room">
          <div className="egg-hatch">
            <div className="screen-block-head">
              <h3 className="screen-block-title">{texts.ui.eggs.hatchery}</h3>
              <span className="chip energy-chip numeric">
                <ArtIcon name="data" size={22} />
                {texts.ui.resources.energy}: {formatNumber(energy)}
              </span>
              {pickedEggs.length ? (
                <button
                  className="button button-small"
                  type="button"
                  onClick={async () => {
                    // Only eggs still in the list and not favorite: one may have left since it was ticked.
                    await act(() =>
                      api.recycleEggs(
                        pickedEggs.filter((egg) => !egg.favorite).map((egg) => egg.id),
                      ),
                    )
                    setPicked([])
                  }}
                >
                  {fill(texts.ui.eggs.recycle, {
                    count: pickedEggs.length,
                    energy: formatNumber(recycleEnergy(pickedEggs)),
                  })}
                </button>
              ) : null}
            </div>
            <ul className="incubator-row">
              <IncubatorCard incubator={state.incubator} now={now} number={1} />
            </ul>
            {outcome ? <p className="stamp">{outcome}</p> : null}
            {askedEgg && asking?.step === 'noProtection' ? (
              <Confirm
                title={texts.ui.eggs.noProtectionTitle}
                confirm={texts.ui.eggs.noProtectionConfirm}
                onCancel={() => setAsking(null)}
                onConfirm={() => setAsking({ egg: askedEgg.id, step: 'unprotected' })}
              >
                <p>{texts.ui.eggs.noProtection}</p>
              </Confirm>
            ) : null}
            {askedEgg && asking?.step === 'unprotected' ? (
              <Confirm
                title={texts.ui.eggs.unprotectedTitle}
                confirm={texts.ui.eggs.unprotectedConfirm}
                onCancel={() => setAsking(null)}
                onConfirm={() => {
                  setAsking(null)
                  return attempt(askedEgg.id, false)
                }}
              >
                <p>
                  {fill(texts.ui.eggs.unprotected, {
                    grade: askedEgg.grade,
                    species: texts.species[askedEgg.line] ?? askedEgg.line,
                    to: askedEgg.upgrade + 1,
                    energy: formatNumber(upgradeCost(askedEgg.upgrade)),
                    chance: formatNumber(breakChance(askedEgg.upgrade) * 100),
                  })}
                </p>
              </Confirm>
            ) : null}
            {shown ? (
              <ul className="egg-tray">
                {state.eggs.map((egg) => {
                  const name = texts.species[egg.line] ?? egg.line
                  return (
                    <li key={egg.id} className="egg-tile" data-shown={egg.id === shown.id}>
                      <button
                        type="button"
                        className="egg-pick"
                        aria-pressed={egg.id === shown.id}
                        aria-label={fill(texts.ui.eggs.pick, {
                          grade: egg.grade,
                          upgrade: egg.upgrade,
                          species: name,
                        })}
                        onClick={() => setSelected(egg.id)}
                      >
                        <LineArt kind="eggs" line={egg.line} size={64} />
                        <GradeGem grade={egg.grade} />
                        <UpgradePips upgrade={egg.upgrade} />
                        {egg.favorite ? (
                          <span className="egg-favorite" aria-hidden="true">
                            ★
                          </span>
                        ) : null}
                      </button>
                      <input
                        className="egg-recycle"
                        type="checkbox"
                        checked={picked.includes(egg.id)}
                        disabled={egg.favorite}
                        aria-label={fill(texts.ui.eggs.select, { grade: egg.grade, species: name })}
                        onChange={(event) =>
                          setPicked((current) =>
                            event.target.checked
                              ? [...current, egg.id]
                              : current.filter((id) => id !== egg.id),
                          )
                        }
                      />
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="muted">{texts.ui.eggs.none}</p>
            )}
          </div>
          {shown ? (
            <EggDetail
              egg={shown}
              energy={energy}
              incubatorBusy={state.incubator !== null}
              protect={protect}
              protections={state.inventory.protections}
              onProtect={setProtect}
              onFavorite={() => act(() => api.setEggFavorite(shown.id, !shown.favorite))}
              onIncubate={() => act(() => api.incubate(shown.id))}
              onUpgrade={() => {
                const covered = protect && state.inventory.protections > 0
                if (covered || breakChance(shown.upgrade) === 0) {
                  return attempt(shown.id, covered)
                }
                setAsking({ egg: shown.id, step: protect ? 'noProtection' : 'unprotected' })
              }}
            />
          ) : null}
        </div>
      </section>
      <DnaLab state={state} api={api} act={act} />
    </div>
  )
}

// One incubator: the egg wobbling inside with the time left, or the free slot.
function IncubatorCard(props: { incubator: GameState['incubator']; now: number; number: number }) {
  const { incubator, now } = props
  return (
    <li className="incubator-card" data-busy={incubator !== null}>
      <span className="incubator-card-art">
        {incubator ? (
          <span className="incubator-card-egg">
            <LineArt kind="eggs" line={incubator.line} size={56} />
          </span>
        ) : (
          <ArtIcon name="incubator-free" size={60} />
        )}
      </span>
      <span className="incubator-card-body">
        <span className="incubator-card-title">
          {fill(texts.ui.eggs.incubator, { number: props.number })}
        </span>
        {incubator ? (
          <>
            <span className="incubator-card-line">
              {texts.species[incubator.line]}
              <GradeGem grade={incubator.grade} upgrade={incubator.upgrade} />
            </span>
            <span className="numeric muted small">
              {now >= incubator.readyAt
                ? texts.ui.incubator.hatching
                : fill(texts.ui.incubator.left, { time: formatDuration(incubator.readyAt - now) })}
            </span>
            <Bar
              value={Math.min(now, incubator.readyAt) - incubator.startedAt}
              max={incubator.readyAt - incubator.startedAt}
              tone="progress"
              label={texts.ui.incubator.title}
            />
          </>
        ) : (
          <span className="muted small">{texts.ui.eggs.incubatorFree}</span>
        )}
      </span>
    </li>
  )
}

type SortBy = 'amount' | 'name'

// Amount first (the default) or by name: how DNA and the bag order their tiles.
function SortToggle(props: { sort: SortBy; onSort: (sort: SortBy) => void }) {
  return (
    <fieldset className="filter-group" aria-label={texts.ui.eggs.sort}>
      {(['amount', 'name'] as const).map((id) => (
        <button
          key={id}
          type="button"
          className="filter-chip"
          aria-pressed={props.sort === id}
          onClick={() => props.onSort(id)}
        >
          {id === 'amount' ? texts.ui.eggs.sortAmount : texts.ui.eggs.sortName}
        </button>
      ))}
    </fieldset>
  )
}

// The DNA of every line in compact tiles, sorted by amount or name; the picked line turns into an
// egg or into energy in the panel beside it.
function DnaLab({ state, api, act }: Pick<ScreenProps, 'state' | 'api' | 'act'>) {
  const [sort, setSort] = useState<SortBy>('amount')
  const [picked, setPicked] = useState<string | null>(null)
  const panelId = useId()
  const nameOf = (line: string) => texts.species[line] ?? line
  const lines = Object.entries(state.dna).sort(([a, x], [b, y]) =>
    sort === 'amount'
      ? y - x || nameOf(a).localeCompare(nameOf(b))
      : nameOf(a).localeCompare(nameOf(b)),
  )
  const current = lines.find(([line]) => line === picked) ?? lines[0]
  return (
    <section className="screen-block dna-lab" aria-label={texts.ui.eggs.dna}>
      {current ? (
        <div className="dna-room">
          <div className="dna-list">
            <div className="screen-block-head">
              <h3 className="screen-block-title">{texts.ui.eggs.dna}</h3>
              <SortToggle sort={sort} onSort={setSort} />
            </div>
            <ul className="dna-grid">
              {lines.map(([line, amount]) => {
                const eggs = Math.floor(amount / DNA_PER_EGG)
                return (
                  <li key={line}>
                    <button
                      type="button"
                      className="dna-tile"
                      data-ready={eggs > 0}
                      aria-pressed={line === current[0]}
                      aria-label={fill(texts.ui.eggs.dnaPick, {
                        species: nameOf(line),
                        count: formatNumber(amount),
                      })}
                      onClick={() => {
                        setPicked(line)
                        revealOnPhone(panelId)
                      }}
                    >
                      <LineArt kind="dna" line={line} size={36} />
                      <span className="dna-tile-name">{nameOf(line)}</span>
                      <span className="dna-tile-bar">
                        <span
                          className="dna-tile-fill"
                          style={
                            { '--ratio': eggs > 0 ? 1 : amount / DNA_PER_EGG } as CSSProperties
                          }
                        />
                      </span>
                      <span className="dna-tile-count numeric">{formatNumber(amount)}</span>
                      {eggs > 0 ? (
                        <span className="dna-tile-eggs numeric" aria-hidden="true">
                          <LineArt kind="eggs" line={line} size={18} />×{formatNumber(eggs)}
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <DnaConvert
            id={panelId}
            line={current[0]}
            amount={current[1]}
            state={state}
            api={api}
            act={act}
          />
        </div>
      ) : (
        <p className="muted">{texts.ui.resources.noDna}</p>
      )}
    </section>
  )
}

// What the picked DNA becomes: an egg of its line, or energy for any egg.
function DnaConvert(props: {
  id: string
  line: string
  amount: number
  state: GameState
  api: Api
  act: Act
}) {
  const { line, amount, state, api, act } = props
  const name = texts.species[line] ?? line
  // Below an egg's worth, all of it is the natural pick; above, what is left after the eggs.
  const spare = amount < DNA_PER_EGG ? amount : amount % DNA_PER_EGG || DNA_PER_EGG
  const [chosen, setChosen] = useState<{ line: string; count: number } | null>(null)
  const count = Math.min(amount, chosen?.line === line ? chosen.count : spare)
  const choose = (value: number) =>
    setChosen({ line, count: Math.max(0, Math.min(amount, Math.floor(value) || 0)) })
  // Short DNA shows on the tile's bar; only the reasons the tile can't show get words.
  const blocked =
    state.account.bits < BITS_PER_EGG
      ? fill(texts.ui.eggs.missingBits, {
          count: formatNumber(BITS_PER_EGG - state.account.bits),
        })
      : state.eggs.length >= EGG_LIMIT
        ? fill(texts.ui.eggs.trayFull, { limit: EGG_LIMIT })
        : null
  return (
    <article id={props.id} className="dna-convert" aria-label={name}>
      <header className="dna-convert-head">
        <LineArt kind="dna" line={line} size={36} />
        <span className="dna-convert-name">{name}</span>
        <span className="dna-convert-count numeric">{formatNumber(amount)}</span>
      </header>
      <div className="dna-option">
        <span className="dna-option-art">
          <LineArt kind="eggs" line={line} size={44} />
        </span>
        <div className="dna-option-body">
          <h4>{fill(texts.ui.eggs.eggOf, { species: name })}</h4>
          <p className="dna-cost numeric">
            <span className="dna-cost-part">
              <LineArt kind="dna" line={line} size={20} />
              {fill(texts.ui.eggs.costDna, { count: formatNumber(DNA_PER_EGG) })}
            </span>
            <span className="dna-cost-plus" aria-hidden="true">
              +
            </span>
            <span className="dna-cost-part">
              <ArtIcon name="bits" size={20} />
              {fill(texts.ui.eggs.costBits, { count: formatNumber(BITS_PER_EGG) })}
            </span>
          </p>
          {blocked ? <p className="dna-blocked">{blocked}</p> : null}
        </div>
        <button
          className="button button-primary dna-option-go"
          type="button"
          disabled={amount < DNA_PER_EGG || blocked !== null}
          onClick={() => act(() => api.convertToEgg(line))}
        >
          {texts.ui.eggs.buyEgg}
        </button>
      </div>
      <div className="dna-option">
        <span className="dna-option-art">
          <ArtIcon name="data" size={44} />
        </span>
        <div className="dna-option-body">
          <h4>{texts.ui.eggs.energyTitle}</h4>
          <div className="dna-energy-pick">
            <input
              type="range"
              min={0}
              max={amount}
              value={count}
              aria-hidden="true"
              tabIndex={-1}
              onChange={(event) => choose(Number(event.target.value))}
            />
            <input
              className="energy-amount numeric"
              type="number"
              step={1}
              min={0}
              max={amount}
              value={count}
              aria-label={fill(texts.ui.eggs.energyAmount, { species: name })}
              onChange={(event) => choose(Number(event.target.value))}
            />
          </div>
        </div>
        <button
          className="button dna-option-go"
          type="button"
          disabled={count < 1}
          onClick={() => act(() => api.convertToEnergy(line, count))}
        >
          {fill(texts.ui.eggs.toEnergy, { count: formatNumber(count) })}
        </button>
      </div>
    </article>
  )
}

const UPGRADE_STEPS = 10

function UpgradePips({ upgrade }: { upgrade: number }) {
  return (
    <span className="egg-pips" aria-hidden="true">
      {Array.from({ length: UPGRADE_STEPS }, (_, step) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the pips are fixed positions.
        <span key={step} data-on={step < upgrade} />
      ))}
    </span>
  )
}

// The egg picked on the tray: the size it hatches into, its upgrade and where it goes next.
function EggDetail(props: {
  egg: GameState['eggs'][number]
  energy: number
  incubatorBusy: boolean
  protect: boolean
  protections: number
  onProtect: (on: boolean) => void
  onFavorite: () => void
  onUpgrade: () => void
  onIncubate: () => void
}) {
  const { egg, energy, incubatorBusy } = props
  const name = texts.species[egg.line] ?? egg.line
  const range = sizeRange(egg)
  const maxed = egg.upgrade >= UPGRADE_STEPS
  const cost = maxed ? 0 : upgradeCost(egg.upgrade)
  const chance = maxed ? 0 : breakChance(egg.upgrade)
  const span = SIZE_MAX - SIZE_MIN
  return (
    <article className="egg-detail" aria-label={name}>
      <div className="egg-detail-head">
        <span className="egg-detail-art">
          <LineArt kind="eggs" line={egg.line} size={72} />
        </span>
        <div className="egg-detail-name">
          <h4>{name}</h4>
          <GradeGem grade={egg.grade} upgrade={egg.upgrade} />
        </div>
        <button
          className="button button-small egg-star"
          type="button"
          aria-pressed={egg.favorite}
          aria-label={fill(
            egg.favorite ? texts.ui.collection.favoriteOff : texts.ui.collection.favoriteOn,
            { name },
          )}
          onClick={props.onFavorite}
        >
          {egg.favorite ? '★' : '☆'}
        </button>
      </div>
      <div className="size-ruler">
        <span className="size-ruler-label muted small">{texts.ui.eggs.size}</span>
        <span className="size-ruler-track">
          <span
            className="size-ruler-band"
            data-grade={egg.grade}
            style={
              {
                '--from': (range.min - SIZE_MIN) / span,
                '--to': (range.max - SIZE_MIN) / span,
              } as CSSProperties
            }
          />
        </span>
        <span className="size-ruler-scale numeric muted small">
          <span>{SIZE_MIN}%</span>
          <span className="size-ruler-range">{fill(texts.ui.eggs.range, range)}</span>
          <span>{SIZE_MAX}%</span>
        </span>
      </div>
      <UpgradePips upgrade={egg.upgrade} />
      <div className="egg-risk-row">
        <p className="egg-risk muted small numeric">
          {maxed
            ? texts.ui.eggs.maxed
            : chance > 0
              ? fill(texts.ui.eggs.breakRisk, { chance: formatNumber(chance * 100) })
              : texts.ui.eggs.noRisk}
        </p>
        {maxed ? null : (
          <label className="protect">
            <input
              type="checkbox"
              checked={props.protect}
              onChange={(event) => props.onProtect(event.target.checked)}
            />
            <ArtIcon name="protection" size={22} />
            {texts.ui.eggs.protect} ({formatNumber(props.protections)})
          </label>
        )}
      </div>
      <div className="egg-actions">
        <button
          className="button button-small"
          type="button"
          disabled={maxed || energy < cost}
          onClick={props.onUpgrade}
        >
          {fill(texts.ui.eggs.upgrade, { energy: formatNumber(cost) })}
        </button>
        <button
          className="button button-primary"
          type="button"
          disabled={incubatorBusy}
          onClick={props.onIncubate}
        >
          {texts.ui.eggs.incubate}
        </button>
      </div>
    </article>
  )
}

function BossScreen({ state, act, api }: ScreenProps) {
  return (
    <div className="screen-body">
      <p>{texts.ui.bossScreen.howItWorks}</p>
      <p className="muted">{texts.ui.bossScreen.defeat}</p>
      <section aria-label={texts.ui.bossScreen.queue}>
        <h3 className="subhead">
          {texts.ui.bossScreen.queue}{' '}
          <span className="numeric muted">{formatNumber(state.bossEggs.length)}</span>
        </h3>
        <p className="muted small">{fill(texts.ui.bossScreen.queueHint, { limit: EGG_LIMIT })}</p>
        {state.bossEggs.length ? (
          <ul className="egg-list">
            {state.bossEggs.map((egg) => (
              <li key={egg.id}>
                <div className="egg-badge">
                  <LineArt kind="eggs" line={egg.line} size={40} />
                  <GradeGem grade={egg.grade} />
                </div>
                <span>{texts.species[egg.line] ?? egg.line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">{texts.ui.bossScreen.empty}</p>
        )}
        {state.bossEggs.length ? (
          <button
            className="button button-primary"
            type="button"
            onClick={() => act(() => api.claimBossEggs())}
          >
            {texts.ui.bossScreen.rescue}
          </button>
        ) : null}
      </section>
    </div>
  )
}

// The potion shop, then the bag: DNA per line, energy, chips and protections.
function ItemsScreen({ state, act, api }: ScreenProps) {
  return (
    <div className="screen-body screen-fit">
      <PotionsControl state={state} act={act} api={api} />
      <Bag state={state} />
    </div>
  )
}

// Everything the account holds besides potions, in compact tiles: chips, energy, protections, DNA.
function Bag({ state }: { state: GameState }) {
  const [sort, setSort] = useState<SortBy>('amount')
  const entries = [
    ...Object.entries(state.inventory.chips).map(([chip, count]) => ({
      key: chip,
      art: <ArtIcon name="items" size={36} />,
      name: texts.chips[chip] ?? chip,
      count,
      ready: false,
    })),
    {
      key: 'energy',
      art: <ArtIcon name="data" size={36} />,
      name: texts.ui.resources.energy,
      count: state.inventory.energy,
      ready: false,
    },
    {
      key: 'protections',
      art: <ArtIcon name="protection" size={36} />,
      name: texts.ui.resources.protections,
      count: state.inventory.protections,
      ready: false,
    },
    ...Object.entries(state.dna).map(([line, count]) => ({
      key: `dna-${line}`,
      art: <LineArt kind="dna" line={line} size={36} />,
      name: fill(texts.ui.resources.lineDna, { species: texts.species[line] ?? line }),
      count,
      ready: count >= DNA_PER_EGG,
    })),
  ]
    .filter(({ count }) => count > 0)
    .sort((a, b) =>
      sort === 'amount'
        ? b.count - a.count || a.name.localeCompare(b.name)
        : a.name.localeCompare(b.name),
    )
  return (
    <section className="screen-block bag" aria-label={texts.ui.resources.bag}>
      <div className="screen-block-head">
        <h3 className="screen-block-title">{texts.ui.resources.bag}</h3>
        <SortToggle sort={sort} onSort={setSort} />
      </div>
      {entries.length ? (
        <ul className="bag-grid">
          {entries.map((entry) => (
            <li key={entry.key} className="bag-tile" data-ready={entry.ready}>
              {entry.art}
              <span className="bag-tile-name">{entry.name}</span>
              <span className="bag-tile-count numeric">{formatNumber(entry.count)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">{texts.ui.resources.bagEmpty}</p>
      )}
    </section>
  )
}

// What a milestone gives, in the player's words.
function rewardText(milestone: Milestone, partner: string | undefined): string {
  const words = texts.ui.tamersScreen
  return [
    milestone.bits ? fill(words.rewardBits, { count: formatNumber(milestone.bits) }) : null,
    milestone.potions
      ? fill(words.rewardPotions, {
          count: milestone.potions.count,
          potion: texts.ui.potions.names[milestone.potions.kind],
        })
      : null,
    milestone.chips ? fill(words.rewardChips, { count: milestone.chips }) : null,
    milestone.protections ? fill(words.rewardProtection, { count: milestone.protections }) : null,
    milestone.partnerEgg && partner
      ? fill(words.rewardEgg, {
          grade: milestone.partnerEgg,
          species: texts.species[partner] ?? '',
        })
      : null,
  ]
    .filter(Boolean)
    .join(' · ')
}

// Bronze for the first stretch of a track, then silver, gold, and the legend medal for its last.
function medalOf(index: number, count: number): IconArt {
  if (index === count - 1) return 'medal-legend'
  if (index < count * 0.3) return 'medal-bronze'
  return index < count * 0.6 ? 'medal-silver' : 'medal-gold'
}

// How far along the line the level sits: each medal stands at the middle of its column.
function trackFill(milestones: readonly Milestone[], level: number): number {
  const count = milestones.length
  const index = milestones.findLastIndex((milestone) => milestone.level <= level)
  if (index < 0) return (level / (milestones[0]?.level ?? 1)) * (0.5 / count)
  const from = milestones[index]?.level ?? 0
  const to = milestones[index + 1]?.level
  if (to === undefined) return 1
  return (index + 0.5 + (level - from) / (to - from)) / count
}

// A track of milestones, each claimed by hand once its level is reached (PROG5). The account's
// track runs as a line of medals; a Tamer's sits as a row of tiles on its card.
function MilestoneTrack(props: {
  title: string
  layout: 'line' | 'tiles'
  track: string
  level: number
  milestones: readonly Milestone[]
  claimed: readonly number[]
  partner?: string | undefined
  act: Act
  api: Api
}) {
  const { title, layout, track, level, milestones, claimed, partner, act, api } = props
  const style = {
    '--count': milestones.length,
    '--fill': trackFill(milestones, level),
  } as CSSProperties
  const line = layout === 'line'
  return (
    <section
      className={`milestones milestones-${layout} ${line ? 'screen-block' : ''}`}
      aria-label={title}
    >
      {line ? (
        <div className="screen-block-head">
          <h3 className="screen-block-title">{title}</h3>
          <span className="chip numeric">
            {fill(texts.ui.tamer.level, { level: formatNumber(level) })}
          </span>
        </div>
      ) : (
        <h4 className="subhead">{title}</h4>
      )}
      <div className="milestone-scroll">
        <ol className="milestone-track" style={style}>
          {milestones.map((milestone, index) => {
            const done = claimed.includes(milestone.level)
            const reached = level >= milestone.level
            return (
              <li key={milestone.level} data-state={done ? 'done' : reached ? 'open' : 'locked'}>
                <span className="milestone-medal">
                  <ArtIcon name={medalOf(index, milestones.length)} size={44} />
                  {done ? (
                    <span className="milestone-check" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                </span>
                <span className="milestone-level numeric">
                  {fill(texts.ui.tamersScreen.at, { level: milestone.level })}
                </span>
                <span className="milestone-reward">{rewardText(milestone, partner)}</span>
                {done ? (
                  <span className="visually-hidden">{texts.ui.tamersScreen.claimed}</span>
                ) : reached ? (
                  <button
                    className="button button-small button-primary milestone-claim"
                    type="button"
                    onClick={() => act(() => api.claimMilestone(track, milestone.level))}
                  >
                    {texts.ui.tamersScreen.claim}
                  </button>
                ) : null}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

function TamersScreen({ state, api, act }: ScreenProps) {
  const [picked, setPicked] = useState(state.account.activeTamer)
  const shown = state.tamers.find(({ id }) => id === picked) ?? state.tamers[0]
  // The world's order keeps each starter group's pair side by side.
  const order = Object.keys(world.tamers)
  const roster = [...state.tamers].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  const heroId = useId()
  const pick = (id: string) => {
    setPicked(id)
    revealOnPhone(heroId)
  }
  // The Tamer stands on the ground of the map the team farms, or of the first map from the Hub.
  const ground = sprites.backgrounds[state.farm.map] ?? sprites.backgrounds[world.maps[0]?.id ?? '']
  return (
    <div className="screen-body screen-fit tamers">
      <MilestoneTrack
        title={texts.ui.tamersScreen.accountTrack}
        layout="line"
        track="account"
        level={state.account.level}
        milestones={world.tracks.account}
        claimed={state.milestones.account}
        act={act}
        api={api}
      />
      {shown ? (
        <TamerHero
          id={heroId}
          tamer={shown}
          ground={ground}
          active={shown.id === state.account.activeTamer}
          claimed={state.milestones.tamers[shown.id] ?? []}
          act={act}
          api={api}
        />
      ) : null}
      <ul className="tamer-roster" aria-label={texts.ui.tamersScreen.title}>
        {roster.map((tamer) => {
          const name = texts.tamers[tamer.id] ?? tamer.id
          const active = tamer.id === state.account.activeTamer
          return (
            <li key={tamer.id}>
              <button
                type="button"
                className="tamer-booth"
                data-active={active}
                aria-pressed={tamer.id === shown?.id}
                aria-label={fill(texts.ui.tamersScreen.pick, {
                  tamer: name,
                  level: formatNumber(tamer.level),
                })}
                onClick={() => pick(tamer.id)}
              >
                {active ? (
                  <span className="tamer-active-tag">{texts.ui.tamersScreen.active}</span>
                ) : null}
                <TamerPortrait tamer={tamer.id} height={84} animate={tamer.id === shown?.id} />
                <span className="tamer-booth-name">{name}</span>
                <span className="tamer-booth-level numeric">
                  {fill(texts.ui.tamer.level, { level: formatNumber(tamer.level) })}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// On a phone the detail sits under its list, out of sight of the tile just tapped.
function revealOnPhone(id: string) {
  if (!window.matchMedia?.('(max-width: 1080px)').matches) return
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  requestAnimationFrame(() =>
    document
      .getElementById(id)
      ?.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }),
  )
}

// The picked Tamer: on stage with its partner, then its level, passive, own milestones and the
// switch to make it active.
function TamerHero(props: {
  id: string
  tamer: GameState['tamers'][number]
  ground: string | undefined
  active: boolean
  claimed: readonly number[]
  act: Act
  api: Api
}) {
  const { id, tamer, active, act, api } = props
  const name = texts.tamers[tamer.id] ?? tamer.id
  const { passive, partner } = world.tamers[tamer.id] ?? {}
  const next = experienceToNext(tamer.level)
  return (
    <section id={id} className="screen-block tamer-hero" aria-label={name}>
      <TamerStage key={tamer.id} tamer={tamer.id} partner={partner} ground={props.ground} />
      <div className="tamer-sheet">
        <div className="tamer-sheet-head">
          <h3 className="tamer-sheet-name">{name}</h3>
          <span className="tamer-sheet-level">
            <span className="numeric">
              {fill(texts.ui.tamer.level, { level: formatNumber(tamer.level) })}
            </span>
            <Bar value={tamer.xp} max={next} tone="xp" label={texts.ui.tamer.xp} />
            <span className="tamer-sheet-xp numeric">
              {formatNumber(tamer.xp)} / {formatNumber(next)}
            </span>
          </span>
        </div>
        {passive ? (
          <span className="tamer-sheet-passive">
            {fill(texts.passives[passive.kind] ?? '', { bonus: Math.round(passive.bonus * 100) })}
          </span>
        ) : null}
        {partner ? (
          <span className="tamer-sheet-partner">
            {texts.ui.tamersScreen.partner}
            <span className="tamer-sheet-partner-name">{texts.species[partner]}</span>
          </span>
        ) : null}
        <MilestoneTrack
          title={fill(texts.ui.tamersScreen.tamerTrack, { tamer: name })}
          layout="tiles"
          track={tamer.id}
          level={tamer.level}
          milestones={world.tracks.tamer}
          claimed={props.claimed}
          partner={partner}
          act={act}
          api={api}
        />
        {active ? (
          <p className="tamer-sheet-active">{texts.ui.tamersScreen.activeNow}</p>
        ) : (
          <button
            className="button button-primary tamer-sheet-go"
            type="button"
            onClick={() => act(() => api.setTamer(tamer.id))}
          >
            {fill(texts.ui.tamersScreen.choose, { tamer: name })}
          </button>
        )}
      </div>
    </section>
  )
}

// The Tamer and its partner on the ground of a map. Keyed by the Tamer, so each pick plays the
// arrival again.
function TamerStage(props: {
  tamer: string
  partner: string | undefined
  ground: string | undefined
}) {
  const style = props.ground ? ({ '--ground': `url("${props.ground}")` } as CSSProperties) : {}
  return (
    <div className="tamer-stage" style={style} aria-hidden="true">
      <div className="tamer-stage-cast">
        <div className="tamer-stage-pair">
          {props.partner ? (
            <span className="tamer-stage-partner">
              <Portrait species={props.partner} height={160} animate />
            </span>
          ) : null}
          <span className="tamer-stage-tamer">
            <span className="tamer-stage-ring" />
            <TamerFigure tamer={props.tamer} />
          </span>
        </div>
      </div>
    </div>
  )
}

// A boss of one species twice reads "2× Dracomon", not the name twice.
function bossNames(boss: readonly { species: string }[]): string {
  const counts = new Map<string, number>()
  for (const { species } of boss) counts.set(species, (counts.get(species) ?? 0) + 1)
  return [...counts]
    .map(([species, count]) => {
      const name = texts.species[species] ?? species
      return count > 1 ? `${count}× ${name}` : name
    })
    .join(' + ')
}

function MapsScreen({ state, api, act }: ScreenProps) {
  const inHub = state.farm.status === 'stopped'
  return (
    <div className="screen-body maps">
      <div className="map-hub">
        <ArtIcon name="hub" size={36} />
        <div className="map-hub-text">
          <h3>{texts.hub}</h3>
          <span className="muted small">{texts.ui.mapsScreen.hubHint}</span>
        </div>
        <button
          className="button button-small"
          type="button"
          disabled={inHub}
          onClick={() => act(() => api.hub())}
        >
          {inHub ? texts.ui.mapsScreen.inHub : texts.ui.mapsScreen.goHub}
        </button>
      </div>
      <ul className="map-list">
        {world.maps.map((map) => {
          const name = texts.maps[map.id] ?? map.id
          const open = state.maps.includes(map.id)
          const here = state.farm.map === map.id && state.farm.status === 'farming'
          const missing = map.unlock.accountLevel - state.account.level
          const background = sprites.backgrounds[map.id]
          return (
            <li
              key={map.id}
              className="map-card"
              data-map={map.id}
              data-state={here ? 'here' : open ? 'open' : 'locked'}
            >
              <span
                className="map-ground"
                style={background ? { backgroundImage: `url("${background}")` } : undefined}
              />
              <div className="map-head">
                <h3>{name}</h3>
                <span className="map-tags">
                  <span className="chip numeric">{formatLevels(map.levels)}</span>
                  <span className="chip">
                    {map.reward === 'dna'
                      ? texts.ui.mapsScreen.rewardDna
                      : texts.ui.mapsScreen.rewardItems}
                  </span>
                </span>
              </div>
              <div className="map-enemies">
                {map.enemies.map((species) => (
                  <span key={species} className="map-standee">
                    <Portrait species={species} height={64} animate={open} />
                  </span>
                ))}
              </div>
              {map.boss ? (
                <div className="map-boss-stage">
                  <span className="map-boss-tag">
                    <ArtIcon name="boss" size={20} />
                    {texts.ui.battle.boss}
                  </span>
                  <span className="map-boss-sprites">
                    {map.boss.map(({ species }, index) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: a boss can repeat a species.
                      <Portrait key={index} species={species} height={84} animate={open} />
                    ))}
                  </span>
                  <span className="map-boss visually-hidden">
                    {fill(
                      state.bosses[map.id] === undefined
                        ? texts.ui.mapsScreen.boss
                        : texts.ui.mapsScreen.bossDown,
                      { species: bossNames(map.boss) },
                    )}
                  </span>
                </div>
              ) : (
                <p className="map-no-boss">{texts.ui.mapsScreen.noBoss}</p>
              )}
              <p className="map-foot">
                {here ? (
                  <>
                    <span className="live-dot" aria-hidden="true" />
                    <span>{texts.ui.mapsScreen.here}</span>
                  </>
                ) : open ? (
                  <>
                    <span>{texts.ui.mapsScreen.travelHint}</span>
                    <span className="map-go">{texts.ui.mapsScreen.travel}</span>
                  </>
                ) : (
                  <>
                    <ArtIcon name="lock" size={22} />
                    <span>
                      {fill(texts.ui.mapsScreen.locked, { level: map.unlock.accountLevel })}
                    </span>
                    <span className="map-missing numeric">
                      {missing === 1
                        ? texts.ui.mapsScreen.missingOne
                        : fill(texts.ui.mapsScreen.missing, { count: missing })}
                    </span>
                  </>
                )}
              </p>
              {open && !here ? (
                <button
                  className="map-hit"
                  type="button"
                  aria-label={fill(texts.ui.mapsScreen.travelTo, { map: name })}
                  onClick={() => act(() => api.farm(map.id))}
                />
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function CreditsScreen() {
  return (
    <div className="screen-body credits">
      <p>{texts.ui.credits.fan}</p>
      <p>{texts.ui.credits.rights}</p>
      <p className="muted">{texts.ui.credits.team}</p>
    </div>
  )
}
