import { fill, type IconArt, sprites, texts, world } from '@dmi/content'
import {
  BITS_PER_EGG,
  breakChance,
  DNA_PER_EGG,
  EGG_LIMIT,
  experienceToNext,
  fuse,
  hasRepeatedForm,
  MAX_DIGIMON_LEVEL,
  type Milestone,
  naturalStats,
  recycleEnergy,
  SIZE_RANGES,
  sizeRange,
  upgradeCost,
} from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { type CSSProperties, type ReactNode, useId, useState } from 'react'
import type { Api } from '../api'
import { isHunting } from '../battle/scene'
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
import { HuntsScreen } from './hunts'
import { DigimonFace, PotionsControl } from './panels'
import {
  describeBasic,
  describeEffects,
  describeTiming,
  describeTrait,
  describeTraits,
} from './skill'

export type ScreenId =
  | 'team'
  | 'swap'
  | 'order'
  | 'collection'
  | 'eggs'
  | 'items'
  | 'tamers'
  | 'maps'
  | 'hunts'
  | 'credits'
  | 'account'
  | 'admin'

/** Opens a screen; `focus` picks the Digimon a team screen starts on, or the Hunt report. */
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
  hunts: { title: texts.ui.huntsScreen.title, icon: 'hunts' },
  credits: { title: texts.ui.credits.title, icon: 'credits' },
  account: { title: texts.ui.account.title, icon: 'account' },
  admin: { title: texts.ui.admin.title, icon: 'admin' },
}

