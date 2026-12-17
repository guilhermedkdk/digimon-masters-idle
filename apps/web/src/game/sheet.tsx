import { classification, fill, texts, world } from '@dmi/content'
import {
  type Evolution,
  experienceToNext,
  MAX_DIGIMON_LEVEL,
  MAX_UPGRADE,
  naturalStats,
  SIZE_RANGES,
  sizeRange,
} from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { type CSSProperties, Fragment, type ReactNode, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Api } from '../api'
import { ArtIcon, Bar, Closeup, Emblem, formatNumber, formatSize, MoveIcon, Portrait } from '../ui'
import { type EvolutionGain, EvolutionSequence } from './evolution'
import type { Act, Run } from './Game'
import { type LineageStep, lineageOf } from './lineage'
import { Move } from './move'
import { DigimonFace } from './panels'
import {
  basicMark,
  describeBasic,
  describeEffects,
  describeTiming,
  describeTrait,
  describeTraits,
  type MoveChange,
  moveChanges,
  skillKind,
  skillMark,
  traitMark,
} from './skill'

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

const PIPS = Array.from({ length: MAX_UPGRADE }, (_, index) => index)

// The size on the scale of every grade, with the band the origin egg allowed.
function SizeGauge({ digimon }: { digimon: DigimonView }) {
  const band = digimon.origin ? sizeRange(digimon.origin) : null
  return (
    <span className="sheet-meter sheet-size">
      <span className="sheet-meter-label">{texts.ui.sheet.size}</span>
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
      <span className="numeric">{formatSize(digimon.size)}</span>
      <span className="size-ends" aria-hidden="true">
        <span>{formatSize(SIZE_MIN)}</span>
        <span>{formatSize(SIZE_MAX)}</span>
      </span>
    </span>
  )
}

// Grade, upgrade and size as the one thing they are: the egg's letter spelled out, the marks of
// its upgrade, and the size inside the band that letter allowed.
function Quality({ digimon }: { digimon: DigimonView }) {
  const { origin } = digimon
  return (
    <section
      className="sheet-quality"
      aria-label={texts.ui.sheet.quality}
      data-grade={origin?.grade}
    >
      <h4 className="sheet-label">{texts.ui.sheet.quality}</h4>
      {origin ? (
        <p className="quality-grade" title={texts.ui.sheet.grade}>
          <span className="grade-crest" data-grade={origin.grade} aria-hidden="true">
            {origin.grade}
          </span>
          <span className="quality-name">
            {fill(texts.ui.sheet.gradeOf, { grade: origin.grade })}
          </span>
          <span className="quality-upgrade">
            <span
              className="quality-pips"
              role="img"
              aria-label={fill(texts.ui.sheet.upgradeOf, {
                upgrade: origin.upgrade,
                max: MAX_UPGRADE,
              })}
            >
              {PIPS.map((pip) => (
                <i key={pip} data-on={pip < origin.upgrade} />
              ))}
            </span>
            <span className="numeric" aria-hidden="true">
              +{origin.upgrade}
            </span>
          </span>
        </p>
      ) : null}
      <SizeGauge digimon={digimon} />
    </section>
  )
}

