import { classification, fill, texts, world } from '@dmi/content'
import {
  type Evolution,
  experienceToNext,
  MAX_DIGIMON_LEVEL,
  naturalStats,
  SIZE_RANGES,
  sizeRange,
} from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { type CSSProperties, type ReactNode, useState } from 'react'
import type { Api } from '../api'
import {
  ArtIcon,
  Bar,
  Emblem,
  formatNumber,
  formatSize,
  GradeGem,
  MoveIcon,
  Portrait,
  TamerPortrait,
} from '../ui'
import type { Run } from './Game'
import { type LineageStep, lineageOf } from './lineage'
import { DigimonFace } from './panels'
import {
  basicMark,
  describeBasic,
  describeEffects,
  describeTiming,
  describeTrait,
  describeTraits,
  skillKind,
  skillMark,
  traitMark,
} from './skill'

type Act = (request: () => Promise<GameState>) => Promise<void>

const SIZE_MIN = Math.min(...Object.values(SIZE_RANGES).map(({ min }) => min))
const SIZE_MAX = Math.max(...Object.values(SIZE_RANGES).map(({ max }) => max))
const STATS = ['vit', 'atk', 'ski', 'def'] as const

function sizeAt(size: number) {
  return `${((size - SIZE_MIN) / (SIZE_MAX - SIZE_MIN)) * 100}%`
}