/** The screen the player opened, risen over the lower half of the table while the battle runs. */
export function Screens(
  props: ScreenProps & {
    screen: ScreenId
    focus?: string | undefined
    onClose: () => void
    onNotify: (text: string) => void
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
        {props.screen === 'hunts' ? <HuntsScreen {...props} /> : null}
        {props.screen === 'credits' ? <CreditsScreen /> : null}
        {props.screen === 'account' ? <AccountScreen {...props} /> : null}
        {props.screen === 'admin' ? <AdminScreen {...props} /> : null}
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

// The team in play as the cards under the field, one tab per Digimon, with the chosen one's sheet.
function TeamScreen(props: ScreenProps & { focus?: string | undefined }) {
  const { state, onOpen } = props
  const slots = [0, 1, 2].map((index) => {
    const id = state.farm.team[index]
    return id ? state.digimon.find((each) => each.id === id) : undefined
  })
  const team = teamOf(state)
  const locked = isHunting(state)
  const [selected, setSelected] = useState(props.focus ?? team[0]?.id)
  const digimon = team.find(({ id }) => id === selected) ?? team[0]
  return (
    <div className="screen-body team-screen">
      <section className="screen-block team-pick" aria-label={texts.ui.team.title}>
        <div className="team-cards">
          <div className="team-tabs" role="tablist" aria-label={texts.ui.team.title}>
            {team.map((each) => (
              <button
                key={each.id}
                type="button"
                role="tab"
                className={`member team-card ${each.hp === 0 ? 'member-fallen' : ''}`}
                data-affinity={world.species[each.species]?.affinity ?? 'free'}
                aria-selected={each.id === digimon?.id}
                onClick={() => setSelected(each.id)}
              >
                <DigimonFace digimon={each} />
              </button>
            ))}
          </div>
          {slots.slice(team.length).map((_, index) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: vacant slots have nothing else to key on.
              key={index}
              type="button"
              className="member member-vacant team-card"
              aria-label={texts.ui.dock.vacant}
              disabled={locked}
              onClick={() => onOpen('swap')}
            >
              <span>{texts.ui.team.empty}</span>
            </button>
          ))}
        </div>
        <div className="team-pick-actions">
          <button
            type="button"
            className="button dock-action"
            disabled={locked}
            onClick={() => onOpen('order')}
          >
            <ArtIcon name="edit" size={32} />
            {texts.ui.dock.edit}
          </button>
          <button
            type="button"
            className="button dock-action"
            disabled={locked}
            onClick={() => onOpen('swap')}
          >
            <ArtIcon name="swap" size={32} />
            {texts.ui.dock.swap}
          </button>
        </div>
        {locked ? <p className="muted small">{texts.ui.huntsScreen.lockedNote}</p> : null}
      </section>
      {digimon ? <DigimonSheet {...props} digimon={digimon} /> : null}
    </div>
  )
}

// The way back to the team, on top of both team editors.
function BackToTeam({ onOpen }: Pick<ScreenProps, 'onOpen'>) {
  return (
    <button
      className="button button-small button-quiet team-edit-back"
      type="button"
      onClick={() => onOpen('team')}
    >
      <Icon name="arrow-left" size={18} />
      {texts.ui.teamScreen.back}
    </button>
  )
}

// Cancel and save, the save lit only once something changed; a saved team returns to its screen.
function TeamEditActions(props: {
  changed: boolean
  disabled?: boolean
  onSave: () => Promise<GameState | null>
  act: Act
  onOpen: ScreenProps['onOpen']
}) {
  return (
    <div className="team-edit-actions">
      <button className="button button-quiet" type="button" onClick={() => props.onOpen('team')}>
        {texts.ui.teamScreen.cancel}
      </button>
      <button
        className="button button-primary"
        type="button"
        disabled={!props.changed || props.disabled}
        onClick={async () => {
          const next = await props.onSave()
          if (!next) return
          await props.act(async () => next)
          props.onOpen('team')
        }}
      >
        {texts.ui.teamScreen.save}
      </button>
    </div>
  )
}

// Swaps who plays: up to three, in slot order; the skill order keeps the ones that stay. A form
// already at its limit (INV7, H24) greys out instead of being refused by the server.
function SwapScreen({ state, api, act, run, onOpen }: ScreenProps) {
  const [chosen, setChosen] = useState<string[]>(state.farm.team)
  const byId = (id: string | undefined) => state.digimon.find((each) => each.id === id)
  const speciesOf = (id: string) => byId(id)?.species ?? ''
  const toggle = (id: string) =>
    setChosen((current) =>
      current.includes(id) ? current.filter((each) => each !== id) : [...current, id],
    )
  const blocked = (digimon: DigimonView) =>
    !chosen.includes(digimon.id) &&
    (chosen.length >= 3 ||
      hasRepeatedForm([...chosen.map(speciesOf), digimon.species], world.species))
  const order = [
    ...state.farm.skillOrder.filter((id) => chosen.includes(id)),
    ...chosen.filter((id) => !state.farm.skillOrder.includes(id)),
  ]
  const pool = [...state.digimon].sort((a, b) => b.level - a.level)
  return (
    <div className="screen-body team-edit">
      <BackToTeam onOpen={onOpen} />
      <section className="screen-block team-edit-hand" aria-label={texts.ui.teamScreen.swapTitle}>
        <ol className="team-edit-cards">
          {[0, 1, 2].map((slot) => {
            const digimon = byId(chosen[slot])
            const name = digimon ? (texts.species[digimon.species] ?? digimon.species) : ''
            return (
              <li key={digimon?.id ?? `vacant-${slot}`}>
                {digimon ? (
                  <button
                    type="button"
                    className={`member team-card ${digimon.hp === 0 ? 'member-fallen' : ''}`}
                    data-affinity={world.species[digimon.species]?.affinity ?? 'free'}
                    aria-label={fill(texts.ui.teamScreen.remove, { name })}
                    onClick={() => toggle(digimon.id)}
                  >
                    <DigimonFace digimon={digimon} />
                    <span className="team-edit-out" aria-hidden="true">
                      <Icon name="close" size={16} />
                    </span>
                  </button>
                ) : (
                  <span className="member member-vacant team-card">
                    <span>{fill(texts.ui.teamScreen.slot, { slot: slot + 1 })}</span>
                  </span>
                )}
              </li>
            )
          })}
        </ol>
        <TeamEditActions
          changed={chosen.join() !== state.farm.team.join()}
          disabled={chosen.length === 0}
          onSave={() => run(() => api.setTeam(chosen, order))}
          act={act}
          onOpen={onOpen}
        />
      </section>
      <section className="screen-block team-edit-pool" aria-label={texts.ui.teamScreen.pool}>
        <ul className="collection-grid">
          {pool.map((digimon) => {
            const slot = chosen.indexOf(digimon.id)
            const affinity = world.species[digimon.species]?.affinity ?? 'free'
            return (
              <li key={digimon.id}>
                <button
                  type="button"
                  className="collection-tile"
                  data-affinity={affinity}
                  aria-pressed={slot >= 0}
                  disabled={blocked(digimon)}
                  onClick={() => toggle(digimon.id)}
                >
                  <span className="collection-tile-level numeric">
                    {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })}
                  </span>
                  <span className="collection-tile-marks">
                    <ArtIcon name={`affinity-${affinity}`} size={22} />
                    {slot >= 0 ? <span className="team-edit-slot numeric">{slot + 1}</span> : null}
                  </span>
                  <span className="collection-tile-art">
                    <Portrait species={digimon.species} height={64} animate={slot >= 0} />
                  </span>
                  <span className="collection-tile-name">
                    {texts.species[digimon.species] ?? digimon.species}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
      <Presets state={state} api={api} act={act} />
    </div>
  )
}

// Saved teams with their settings, put back in play in one go (INV9, INV14).
function Presets({ state, api, act }: Pick<ScreenProps, 'state' | 'api' | 'act'>) {
  const [name, setName] = useState('')
  const nameId = useId()
  const speciesOf = (id: string) => state.digimon.find((each) => each.id === id)?.species
  return (
    <section className="screen-block presets" aria-label={texts.ui.teamScreen.presets}>
      <div className="screen-block-head">
        <h3 className="screen-block-title" title={texts.ui.teamScreen.presetsHint}>
          {texts.ui.teamScreen.presets}
        </h3>
        <form
          className="preset-save"
          onSubmit={async (event) => {
            event.preventDefault()
            await act(() => api.savePreset(name.trim()))
            setName('')
          }}
        >
          <label htmlFor={nameId} className="visually-hidden">
            {texts.ui.teamScreen.presetName}
          </label>
          <input
            id={nameId}
            type="text"
            maxLength={20}
            placeholder={texts.ui.teamScreen.presetName}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button className="button button-small" type="submit" disabled={!name.trim()}>
            {texts.ui.teamScreen.presetSave}
          </button>
        </form>
      </div>
      {state.presets.length ? (
        <ul className="preset-list">
          {state.presets.map((preset) => (
            <li key={preset.id} data-valid={preset.valid}>
              <span className="preset-faces" aria-hidden="true">
                {preset.team.map((id) => {
                  const species = speciesOf(id)
                  return species ? (
                    <span
                      key={id}
                      className="preset-face"
                      data-affinity={world.species[species]?.affinity ?? 'free'}
                    >
                      <Portrait species={species} height={34} />
                    </span>
                  ) : null
                })}
              </span>
              <span className="preset-text">
                <span className="team-name">{preset.name}</span>
                <span className="muted small">
                  {preset.valid ? texts.tamers[preset.tamer] : texts.ui.teamScreen.presetBlocked}
                </span>
              </span>
              <button
                className="button button-small"
                type="button"
                disabled={!preset.valid || isHunting(state)}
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
    </section>
  )
}

// The order the skills fire in when the bar fills, apart from the field order: the cards in a row,
// each one able to pass the one before it.
function OrderScreen({ state, api, act, run, onOpen }: ScreenProps) {
  const [order, setOrder] = useState<string[]>(state.farm.skillOrder)
  // Swaps a Digimon with the one before it in the skill order.
  const moveUp = (index: number) => {
    const previous = order[index - 1]
    const current = order[index]
    if (previous === undefined || current === undefined) return
    setOrder(order.with(index - 1, current).with(index, previous))
  }
  const digimonOf = (id: string) => state.digimon.find((each) => each.id === id)
  return (
    <div className="screen-body team-edit">
      <BackToTeam onOpen={onOpen} />
      <section className="screen-block team-edit-hand team-order">
        <p className="sheet-trigger team-order-head">
          <span className="trigger-item">
            <span className="trigger-bar" aria-hidden="true" />
            {texts.ui.sheet.fullBar}
          </span>
          <span className="trigger-item">
            <ArtIcon name="boss" size={20} />
            {texts.ui.sheet.bossOnly}
          </span>
        </p>
        <ol className="team-edit-cards skill-order" aria-label={texts.ui.teamScreen.skillOrder}>
          {order.map((id, index) => {
            const digimon = digimonOf(id)
            if (!digimon) return null
            const name = texts.species[digimon.species] ?? digimon.species
            return (
              <li key={id}>
                <span className="skill-order-rank numeric" aria-hidden="true">
                  {index + 1}
                </span>
                <span
                  className="member team-card"
                  data-affinity={world.species[digimon.species]?.affinity ?? 'free'}
                >
                  <DigimonFace digimon={digimon} />
                </span>
                <span className="skill-order-name">
                  {texts.skills[digimon.species] ?? texts.ui.sheet.skillUnnamed}
                </span>
                {index > 0 ? (
                  <button
                    type="button"
                    className="skill-order-move"
                    aria-label={fill(texts.ui.teamScreen.moveUp, { name })}
                    onClick={() => moveUp(index)}
                  >
                    <Icon name="arrow-left" size={20} />
                  </button>
                ) : null}
              </li>
            )
          })}
        </ol>
        <TeamEditActions
          changed={order.join() !== state.farm.skillOrder.join()}
          onSave={() => run(() => api.setTeam(state.farm.team, order))}
          act={act}
          onOpen={onOpen}
        />
      </section>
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

// The Digimon large on a floor lit in its affinity's color, with its level and affinity on top.
function DigimonStage({ digimon }: { digimon: DigimonView }) {
  const affinity = world.species[digimon.species]?.affinity ?? 'free'
  const fallen = digimon.hp === 0
  return (
    <div className="digi-stage" data-affinity={affinity} data-fallen={fallen} aria-hidden="true">
      <span className="digi-stage-level numeric">
        {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })}
      </span>
      <span className="digi-stage-affinity">
        <ArtIcon name={`affinity-${affinity}`} size={40} />
      </span>
      <span className="digi-stage-art">
        <Portrait species={digimon.species} height={150} animate={!fallen} />
      </span>
    </div>
  )
}

// What the Digimon is, read as one line: its attribute, stage, egg line and grade.
function DigimonKind(props: {
  digimon: DigimonView
  line?: boolean
  size?: boolean
  inTeam?: boolean
}) {
  const { digimon } = props
  const species = world.species[digimon.species]
  if (!species) return null
  return (
    <p className="digimon-kind">
      <span className="digimon-kind-list">
        <span className="digimon-kind-item">{texts.ui.collection.affinity[species.affinity]}</span>
        <span className="digimon-kind-item">{texts.ui.collection.stage[species.stage]}</span>
        {props.line ? (
          <span className="digimon-kind-item">
            <LineArt kind="eggs" line={species.line} size={22} />
            {texts.species[species.line] ?? species.line}
          </span>
        ) : null}
        {props.size ? (
          <span className="digimon-kind-item numeric">
            {texts.ui.sheet.size} {formatSize(digimon.size)}
          </span>
        ) : null}
        {digimon.origin ? (
          <span className="digimon-kind-item" title={texts.ui.sheet.grade}>
            <GradeGem grade={digimon.origin.grade} upgrade={digimon.origin.upgrade} />
          </span>
        ) : null}
        {props.inTeam ? (
          <span className="digimon-kind-item digimon-kind-team">{texts.ui.collection.inTeam}</span>
        ) : null}
      </span>
    </p>
  )
}

type Evolution = (typeof world.evolutions)[number]

// One requirement of an evolution as a meter that fills toward it, with the full sentence kept for
// screen readers and for the button's name.
function EvolveNeed(props: { mark: ReactNode; now: number; need: number; text: string }) {
  const met = props.now >= props.need
  const share = Math.min(1, props.now / props.need)
  return (
    <span className="evolve-need" data-met={met}>
      <span className="evolve-need-mark" aria-hidden="true">
        {props.mark}
      </span>
      <span className="evolve-need-track" aria-hidden="true">
        <span className="evolve-need-fill" style={{ '--share': share } as CSSProperties} />
      </span>
      <span className="evolve-need-count numeric" aria-hidden="true">
        {formatNumber(Math.min(props.now, props.need))}/{formatNumber(props.need)}
      </span>
      <span className="visually-hidden">{props.text}</span>
    </span>
  )
}

// The next form on its own small stage, reached through a run of chevrons that light up once the
// level and the chips are there.
function EvolveStep(props: {
  digimon: DigimonView
  evolution: Evolution
  have: number
  title: string
  chevrons?: boolean
}) {
  const { digimon, evolution, have } = props
  const ready = digimon.level >= evolution.level && have >= evolution.chipCost
  return (
    <>
      {props.chevrons === false ? null : (
        <span className="evolve-arrow" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      <span className="evolve-art" aria-hidden="true">
        <Portrait species={evolution.to} height={64} animate={ready} />
      </span>
      <span className="evolve-body">
        <span className="evolve-title" data-long={props.title.length > 24}>
          {props.title}
        </span>
        <EvolveNeed
          mark={texts.ui.sheet.levelMark}
          now={digimon.level}
          need={evolution.level}
          text={fill(texts.ui.team.level, { level: evolution.level })}
        />
        <EvolveNeed
          mark={<ArtIcon name="items" size={22} />}
          now={have}
          need={evolution.chipCost}
          text={fill(texts.ui.collection.evolveChips, {
            have,
            count: evolution.chipCost,
            chip: texts.chips[evolution.chip] ?? evolution.chip,
          })}
        />
      </span>
    </>
  )
}

function DigimonSheet({ digimon, state, api, act, run }: ScreenProps & { digimon: DigimonView }) {
  const [notice, setNotice] = useState<string | null>(null)
  const [removed, setRemoved] = useState<string[]>([])
  const species = world.species[digimon.species]
  if (!species) return null
  const stats = naturalStats({ ...species, level: digimon.level, size: digimon.size })
  const trait = describeTrait(species)
  const inTeam = state.farm.team.includes(digimon.id)
  const evolutions = world.evolutions.filter(({ from }) => from === digimon.species)
  const name = texts.species[digimon.species] ?? digimon.species
  const toNext = experienceToNext(digimon.level)
  const capped = digimon.level >= MAX_DIGIMON_LEVEL
  return (
    <div className="sheet" data-affinity={species.affinity}>
      <div className="sheet-hero">
        <DigimonStage digimon={digimon} />
        <div className="sheet-id">
          <h3 className="sheet-name">{name}</h3>
          <DigimonKind digimon={digimon} line inTeam={inTeam} />
          <div className="sheet-meters">
            <span className="sheet-meter">
              <span className="sheet-meter-label">{texts.ui.collection.statNames.hp}</span>
              <Bar
                value={digimon.hp}
                max={digimon.maxHp}
                label={fill(texts.ui.team.hp, { species: name })}
              />
              <span className="numeric">
                {formatNumber(digimon.hp)} / {formatNumber(digimon.maxHp)}
              </span>
            </span>
            <span className="sheet-meter">
              <span className="sheet-meter-label">{texts.ui.tamer.xp}</span>
              <Bar
                value={capped ? toNext : digimon.xp}
                max={toNext}
                tone="xp"
                label={fill(texts.ui.team.xp, { species: name })}
              />
              <span className="numeric">
                {capped
                  ? texts.ui.sheet.maxLevel
                  : `${formatNumber(digimon.xp)} / ${formatNumber(toNext)}`}
              </span>
            </span>
            {digimon.reserve > 0 ? (
              <span className="sheet-reserve muted small">
                {fill(texts.ui.sheet.reserve, { xp: formatNumber(digimon.reserve) })}
              </span>
            ) : null}
          </div>
          <SizeGauge digimon={digimon} />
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
            {notice ? (
              <p className="sheet-notice muted small" role="status">
                {notice}
              </p>
            ) : null}
          </div>
        </div>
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
        <section className="sheet-move sheet-skill" aria-label={texts.ui.sheet.skill}>
          <div className="sheet-skill-head">
            <h4 className="subhead">
              {texts.ui.sheet.skill}
              <span className="sheet-skill-name">
                {texts.skills[digimon.species] ?? texts.ui.sheet.skillUnnamed}
              </span>
            </h4>
            <span className="sheet-trigger" title={texts.ui.sheet.skillHint}>
              <span className="trigger-item">
                <ArtIcon name="boss" size={20} />
                {texts.ui.sheet.bossOnly}
              </span>
              <span className="trigger-item">
                <span className="trigger-bar" aria-hidden="true" />
                {texts.ui.sheet.fullBar}
              </span>
            </span>
          </div>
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
          <p className="muted small">{describeTiming(species)}.</p>
        </section>
        {trait ? (
          <section className="sheet-move" aria-label={texts.ui.sheet.trait}>
            <h4 className="subhead" title={texts.ui.sheet.traitHint}>
              {texts.ui.sheet.trait}
              <span className="sheet-skill-name">{texts.traits[digimon.species]}</span>
            </h4>
            <p>{trait}</p>
          </section>
        ) : null}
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
                data-ready={levelMet && chipsMet}
                disabled={!levelMet || !chipsMet}
                onClick={async () => {
                  const response = await run(() => api.evolve(digimon.id, evolution.to))
                  if (!response) return
                  await act(async () => response.state)
                  setRemoved(response.result.removed)
                }}
              >
                <EvolveStep digimon={digimon} evolution={evolution} have={have} title={title} />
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

// The picked Digimon at a glance: on stage, its affinity, egg and size, its next step and the way
// into the full sheet.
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
      <DigimonStage digimon={digimon} />
      <div className="collection-peek-info">
        <h3>{name}</h3>
        <DigimonKind digimon={digimon} size inTeam={state.farm.team.includes(digimon.id)} />
      </div>
      {evolutions.length ? (
        <ul className="collection-peek-evolutions">
          {evolutions.map((next) => {
            const have = state.inventory.chips[next.chip] ?? 0
            return (
              <li
                key={next.to}
                className="evolve evolve-preview"
                data-affinity={world.species[next.to]?.affinity ?? 'free'}
                data-ready={digimon.level >= next.level && have >= next.chipCost}
              >
                <EvolveStep
                  digimon={digimon}
                  evolution={next}
                  have={have}
                  chevrons={false}
                  title={fill(texts.ui.collection.next, {
                    species: texts.species[next.to] ?? next.to,
                  })}
                />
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
  const peekId = useId()
  const sheetId = useId()
  const entryOf = (species: string) => world.species[species]
  const shown = sorted.filter(({ species }) => {
    const entry = entryOf(species)
    if (stage !== 'all' && entry?.stage !== stage) return false
    return affinities.length === 0 || affinities.includes(entry?.affinity as Affinity)
  })
  const countOf = (test: (entry: NonNullable<ReturnType<typeof entryOf>>) => boolean) =>
    state.digimon.filter(({ species }) => {
      const entry = entryOf(species)
      return entry ? test(entry) : false
    }).length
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
    <div className="screen-body screen-fit collection">
      <div className="collection-filters">
        <fieldset className="filter-group filter-stages" aria-label={texts.ui.sheet.stage}>
          {(['all', ...STAGES] as const).map((id) => (
            <button
              key={id}
              type="button"
              className="filter-chip"
              aria-pressed={stage === id}
              onClick={() => setStage(id)}
            >
              {id === 'all' ? texts.ui.collection.all : texts.ui.collection.stage[id]}
              <span className="filter-count numeric" aria-hidden="true">
                {id === 'all' ? state.digimon.length : countOf((entry) => entry.stage === id)}
              </span>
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
              <ArtIcon name={`affinity-${id}`} size={26} />
              {texts.ui.collection.affinity[id]}
              <span className="filter-count numeric" aria-hidden="true">
                {countOf((entry) => entry.affinity === id)}
              </span>
            </button>
          ))}
        </fieldset>
        <span className="collection-count numeric">
          {fill(texts.ui.collection.count, { count: formatNumber(shown.length) })}
        </span>
      </div>
      <div className="collection-room">
        <div className="screen-block collection-list">
          {shown.length ? (
            <ul className="collection-grid">
              {shown.map((each) => {
                const name = texts.species[each.species] ?? each.species
                const picked = each.id === digimon?.id
                const affinity = entryOf(each.species)?.affinity ?? 'free'
                return (
                  <li key={each.id}>
                    <button
                      type="button"
                      className="collection-tile"
                      data-affinity={affinity}
                      aria-pressed={picked}
                      onClick={() => pick(each.id)}
                    >
                      <span className="collection-tile-level numeric">
                        {fill(texts.ui.team.level, { level: formatNumber(each.level) })}
                      </span>
                      <span className="collection-tile-marks">
                        <ArtIcon name={`affinity-${affinity}`} size={22} />
                        {each.origin ? <GradeGem grade={each.origin.grade} /> : null}
                      </span>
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
        </div>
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
      <Jogress state={state} api={api} act={act} run={run} onFused={setSelected} />
    </div>
  )
}

// Two Champions of a recipe fuse into one (J1): the pair, a plus and the result as a formula,
// the Champions to pick from beside it.
function Jogress(props: {
  state: GameState
  api: Api
  act: Act
  run: ScreenProps['run']
  onFused: (id: string) => void
}) {
  const { state, api, act, run } = props
  const [fusion, setFusion] = useState<string[]>([])
  const [confirming, setConfirming] = useState(false)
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
  if (champions.length < 2) return null
  const slot = (species: string | undefined) => (
    <span
      className="fusion-slot"
      data-affinity={species ? (world.species[species]?.affinity ?? 'free') : 'free'}
      data-empty={!species}
    >
      {species ? <Portrait species={species} height={60} animate /> : '?'}
    </span>
  )
  return (
    <section className="screen-block fusion" aria-label={texts.ui.collection.fuse}>
      <div className="fusion-formula" aria-hidden="true">
        {slot(first?.species)}
        <span className="fusion-op">+</span>
        {slot(second?.species)}
        <span className="fusion-op">→</span>
        {slot(recipe?.result)}
      </div>
      <div className="fusion-side">
        <div className="screen-block-head">
          <h3 className="screen-block-title">{texts.ui.collection.fuse}</h3>
          <span className="muted small">{texts.ui.collection.fusePick}</span>
        </div>
        <div className="fusion-picks">
          {champions.map((each) => {
            const name = texts.species[each.species] ?? each.species
            const level = fill(texts.ui.team.level, { level: each.level })
            return (
              <button
                key={each.id}
                type="button"
                className="fusion-pick"
                data-affinity={world.species[each.species]?.affinity ?? 'free'}
                aria-label={`${name} ${level}`}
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
                <Portrait species={each.species} height={30} />
                <span className="fusion-pick-name">{name}</span>
                <span className="numeric muted">{level}</span>
              </button>
            )
          })}
        </div>
        {recipe && first && second ? (
          <div className="fusion-go">
            {first.level < recipe.level || second.level < recipe.level ? (
              <p className="muted small">
                {fill(texts.ui.collection.fuseLevel, { level: recipe.level })}
              </p>
            ) : chips < recipe.chipCost ? (
              <p className="muted small">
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
                first.level < recipe.level || second.level < recipe.level || chips < recipe.chipCost
              }
              onClick={() => setConfirming(true)}
            >
              {fill(texts.ui.collection.fuseInto, {
                species: texts.species[recipe.result] ?? recipe.result,
              })}
            </button>
          </div>
        ) : null}
      </div>
      {recipe && first && second && confirming && preview?.kind === 'fused' ? (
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
              props.onFused(response.result.digimon)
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
    </section>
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
      {state.bossEggs.length ? <BossEggQueue state={state} act={act} api={api} /> : null}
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

// The eggs farm bosses left wait here until the player rescues them (HUNT2, INV17).
function BossEggQueue({ state, act, api }: Pick<ScreenProps, 'state' | 'act' | 'api'>) {
  const words = texts.ui.boss
  return (
    <section className="screen-block boss-queue" aria-label={words.queue}>
      <div className="screen-block-head">
        <h3 className="screen-block-title">
          {words.queue} <span className="numeric muted">{formatNumber(state.bossEggs.length)}</span>
        </h3>
        <button
          className="button button-primary button-small"
          type="button"
          onClick={() => act(() => api.claimBossEggs())}
        >
          {words.rescue}
        </button>
      </div>
      <p className="muted small">{fill(words.queueHint, { limit: EGG_LIMIT })}</p>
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
    </section>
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

// Everything the account holds besides potions, in compact tiles: chips, energy, tickets,
// protections, DNA.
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
      key: 'tickets',
      art: <ArtIcon name="ticket" size={36} />,
      name: texts.ui.resources.tickets,
      count: state.inventory.tickets,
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
          locked={isHunting(state)}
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
  locked: boolean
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
            disabled={props.locked}
            title={props.locked ? texts.ui.huntsScreen.lockedNote : undefined}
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

// The egg lines a map's enemies drop DNA of, each once.
function linesOf(enemies: readonly string[]): string[] {
  return [...new Set(enemies.flatMap((species) => world.species[species]?.line ?? []))]
}

function MapsScreen({ state, api, act, run, onClose }: ScreenProps & { onClose: () => void }) {
  const hunting = isHunting(state)
  // A trip ends on the field, so the window gets out of the way once the team is there.
  const travel = async (map: string) => {
    const next = await run(() => api.farm(map))
    if (!next) return
    await act(async () => next)
    onClose()
  }
  const inHub = state.farm.status === 'stopped' && !hunting
  return (
    <div className="screen-body screen-fit maps">
      {hunting ? <p className="hunt-lock-note">{texts.ui.huntsScreen.lockedNote}</p> : null}
      <div className="map-hub">
        <ArtIcon name="hub" size={36} />
        <div className="map-hub-text">
          <h3>{texts.hub}</h3>
          <span className="muted small">{texts.ui.mapsScreen.hubHint}</span>
        </div>
        <button
          className="button button-small"
          type="button"
          disabled={inHub || hunting}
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
                <span className="map-levels numeric">{formatLevels(map.levels)}</span>
              </div>
              <span className="map-drops">
                {linesOf(map.enemies).map((line) => (
                  <LineArt key={line} kind="dna" line={line} size={40} />
                ))}
                <span className="visually-hidden">{texts.ui.mapsScreen.rewardDna}</span>
              </span>
              <div className="map-enemies">
                {map.enemies.map((species) => (
                  <span key={species} className="map-standee">
                    <Portrait species={species} height={64} animate={open} />
                  </span>
                ))}
              </div>
              {map.boss ? (
                <div className="map-boss-stage">
                  <span className="map-boss-sprites">
                    {map.boss.map(({ species }, index) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: a boss can repeat a species.
                      <span key={index} className="map-boss-sprite">
                        <Portrait species={species} height={92} animate={open} />
                      </span>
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
                  hunting ? null : (
                    <>
                      <span>{texts.ui.mapsScreen.travelHint}</span>
                      <span className="map-go">{texts.ui.mapsScreen.travel}</span>
                    </>
                  )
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
              {open && !here && !hunting ? (
                <button
                  className="map-hit"
                  type="button"
                  aria-label={fill(texts.ui.mapsScreen.travelTo, { map: name })}
                  onClick={() => void travel(map.id)}
                />
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const CREDITS: { art: IconArt; title: string; text: string }[] = [
  { art: 'fan', title: texts.ui.credits.fanTitle, text: texts.ui.credits.fan },
  { art: 'rights', title: texts.ui.credits.rightsTitle, text: texts.ui.credits.rights },
  { art: 'makers', title: texts.ui.credits.teamTitle, text: texts.ui.credits.team },
]

// Tamers and partners of the starter groups, walking the forest under the credits.
const PARADE: [tamer: string, species: string][] = [
  ['tai', 'agumon'],
  ['matt', 'gabumon'],
  ['takato', 'guilmon'],
  ['henry', 'terriermon'],
]

function CreditsScreen() {
  const ground = sprites.backgrounds.forest
  return (
    <div className="screen-body credits">
      <img className="credits-logo" src="/brand/logo.webp" alt={texts.gameTitle} />
      <p className="credits-lede">{texts.ui.credits.lede}</p>
      <div className="credits-cards">
        {CREDITS.map((credit) => (
          <section key={credit.art} className="credits-card">
            <ArtIcon name={credit.art} size={52} />
            <h3>{credit.title}</h3>
            <p>{credit.text}</p>
          </section>
        ))}
      </div>
      <ul
        className="credits-parade"
        style={ground ? ({ '--ground': `url("${ground}")` } as CSSProperties) : undefined}
        aria-hidden="true"
      >
        {PARADE.map(([tamer, species]) => (
          <li key={tamer}>
            <TamerPortrait tamer={tamer} height={96} animate />
            <Portrait species={species} height={72} animate />
          </li>
        ))}
      </ul>
    </div>
  )
}