// VIT up, ATK right, DEF down, SKI left: the species' share of each attribute against the largest
// in the game. The numbers are in the natural attributes beside it, so the tips carry only names.
function StatDiamond({ species }: { species: string }) {
  const distribution = world.species[species]?.distribution
  if (!distribution) return null
  const ratio = (stat: Stat) => Math.min(1, distribution[stat] / PEAK_SHARE[stat])
  const cx = 110
  const cy = 98
  const reach = 76
  const at = (stat: Stat, scale: number): [number, number] => {
    if (stat === 'vit') return [cx, cy - reach * scale]
    if (stat === 'atk') return [cx + reach * scale, cy]
    if (stat === 'def') return [cx, cy + reach * scale]
    return [cx - reach * scale, cy]
  }
  const points = (scale: (stat: Stat) => number) =>
    AROUND.map((stat) => at(stat, scale(stat)).join(',')).join(' ')
  const shape = (stat: Stat) => Math.max(0.08, ratio(stat))
  const percent = (stat: Stat) => Math.round(ratio(stat) * 100)
  const name = (stat: Stat) => texts.ui.collection.statNames[stat]
  return (
    <section className="sheet-profile" aria-label={texts.ui.sheet.profileTitle}>
      <h4 className="sheet-label">{texts.ui.sheet.profileTitle}</h4>
      <svg
        className="stat-diamond"
        viewBox="0 0 220 196"
        role="img"
        aria-label={fill(texts.ui.sheet.profile, {
          vit: percent('vit'),
          atk: percent('atk'),
          ski: percent('ski'),
          def: percent('def'),
        })}
      >
        {[1, 2 / 3, 1 / 3].map((scale) => (
          <polygon key={scale} className="diamond-ring" points={points(() => scale)} />
        ))}
        <line className="diamond-axis" x1={cx} y1={cy - reach} x2={cx} y2={cy + reach} />
        <line className="diamond-axis" x1={cx - reach} y1={cy} x2={cx + reach} y2={cy} />
        <polygon className="diamond-shape" points={points(shape)} />
        {AROUND.map((stat) => {
          const [x, y] = at(stat, shape(stat))
          return <circle key={stat} className="diamond-dot" cx={x} cy={y} r={3.5} />
        })}
        <text className="diamond-label" x={cx} y={13} textAnchor="middle">
          {name('vit')}
        </text>
        <text className="diamond-label" x={cx} y={192} textAnchor="middle">
          {name('def')}
        </text>
        <text className="diamond-label" x={cx + reach + 7} y={cy + 4} textAnchor="start">
          {name('atk')}
        </text>
        <text className="diamond-label" x={cx - reach - 7} y={cy + 4} textAnchor="end">
          {name('ski')}
        </text>
      </svg>
    </section>
  )
}

/**
 * One requirement of an evolution as a meter that fills toward it, with the full sentence kept for
 * screen readers and for the button's name.
 */