// The size on the scale of every grade, with the band the origin egg allowed.
function SizeGauge({ digimon }: { digimon: DigimonView }) {
  const band = digimon.origin ? sizeRange(digimon.origin) : null
  return (
    <span className="sheet-meter">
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
    </span>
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

const stageOf = (species: string) => {
  const stage = world.species[species]?.stage
  return stage ? texts.ui.collection.stage[stage] : ''
}

// A form of the line that is not a step to take now: where it came from, itself, or further on.
function LineageNode(props: { species: string; note: string; tone: 'past' | 'current' | 'later' }) {
  return (
    <span className="lineage-node" data-tone={props.tone}>
      <span className="lineage-art" aria-hidden="true">
        <Portrait species={props.species} height={44} animate={props.tone === 'current'} />
      </span>
      <span className="lineage-text">
        <span className="lineage-name">{nameOf(props.species)}</span>
        <span className="lineage-note">{props.note}</span>
      </span>
    </span>
  )
}

function Chevrons() {
  return (
    <span className="lineage-arrow" aria-hidden="true">
      <i />
      <i />
    </span>
  )
}

const stepNote = (step: LineageStep) =>
  [
    stageOf(step.species),
    ...(step.partner ? [fill(texts.ui.sheet.jogress, { partner: nameOf(step.partner) })] : []),
    fill(texts.ui.sheet.atLevel, { level: step.level }),
  ].join(' · ')

// The whole line in one row: the forms behind, this one, and each way forward with what follows.
function Lineage(props: {
  digimon: DigimonView
  state: GameState
  onEvolve: (to: string) => void
}) {
  const { digimon, state } = props
  const line = world.species[digimon.species]?.line
  const { before, parents, next } = lineageOf(digimon.species, world)
  const group = world.starterGroups.find((each) => line && each.digimon.includes(line))
  const tamer = Object.entries(world.tamers).find(([, each]) => each.partner === line)
  return (
    <section className="sheet-panel sheet-lineage" aria-label={texts.ui.sheet.lineage}>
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
      <div className="lineage-path">
        {before.map((species) => (
          <span key={species} className="lineage-leg">
            <LineageNode species={species} note={stageOf(species)} tone="past" />
            <Chevrons />
          </span>
        ))}
        <LineageNode
          species={digimon.species}
          tone="current"
          note={`${stageOf(digimon.species)} · ${texts.ui.sheet.current}`}
        />
        {next.length ? (
          <>
            <Chevrons />
            <div className="lineage-branches">
              {next.map(({ step, later }) => {
                const { evolution } = step
                const have = evolution ? (state.inventory.chips[evolution.chip] ?? 0) : 0
                const ready =
                  evolution !== undefined &&
                  digimon.level >= evolution.level &&
                  have >= evolution.chipCost
                return (
                  <div key={step.species} className="lineage-branch">
                    {evolution ? (
                      <button
                        className="evolve"
                        type="button"
                        data-affinity={world.species[evolution.to]?.affinity ?? 'free'}
                        data-ready={ready}
                        disabled={!ready}
                        onClick={() => props.onEvolve(evolution.to)}
                      >
                        <EvolveStep
                          digimon={digimon}
                          evolution={evolution}
                          have={have}
                          title={fill(texts.ui.collection.evolve, {
                            species: nameOf(evolution.to),
                          })}
                        />
                      </button>
                    ) : (
                      <LineageNode species={step.species} note={stepNote(step)} tone="later" />
                    )}
                    {later.length ? <Chevrons /> : null}
                    {later.map((each) => (
                      <LineageNode
                        key={each.species}
                        species={each.species}
                        note={stepNote(each)}
                        tone="later"
                      />
                    ))}
                  </div>
                )
              })}
            </div>
          </>
        ) : null}
      </div>
      {parents || tamer ? (
        <p className="lineage-foot">
          {parents ? (
            <span>
              {fill(texts.ui.sheet.fromJogress, {
                first: nameOf(parents[0]),
                second: nameOf(parents[1]),
              })}
            </span>
          ) : null}
          {tamer ? (
            <span className="lineage-tamer">
              <TamerPortrait tamer={tamer[0]} height={28} />
              <span>
                {texts.ui.sheet.tamer}: <strong>{texts.tamers[tamer[0]] ?? tamer[0]}</strong>
                {' · '}
                {fill(texts.passives[tamer[1].passive.kind] ?? '', {
                  bonus: Math.round(tamer[1].passive.bonus * 100),
                })}
              </span>
            </span>
          ) : null}
        </p>
      ) : null}
    </section>
  )
}

// One move as a row: its painted icon, what it is and does, and its main number.
function Move(props: {
  kind: 'basic' | 'skill' | 'trait'
  label: string
  hint?: string
  name: string
  icon: ReactNode
  mark: string | null
  children: ReactNode
}) {
  return (
    <section className="sheet-move" data-kind={props.kind} aria-label={props.label}>
      <span className="sheet-move-icon">{props.icon}</span>
      <div className="sheet-move-body">
        <h5 className="sheet-move-head" title={props.hint}>
          <span className="sheet-move-kind">{props.label}</span>
          <span className="sheet-move-name">{props.name}</span>
        </h5>
        {props.children}
      </div>
      {props.mark ? <span className="sheet-move-mark numeric">{props.mark}</span> : null}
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
  const [notice, setNotice] = useState<string | null>(null)
  const [removed, setRemoved] = useState<string[]>([])
  const species = world.species[digimon.species]
  if (!species) return null
  const kind = classification[digimon.species]
  const stats = naturalStats({ ...species, level: digimon.level, size: digimon.size })
  const trait = describeTrait(species)
  const name = nameOf(digimon.species)
  const toNext = experienceToNext(digimon.level)
  const capped = digimon.level >= MAX_DIGIMON_LEVEL
  const executor = { ski: stats.ski, level: digimon.level }
  const evolve = async (to: string) => {
    const response = await run(() => api.evolve(digimon.id, to))
    if (!response) return
    await act(async () => response.state)
    setRemoved(response.result.removed)
  }
  return (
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
          {digimon.reserve > 0 ? (
            <span className="sheet-reserve muted small">
              {fill(texts.ui.sheet.reserve, { xp: formatNumber(digimon.reserve) })}
            </span>
          ) : null}
          <SizeGauge digimon={digimon} />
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
          {notice ? (
            <p className="sheet-notice muted small" role="status">
              {notice}
            </p>
          ) : null}
        </div>
      </div>
      <div className="sheet-main">
        <header className="sheet-head">
          <h3 className="sheet-name">{name}</h3>
          <span className="sheet-stage">{texts.ui.collection.stage[species.stage]}</span>
          {state.farm.team.includes(digimon.id) ? (
            <span className="sheet-team">{texts.ui.collection.inTeam}</span>
          ) : null}
          {digimon.origin ? (
            <span className="sheet-grade" title={texts.ui.sheet.grade}>
              <GradeGem grade={digimon.origin.grade} upgrade={digimon.origin.upgrade} />
            </span>
          ) : null}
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
      </div>
      <Lineage digimon={digimon} state={state} onEvolve={evolve} />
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