export function EvolveNeed(props: { mark: ReactNode; now: number; need: number; text: string }) {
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

/**
 * The form an evolution leads to on its own small stage, with a meter per requirement; it waits as
 * a silhouette until the level and the chips are there.
 */
export function EvolveStep(props: {
  digimon: DigimonView
  evolution: Evolution
  have: number
  title: string
}) {
  const { digimon, evolution, have } = props
  const ready = digimon.level >= evolution.level && have >= evolution.chipCost
  return (
    <>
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

const nameOf = (species: string) => texts.species[species] ?? species

type Tone = 'past' | 'current' | 'ready' | 'wait' | 'later'

// Every form stands whole in a box of the same height, so a Rookie and an Ultimate come out alike;
// two forms of one stage share the height of one, each on its own row.
const FIGURE = { width: 116, height: 92 }
const COMPACT_FIGURE = { width: 62, height: 50 }

// One form of the line on its platform of light, its name and what matters of it under it. The
// forms behind fade, this one stands in a beam, the ones ahead wait as holograms, and the one that
// can be taken now is the gold button.
function LineForm(props: {
  species: string
  tone: Tone
  compact: boolean
  label?: string
  onEvolve?: () => void
  children: ReactNode
}) {
  const { species, tone, compact } = props
  const face = (
    <>
      <span className="line-stage" aria-hidden="true">
        <span className="line-pad" />
        <Closeup
          species={species}
          {...(compact ? COMPACT_FIGURE : FIGURE)}
          animate={tone === 'current' || tone === 'ready'}
          whole
        />
      </span>
      <span className="line-text">
        <span className="line-name">{nameOf(species)}</span>
        <span className="line-sub">{props.children}</span>
      </span>
    </>
  )
  const shared = { className: 'line-form', 'data-tone': tone, 'data-compact': compact }
  return props.onEvolve ? (
    <button {...shared} type="button" disabled={tone !== 'ready'} onClick={props.onEvolve}>
      <span className="visually-hidden">{props.label}</span>
      {face}
    </button>
  ) : (
    <span {...shared}>{face}</span>
  )
}

// A Jogress rides the rail as a sum: a plus and the partner standing on it, small, before the
// arrow. In color once the player has one, a silhouette until then.
interface Rail {
  lit: boolean
  partner?: string | undefined
  met?: boolean
}

// The way between two stages: one arrow per row, or one that forks into two. A row that goes no
// further (`null`) keeps its place empty.
function LineGap(props: { rails: (Rail | null)[]; fork: boolean }) {
  return (
    <span
      className="line-gap"
      data-rows={props.rails.length}
      data-fork={props.fork}
      aria-hidden="true"
    >
      {props.rails.map((rail, index) =>
        rail === null ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: the rows never move.
          <span key={index} className="line-hole" />
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: the rows never move.
          <span key={index} className="line-link" data-lit={rail.lit}>
            <span className="line-rail" />
            {rail.partner ? (
              <>
                <span className="line-partner" data-met={rail.met ?? false}>
                  <span className="line-plus">+</span>
                  <Closeup species={rail.partner} width={42} height={40} whole />
                </span>
                <span className="line-rail" />
              </>
            ) : null}
            <i />
            <i />
          </span>
        ),
      )}
    </span>
  )
}

// The Jogress partner in words, for screen readers: the rail shows it.
const jogressText = (partner: string) => (
  <span className="visually-hidden">
    {fill(texts.ui.sheet.jogress, { partner: nameOf(partner) })}
  </span>
)

const levelNote = (level: number) => fill(texts.ui.sheet.atLevel, { level: formatNumber(level) })

// What each natural attribute becomes in another form, at the same level and size.
function gainsOf(digimon: DigimonView, to: string, level = digimon.level): EvolutionGain[] {
  const from = world.species[digimon.species]
  const target = world.species[to]
  if (!from || !target) return []
  const before = naturalStats({ ...from, level, size: digimon.size })
  const after = naturalStats({ ...target, level, size: digimon.size })
  // The sheet shows whole numbers, so the gain is the step between the two it showed.
  return STATS.map((stat) => ({
    label: texts.ui.collection.statNames[stat],
    now: after[stat],
    plus: Math.round(after[stat]) - Math.round(before[stat]),
  }))
}

// The line in the room of one move, one stage to a column: the forms behind, this one lit, and
// each way forward with what it still asks for. The way the player can take is the gold one.
function Lineage(props: {
  digimon: DigimonView
  state: GameState
  onEvolve: (to: string) => void
}) {
  const { digimon, state } = props
  const line = world.species[digimon.species]?.line
  const { before, next } = lineageOf(digimon.species, world)
  const group = world.starterGroups.find((each) => line && each.digimon.includes(line))
  const forked = next.length > 1
  // Two ways forward keep their rows, so each one's next form stays beside it.
  const later = forked ? next.map((each) => each.later[0]) : (next[0]?.later ?? [])
  const shownLater = later.some(Boolean)
  // How many stages go on compact cards: a narrow sheet draws those lines smaller.
  const compactStages = (forked ? 1 : 0) + (shownLater && later.length > 1 ? 1 : 0)

  const owned = (species: string) =>
    state.digimon.some((each) => each.species === species && each.id !== digimon.id)
  // Where a form further on opens.
  const note = (step: LineageStep) => (
    <>
      {fill(texts.ui.sheet.atLevel, { level: step.level })}
      {step.partner ? jogressText(step.partner) : null}
    </>
  )
  const railOf = (step: LineageStep, lit: boolean): Rail => ({
    lit,
    partner: step.partner,
    met: step.partner ? owned(step.partner) : false,
  })

  const readyOf = (step: LineageStep) => {
    const { evolution } = step
    if (!evolution) return false
    const have = state.inventory.chips[evolution.chip] ?? 0
    return digimon.level >= evolution.level && have >= evolution.chipCost
  }
  // A form two steps ahead only says where it opens: its meters would measure the wrong Digimon.
  const stepCard = (step: LineageStep, compact: boolean, ahead = false) => {
    const { evolution } = step
    // The Jogress right after this form measures its level as an evolution does.
    if (!evolution && step.partner && !ahead)
      return (
        <LineForm key={step.species} species={step.species} tone="later" compact={compact}>
          <span className="line-needs" data-single="true">
            <EvolveNeed
              mark={texts.ui.sheet.levelMark}
              now={digimon.level}
              need={step.level}
              text={fill(texts.ui.team.level, { level: step.level })}
            />
          </span>
          {jogressText(step.partner)}
        </LineForm>
      )
    if (!evolution || ahead)
      return (
        <LineForm key={step.species} species={step.species} tone="later" compact={compact}>
          {note(step)}
        </LineForm>
      )
    const have = state.inventory.chips[evolution.chip] ?? 0
    const ready = readyOf(step)
    return (
      <LineForm
        key={step.species}
        species={step.species}
        tone={ready ? 'ready' : 'wait'}
        compact={compact}
        label={fill(texts.ui.collection.evolve, { species: nameOf(step.species) })}
        onEvolve={() => props.onEvolve(evolution.to)}
      >
        {ready ? (
          <span className="line-go" aria-hidden="true">
            {texts.ui.sheet.evolve}
            <span className="line-go-cost numeric">
              <ArtIcon name="items" size={14} />
              {formatNumber(evolution.chipCost)}
            </span>
          </span>
        ) : (
          <span className="line-needs">
            <EvolveNeed
              mark={texts.ui.sheet.levelMark}
              now={digimon.level}
              need={evolution.level}
              text={fill(texts.ui.team.level, { level: evolution.level })}
            />
            <EvolveNeed
              mark={<ArtIcon name="items" size={14} />}
              now={have}
              need={evolution.chipCost}
              text={fill(texts.ui.collection.evolveChips, {
                have,
                count: evolution.chipCost,
                chip: texts.chips[evolution.chip] ?? evolution.chip,
              })}
            />
          </span>
        )}
      </LineForm>
    )
  }

  return (
    <section className="sheet-block" aria-label={texts.ui.sheet.lineage}>
      <h4 className="sheet-label">
        {texts.ui.sheet.lineage}
        {group ? (
          <span className="sheet-label-more">
            {fill(texts.ui.sheet.lineageGroup, {
              group: texts.starterGroups[group.id] ?? group.id,
            })}
          </span>
        ) : null}
      </h4>
      <div className="sheet-panel line">
        <div className="line-path" data-compact-stages={compactStages}>
          {before.map((species) => {
            const stage = world.species[species]?.stage
            return (
              <Fragment key={species}>
                <span className="line-col">
                  <LineForm species={species} tone="past" compact={false}>
                    {stage ? texts.ui.collection.stage[stage] : null}
                  </LineForm>
                </span>
                <LineGap rails={[{ lit: false }]} fork={false} />
              </Fragment>
            )
          })}
          <span className="line-col">
            <LineForm species={digimon.species} tone="current" compact={false}>
              {levelNote(digimon.level)}
            </LineForm>
          </span>
          {next.length ? (
            <>
              <LineGap rails={next.map(({ step }) => railOf(step, readyOf(step)))} fork={forked} />
              <span className="line-col">{next.map(({ step }) => stepCard(step, forked))}</span>
            </>
          ) : null}
          {shownLater ? (
            <>
              <LineGap
                rails={later.map((step) => (step ? railOf(step, false) : null))}
                fork={!forked && later.length > 1}
              />
              <span className="line-col">
                {later.map((step, index) =>
                  step ? (
                    stepCard(step, later.length > 1, true)
                  ) : (
                    // biome-ignore lint/suspicious/noArrayIndexKey: a row with nothing further.
                    <span key={index} className="line-hole" />
                  ),
                )}
              </span>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/**
 * Everything about one Digimon: its framed portrait with HP, XP and size, then what it is, its
 * natural attributes, its moves and its line.
 */
export function DigimonSheet(props: {
  digimon: DigimonView
  state: GameState
  api: Api
  act: Act
  run: Run
}) {
  const { digimon, state, api, act, run } = props
  const [removed, setRemoved] = useState<string[]>([])
  const [sequence, setSequence] = useState<{
    from: string
    to: string
    gains: EvolutionGain[]
    changes: MoveChange[]
  } | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const species = world.species[digimon.species]
  if (!species) return null
  const kind = classification[digimon.species]
  const stats = naturalStats({ ...species, level: digimon.level, size: digimon.size })
  const trait = describeTrait(species)
  const name = nameOf(digimon.species)
  const toNext = experienceToNext(digimon.level)
  const capped = digimon.level >= MAX_DIGIMON_LEVEL
  const executor = { ski: stats.ski, level: digimon.level }
  const favoriteLabel = fill(
    digimon.favorite ? texts.ui.collection.favoriteOff : texts.ui.collection.favoriteOn,
    { name },
  )
  const evolve = async (to: string) => {
    const response = await run(() => api.evolve(digimon.id, to))
    if (!response) return
    const after = response.state.digimon.find((each) => each.id === digimon.id)
    const level = after?.level ?? digimon.level
    const target = world.species[to]
    const ski = target ? naturalStats({ ...target, level, size: digimon.size }).ski : 0
    setSequence({
      from: digimon.species,
      to,
      changes: moveChanges(digimon.species, to, { ski, level }),
      gains: [
        {
          label: texts.ui.collection.statNames.hp,
          now: after?.maxHp ?? digimon.maxHp,
          plus: (after?.maxHp ?? digimon.maxHp) - digimon.maxHp,
        },
        ...gainsOf(digimon, to, level),
      ],
    })
    await act(async () => response.state)
    setRemoved(response.result.removed)
  }
  return (
    <div ref={root} className="sheet-room">
      <div className="sheet" data-affinity={species.affinity}>
        <div className="sheet-side">
          <span className={`member sheet-face ${digimon.hp === 0 ? 'member-fallen' : ''}`}>
            <DigimonFace digimon={digimon} bare />
          </span>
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
          </div>
          <Quality digimon={digimon} />
          <StatDiamond species={digimon.species} />
        </div>
        <div className="sheet-main">
          <header className="sheet-head">
            <h3 className="sheet-name">{name}</h3>
            <button
              className="sheet-favorite"
              type="button"
              aria-pressed={digimon.favorite}
              aria-label={favoriteLabel}
              title={favoriteLabel}
              onClick={() => act(() => api.setDigimonFavorite(digimon.id, !digimon.favorite))}
            >
              <span className="favorite-star" aria-hidden="true">
                {digimon.favorite ? '★' : '☆'}
              </span>
            </button>
          </header>
          <dl className="sheet-panel sheet-class">
            <div>
              <Emblem kind="affinity" id={species.affinity} size={42} />
              <dt>{texts.ui.sheet.affinity}</dt>
              <dd>{texts.ui.collection.affinity[species.affinity]}</dd>
            </div>
            {kind ? (
              <>
                <div>
                  <Emblem kind="element" id={kind.element} size={42} />
                  <dt>{texts.ui.sheet.element}</dt>
                  <dd>{texts.elements[kind.element]}</dd>
                </div>
                <div>
                  <Emblem kind="subspecies" id={kind.subspecies} size={42} />
                  <dt>{texts.ui.sheet.subspecies}</dt>
                  <dd>{texts.subspecies[kind.subspecies]}</dd>
                </div>
              </>
            ) : null}
          </dl>
          <section className="sheet-block" aria-label={texts.ui.sheet.stats}>
            <h4 className="sheet-label">{texts.ui.sheet.stats}</h4>
            <dl className="sheet-panel sheet-stats">
              <div>
                <dt>{texts.ui.collection.statNames.hp}</dt>
                <dd className="numeric">{formatNumber(digimon.maxHp)}</dd>
              </div>
              {STATS.map((stat) => (
                <div key={stat}>
                  <dt>{texts.ui.collection.statNames[stat]}</dt>
                  <dd className="numeric">{formatNumber(stats[stat])}</dd>
                </div>
              ))}
            </dl>
          </section>
          <div className="sheet-block">
            <h4 className="sheet-label">{texts.ui.sheet.moves}</h4>
            <div className="sheet-panel sheet-moves">
              <Move
                kind="basic"
                label={texts.ui.sheet.basic}
                name={texts.ui.sheet.basicName}
                icon={kind ? <MoveIcon element={kind.element} kind="basic" size={44} /> : null}
                mark={basicMark(species)}
              >
                <p>{describeBasic(species)}</p>
              </Move>
              <Move
                kind="skill"
                label={texts.ui.sheet.skill}
                hint={texts.ui.sheet.skillHint}
                name={texts.skills[digimon.species] ?? texts.ui.sheet.skillUnnamed}
                icon={
                  kind ? (
                    <MoveIcon element={kind.element} kind={skillKind(species)} size={44} />
                  ) : null
                }
                mark={skillMark(species, executor)}
              >
                <ul className="sheet-effects">
                  {describeEffects(species, executor).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                {describeTraits(species).map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p className="sheet-move-note">{describeTiming(species)}</p>
              </Move>
              {trait ? (
                <Move
                  kind="trait"
                  label={texts.ui.sheet.trait}
                  hint={texts.ui.sheet.traitHint}
                  name={texts.traits[digimon.species] ?? ''}
                  icon={<ArtIcon name="trait" size={44} />}
                  mark={traitMark(species)}
                >
                  <p>{trait}</p>
                </Move>
              ) : null}
            </div>
          </div>
          <Lineage digimon={digimon} state={state} onEvolve={evolve} />
        </div>
        {sequence
          ? // Over the whole window, so the rail and the head give way to it too.
            createPortal(
              <EvolutionSequence {...sequence} onClose={() => setSequence(null)} />,
              root.current?.closest('.screen') ?? document.body,
            )
          : null}
        {removed.length && !sequence ? (
          // INV13: the reason shows after the fact and waits for the player to close it.
          <div
            // The sheet fills the window, so its last row may open below the fold.
            ref={(node) => {
              node?.scrollIntoView?.({ block: 'nearest' })
            }}
            className="notice"
            role="alertdialog"
            aria-label={texts.ui.teamScreen.removedTitle}
          >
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
    </div>
  )
}
