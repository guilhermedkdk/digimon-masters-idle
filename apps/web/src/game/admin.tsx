import { fill, type IconArt, sprites, texts, world } from '@dmi/content'
import { type Grade, MAX_DIGIMON_LEVEL, POTIONS, SIZE_RANGES, sizeRange } from '@dmi/game'
import type { AdminCommand, DigimonView, GameState } from '@dmi/protocol'
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react'
import type { Api } from '../api'
import {
  ArtIcon,
  Bar,
  formatDuration,
  formatNumber,
  formatSize,
  GradeGem,
  Icon,
  LineArt,
  Portrait,
  TamerPortrait,
} from '../ui'
import type { Run } from './Game'
import { POTION_ICONS } from './panels'

const words = texts.ui.admin
const GRADES = Object.keys(SIZE_RANGES) as Grade[]
const MAX_UPGRADE = 10
// The account and Tamer levels the server takes (packages/protocol).
const MAX_LEVEL = 200
// Seconds of farming before the boss comes, for "boss soon".
const SOON = [10, 30, 60, 180]
const ABSENCES = [15, 60, 180, 360, 1440]
const EGG_COUNTS = [1, 5, 10, 20]
const BITS_STEPS = [10_000, 100_000, 1_000_000]
const LEVEL_PRESETS = [1, 15, 60, MAX_LEVEL]

const nameOf = (id: string) => texts.species[id] ?? id
const byName = (a: string, b: string) => nameOf(a).localeCompare(nameOf(b))

// Everything below is read from the world, so new species, lines, maps and chips show up here
// without touching this screen.
const SPECIES = Object.keys(world.species).sort(byName)
const LINES = [...new Set(Object.values(world.species).map(({ line }) => line))].sort(byName)

type Tab = 'farm' | 'digimon' | 'eggs' | 'items' | 'account'
const TABS: { id: Tab; art: IconArt }[] = [
  { id: 'farm', art: 'boss' },
  { id: 'digimon', art: 'collection' },
  { id: 'eggs', art: 'eggs' },
  { id: 'items', art: 'items' },
  { id: 'account', art: 'tamers' },
]

// Sends one command. On success it says `done` in the window, or closes the window and says it
// over the field when the change plays out there; it tells whether the server took it.
type Send = (command: AdminCommand, done?: string, then?: 'close') => Promise<boolean>

interface TabProps {
  state: GameState
  now: number
  send: Send
  say: (text: string) => void
}

/**
 * The admin panel, in development only: shortcuts that rewrite the signed-in account so a
 * scenario can be checked by hand without waiting for the farm, the incubator or the boss roll.
 * Each tab shows what the account holds before offering to change it.
 */
export function AdminScreen(props: {
  state: GameState
  api: Api
  act: (request: () => Promise<GameState>) => Promise<void>
  run: Run
  now: number
  onClose: () => void
  onNotify: (text: string) => void
}) {
  const { api, act } = props
  const [tab, setTab] = useState<Tab>('farm')
  const [notice, setNotice] = useState<{ text: string; key: number } | null>(null)
  const id = useId()
  const tabs = useRef<HTMLDivElement>(null)

  const say = (text: string) => setNotice((current) => ({ text, key: (current?.key ?? 0) + 1 }))
  const send: Send = async (command, done, then) => {
    let taken = false
    await act(async () => {
      const next = await api.admin(command)
      taken = true
      return next
    })
    if (!taken || !done) return taken
    if (then === 'close') {
      props.onNotify(done)
      props.onClose()
    } else say(done)
    return true
  }

  // A new tab starts at its top, and on the phone its label slides fully into the strip.
  const choose = (next: Tab) => {
    setTab(next)
    const scroller = tabs.current?.closest('.screen-scroll')
    if (scroller) scroller.scrollTop = 0
    tabs.current
      ?.querySelector(`[data-tab="${next}"]`)
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }

  // Arrow keys walk the tabs, as a tab list should.
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    const at = TABS.findIndex((each) => each.id === tab)
    const step = event.key === 'ArrowRight' ? 1 : -1
    const next = TABS[(at + step + TABS.length) % TABS.length]
    if (!next) return
    choose(next.id)
    tabs.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.id}"]`)?.focus()
  }

  const tabProps: TabProps = { state: props.state, now: props.now, send, say }
  return (
    <div className="screen-body admin">
      <div className="admin-tabs" role="tablist" aria-label={words.title} ref={tabs}>
        {TABS.map((each) => (
          <button
            key={each.id}
            type="button"
            role="tab"
            className="admin-tab"
            id={`${id}-${each.id}`}
            data-tab={each.id}
            aria-selected={tab === each.id}
            aria-controls={`${id}-panel`}
            tabIndex={tab === each.id ? 0 : -1}
            onClick={() => choose(each.id)}
            onKeyDown={onKey}
          >
            <ArtIcon name={each.art} size={30} />
            {words.tabs[each.id]}
          </button>
        ))}
      </div>
      <div
        className="admin-pane"
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${tab}`}
      >
        {tab === 'farm' ? <FarmTab {...tabProps} /> : null}
        {tab === 'digimon' ? <DigimonTab {...tabProps} /> : null}
        {tab === 'eggs' ? <EggsTab {...tabProps} /> : null}
        {tab === 'items' ? <ItemsTab {...tabProps} /> : null}
        {tab === 'account' ? <AccountTab {...tabProps} api={api} run={props.run} /> : null}
      </div>
      {notice ? (
        <p key={notice.key} className="admin-notice" role="status">
          <ArtIcon name="check" size={22} />
          {notice.text}
        </p>
      ) : null}
    </div>
  )
}

function Head(props: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="admin-head">
      <h3>{props.title}</h3>
      {props.hint ? <p>{props.hint}</p> : null}
      {props.action}
    </div>
  )
}

const ground = (map: string) => {
  const url = sprites.backgrounds[map]
  return url ? ({ '--ground': `url("${url}")` } as CSSProperties) : undefined
}

const absenceLabel = (minutes: number) =>
  minutes < 60
    ? fill(words.minutes, { count: minutes })
    : fill(words.hours, { count: formatNumber(minutes / 60) })

const soonLabel = (seconds: number) =>
  seconds < 60
    ? fill(words.seconds, { count: seconds })
    : fill(words.minutes, { count: seconds / 60 })

// Each map with its bosses drawn; the team's own map calls its boss now or soon.
function FarmTab({ state, send }: TabProps) {
  const [minutes, setMinutes] = useState(60)
  const [seconds, setSeconds] = useState(30)
  const { usedMs, quotaMs } = state.offline
  const farmed = world.maps.find(({ id }) => id === state.farm.map)
  const farmedName = texts.maps[state.farm.map] ?? state.farm.map
  return (
    <>
      <Head title={words.bossesTitle} hint={words.bossesHint} />
      <ul className="admin-maps">
        {world.maps.map((map) => {
          const name = texts.maps[map.id] ?? map.id
          const here = map.id === state.farm.map
          const hasBoss = Boolean(map.boss?.length)
          const beaten = state.bosses[map.id]
          return (
            <li key={map.id} className="admin-map" data-here={here} style={ground(map.id)}>
              {here ? <span className="admin-map-here">{words.here}</span> : null}
              <span className="admin-map-bosses" aria-hidden="true">
                {map.boss?.map((boss, index) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a boss pair may repeat a species
                  <Portrait key={index} species={boss.species} height={84} animate />
                ))}
              </span>
              <div className="admin-map-info">
                <h4>{name}</h4>
                {hasBoss ? null : <p className="admin-map-state">{words.noBoss}</p>}
                {here && hasBoss ? (
                  <button
                    className="button button-primary"
                    type="button"
                    aria-label={fill(words.bossNow, { map: name })}
                    onClick={() =>
                      void send({ kind: 'bossNow' }, fill(words.bossCalled, { map: name }), 'close')
                    }
                  >
                    {words.callBoss}
                  </button>
                ) : null}
                {hasBoss && beaten === undefined ? (
                  <button
                    className="button button-small button-quiet"
                    type="button"
                    aria-label={fill(words.markDefeatedOn, { map: name })}
                    onClick={() =>
                      void send(
                        { kind: 'defeatBoss', map: map.id },
                        fill(words.markedDefeated, { map: name }),
                      )
                    }
                  >
                    {words.markDefeated}
                  </button>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
      {farmed?.boss?.length ? (
        <section className="admin-box admin-soon">
          <h4>
            <ArtIcon name="boss" size={28} />
            {words.soonTitle}
          </h4>
          <p>{fill(words.soonHint, { map: farmedName })}</p>
          <div className="admin-inline">
            <fieldset className="admin-chips" aria-label={words.soonFor}>
              {SOON.map((each) => (
                <button
                  key={each}
                  type="button"
                  className="chip"
                  aria-pressed={seconds === each}
                  onClick={() => setSeconds(each)}
                >
                  {soonLabel(each)}
                </button>
              ))}
            </fieldset>
            <button
              className="button"
              type="button"
              onClick={() =>
                void send(
                  { kind: 'bossSoon', seconds },
                  fill(words.soonDone, { map: farmedName, time: soonLabel(seconds) }),
                  'close',
                )
              }
            >
              {fill(words.soonGo, { time: soonLabel(seconds) })}
            </button>
          </div>
        </section>
      ) : null}
      <div className="admin-pair">
        <section className="admin-box">
          <h4>
            <ArtIcon name="log" size={28} />
            {words.absenceTitle}
          </h4>
          <p>{words.absenceHint}</p>
          <fieldset className="admin-chips" aria-label={words.absenceFor}>
            {ABSENCES.map((each) => (
              <button
                key={each}
                type="button"
                className="chip"
                aria-pressed={minutes === each}
                onClick={() => setMinutes(each)}
              >
                {absenceLabel(each)}
              </button>
            ))}
          </fieldset>
          <button
            className="button"
            type="button"
            onClick={() =>
              void send(
                { kind: 'absence', minutes },
                fill(words.absenceDone, { time: absenceLabel(minutes) }),
                'close',
              )
            }
          >
            {fill(words.absenceGo, { time: absenceLabel(minutes) })}
          </button>
        </section>
        <section className="admin-box">
          <h4>
            <ArtIcon name="quota" size={28} />
            {words.quotaTitle}
          </h4>
          <Bar value={usedMs} max={quotaMs} tone="energy" label={words.quotaTitle} />
          <p className="admin-quota numeric">
            <span>{fill(words.quotaUsed, { used: formatDuration(usedMs) })}</span>
            <span>{fill(words.quotaOf, { quota: formatDuration(quotaMs) })}</span>
          </p>
          <button
            className="button button-small"
            type="button"
            disabled={usedMs === 0}
            onClick={() => void send({ kind: 'resetOffline' }, words.offlineReset)}
          >
            {words.resetOffline}
          </button>
        </section>
      </div>
    </>
  )
}

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const gradeName = (grade: Grade, upgrade: number) => (upgrade ? `${grade}+${upgrade}` : grade)
const affinityOf = (species: string) => world.species[species]?.affinity ?? 'free'

// The collection as a grid; the picked Digimon opens beside it to change its level and size.
function DigimonTab({ state, send }: TabProps) {
  const [adding, setAdding] = useState(false)
  const [picked, setPicked] = useState(state.digimon[0]?.id)
  const split = useRef<HTMLDivElement>(null)
  const pick = (id: string) => {
    setPicked(id)
    // On the phone the editor sits under the grid; on the PC it is already in view and nothing moves.
    requestAnimationFrame(() =>
      split.current?.lastElementChild?.scrollIntoView({
        block: 'nearest',
        behavior: still() ? 'auto' : 'smooth',
      }),
    )
  }
  if (adding) return <AddDigimon send={send} onBack={() => setAdding(false)} />
  const current = state.digimon.find(({ id }) => id === picked) ?? state.digimon[0]
  return (
    <>
      <Head
        title={words.digimonTitle}
        hint={fill(words.digimonHint, { count: formatNumber(state.digimon.length) })}
      />
      <div className="admin-split" ref={split}>
        <ul className="admin-mons">
          <li>
            <button
              className="admin-mon admin-mon-add"
              type="button"
              onClick={() => setAdding(true)}
            >
              <ArtIcon name="add" size={40} />
              <b>{words.add}</b>
            </button>
          </li>
          {state.digimon.map((digimon) => (
            <li key={digimon.id}>
              <button
                className="admin-mon"
                type="button"
                data-affinity={affinityOf(digimon.species)}
                aria-pressed={digimon.id === current?.id}
                onClick={() => pick(digimon.id)}
              >
                {digimon.origin ? (
                  <GradeGem grade={digimon.origin.grade} upgrade={digimon.origin.upgrade} />
                ) : null}
                <span className="admin-mon-art">
                  <Portrait species={digimon.species} height={60} />
                </span>
                <b>{nameOf(digimon.species)}</b>
                <small className="numeric">
                  {fill(texts.ui.tamer.level, { level: digimon.level })} ·{' '}
                  {formatSize(digimon.size)}
                </small>
              </button>
            </li>
          ))}
        </ul>
        {current ? (
          <EditDigimon key={current.id} digimon={current} send={send} />
        ) : (
          <p className="admin-empty">{words.noDigimon}</p>
        )}
      </div>
    </>
  )
}

function EditDigimon({ digimon, send }: { digimon: DigimonView; send: Send }) {
  const [level, setLevel] = useState(digimon.level)
  const [size, setSize] = useState(digimon.size)
  const name = nameOf(digimon.species)
  const affinity = affinityOf(digimon.species)
  const range = digimon.origin ? sizeRange(digimon.origin) : null
  const same = level === digimon.level && size === digimon.size
  return (
    <section className="admin-editor" aria-label={name}>
      <div className="admin-editor-head">
        <span className="admin-editor-art" data-affinity={affinity}>
          <Portrait species={digimon.species} height={80} animate />
        </span>
        <div>
          <h4>{name}</h4>
          <p>
            {texts.ui.collection.affinity[affinity]}
            {digimon.origin
              ? ` · ${words.grade} ${gradeName(digimon.origin.grade, digimon.origin.upgrade)}`
              : ''}
          </p>
        </div>
      </div>
      <LevelSlider value={level} onChange={setLevel} />
      <SizeSlider value={size} onChange={setSize} range={range} />
      <p className="admin-pending">{words.savesOnly}</p>
      <button
        className="button button-primary"
        type="button"
        disabled={same}
        onClick={() =>
          void send(
            { kind: 'editDigimon', digimon: digimon.id, level, size },
            fill(words.savedDigimon, { species: name, level, size: formatSize(size) }),
          )
        }
      >
        {fill(words.saveDigimon, { species: name })}
      </button>
    </section>
  )
}

const middle = ({ min, max }: { min: number; max: number }) => Math.round((min + max) / 2)

// Picks a species from portraits, then its grade, upgrade, level and size.
function AddDigimon({ send, onBack }: { send: Send; onBack: () => void }) {
  const [query, setQuery] = useState('')
  const [species, setSpecies] = useState(SPECIES[0] ?? '')
  const [grade, setGrade] = useState<Grade>('C')
  const [upgrade, setUpgrade] = useState(0)
  const [level, setLevel] = useState(1)
  const [size, setSize] = useState(middle(sizeRange({ grade: 'C', upgrade: 0 })))
  const range = sizeRange({ grade, upgrade })
  const pick = (next: { grade?: Grade; upgrade?: number }) => {
    const nextGrade = next.grade ?? grade
    const nextUpgrade = next.upgrade ?? upgrade
    setGrade(nextGrade)
    setUpgrade(nextUpgrade)
    setSize(middle(sizeRange({ grade: nextGrade, upgrade: nextUpgrade })))
  }
  const wanted = query.trim().toLowerCase()
  const found = SPECIES.filter((id) => nameOf(id).toLowerCase().includes(wanted))
  const name = nameOf(species)
  return (
    <>
      <Head
        title={words.addTitle}
        action={
          <button className="button button-small button-quiet" type="button" onClick={onBack}>
            <Icon name="arrow-left" size={18} />
            {words.back}
          </button>
        }
      />
      <input
        className="admin-search"
        type="search"
        value={query}
        placeholder={words.search}
        aria-label={words.search}
        onChange={(event) => setQuery(event.target.value)}
      />
      {found.length ? (
        <ul className="admin-species">
          {found.map((id) => (
            <li key={id}>
              <button
                className="admin-species-pick"
                type="button"
                data-affinity={affinityOf(id)}
                aria-pressed={id === species}
                onClick={() => setSpecies(id)}
              >
                <span className="admin-mon-art">
                  <Portrait species={id} height={52} />
                </span>
                <b>{nameOf(id)}</b>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="admin-empty">{words.noMatch}</p>
      )}
      <div className="admin-pair">
        <section className="admin-box">
          <h4>{words.gradeTitle}</h4>
          <GradePicker grade={grade} onGrade={(next) => pick({ grade: next })} />
          <div className="admin-inline">
            <Stepper
              label={words.upgrade}
              value={upgrade}
              max={MAX_UPGRADE}
              onChange={(next) => pick({ upgrade: next })}
            />
            <span className="admin-note">{words.upgradeHint}</span>
          </div>
        </section>
        <section className="admin-box">
          <LevelSlider value={level} onChange={setLevel} />
          <SizeSlider value={size} onChange={setSize} range={range} />
        </section>
      </div>
      <button
        className="button button-primary admin-go"
        type="button"
        disabled={!species}
        onClick={() =>
          void send(
            { kind: 'addDigimon', species, level, size, grade, upgrade },
            fill(words.added, { species: name }),
          )
        }
      >
        {fill(words.addGo, { species: name, grade: gradeName(grade, upgrade) })}
      </button>
    </>
  )
}

function LevelSlider(props: { value: number; onChange: (value: number) => void }) {
  const presets = [1, 25, 50, MAX_DIGIMON_LEVEL].map((value) => ({
    value,
    label: value === MAX_DIGIMON_LEVEL ? words.max : String(value),
  }))
  return (
    <Slider
      label={words.level}
      shown={formatNumber(props.value)}
      value={props.value}
      min={1}
      max={MAX_DIGIMON_LEVEL}
      onChange={props.onChange}
      presets={presets}
    />
  )
}

function SizeSlider(props: {
  value: number
  onChange: (value: number) => void
  range: { min: number; max: number } | null
}) {
  const presets = props.range
    ? [
        { value: props.range.min, label: words.minOfGrade },
        { value: props.range.max, label: words.maxOfGrade },
      ]
    : []
  return (
    <Slider
      label={words.size}
      shown={formatSize(props.value)}
      value={props.value}
      min={50}
      max={200}
      step={0.5}
      onChange={props.onChange}
      presets={presets}
    />
  )
}

function Slider(props: {
  label: string
  shown: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  presets: { value: number; label: string }[]
}) {
  const id = useId()
  return (
    <div className="admin-slider">
      <label htmlFor={id}>
        <span>{props.label}</span>
        <b className="numeric">{props.shown}</b>
      </label>
      <input
        id={id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        onChange={(event) => props.onChange(Number(event.target.value))}
      />
      {props.presets.length ? (
        <div className="admin-chips">
          {props.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="chip"
              aria-pressed={props.value === preset.value}
              onClick={() => props.onChange(preset.value)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function GradePicker(props: { grade: Grade; onGrade: (grade: Grade) => void }) {
  return (
    <fieldset className="admin-grades" aria-label={words.grade}>
      {GRADES.map((grade) => (
        <button
          key={grade}
          type="button"
          aria-pressed={grade === props.grade}
          aria-label={`${words.grade} ${grade}`}
          onClick={() => props.onGrade(grade)}
        >
          <GradeGem grade={grade} />
        </button>
      ))}
    </fieldset>
  )
}

function Stepper(props: {
  label: string
  value: number
  min?: number
  max?: number | undefined
  step?: number
  onChange: (value: number) => void
}) {
  const min = props.min ?? 0
  const max = props.max ?? Number.MAX_SAFE_INTEGER
  const step = props.step ?? 1
  const clamp = (value: number) => Math.min(max, Math.max(min, Math.round(value)))
  return (
    <span className="admin-stepper">
      <button
        type="button"
        aria-label={`${words.less}: ${props.label}`}
        disabled={props.value <= min}
        onClick={() => props.onChange(clamp(props.value - step))}
      >
        <Icon name="minus" size={16} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        className="numeric"
        aria-label={props.label}
        value={props.value}
        min={min}
        max={props.max}
        onChange={(event) => props.onChange(clamp(Number(event.target.value) || 0))}
      />
      <button
        type="button"
        aria-label={`${words.more}: ${props.label}`}
        disabled={props.value >= max}
        onClick={() => props.onChange(clamp(props.value + step))}
      >
        <Icon name="plus" size={16} />
      </button>
    </span>
  )
}

// The incubator and the stored eggs, then the lines as their painted eggs to spawn more.
function EggsTab({ state, now, send }: TabProps) {
  const [line, setLine] = useState(LINES[0] ?? '')
  const [grade, setGrade] = useState<Grade>('C')
  const [upgrade, setUpgrade] = useState(0)
  const [count, setCount] = useState(5)
  const incubator = state.incubator
  const stored = new Map<string, number>()
  for (const egg of state.eggs) stored.set(egg.line, (stored.get(egg.line) ?? 0) + 1)
  const summary = [...stored].map(([each, many]) => `${nameOf(each)} ×${many}`).join(' · ')
  const lineName = nameOf(line)
  const go = count === 1 ? words.spawnGoOne : words.spawnGo
  const done = count === 1 ? words.spawnedOne : words.spawned
  return (
    <>
      <div className="admin-pair">
        <section className="admin-box">
          <h4>
            <ArtIcon name="eggs" size={28} />
            {words.incubatorTitle}
          </h4>
          {incubator ? (
            <div className="admin-incubator">
              <span className="admin-incubator-egg">
                <LineArt kind="eggs" line={incubator.line} size={68} />
              </span>
              <div>
                <p>
                  {fill(words.eggOf, {
                    line: nameOf(incubator.line),
                    grade: gradeName(incubator.grade, incubator.upgrade),
                  })}
                </p>
                <p className="admin-big numeric">
                  {incubator.readyAt > now
                    ? fill(words.timeLeft, { time: formatDuration(incubator.readyAt - now) })
                    : words.readyNow}
                </p>
                <button
                  className="button button-small"
                  type="button"
                  disabled={incubator.readyAt <= now}
                  onClick={() =>
                    void send(
                      { kind: 'hatchNow' },
                      fill(words.hatched, { line: nameOf(incubator.line) }),
                      'close',
                    )
                  }
                >
                  {words.hatchNow}
                </button>
              </div>
            </div>
          ) : (
            <p>{words.incubatorEmpty}</p>
          )}
        </section>
        <section className="admin-box">
          <h4>
            <ArtIcon name="egg" size={28} />
            {words.storedTitle}
          </h4>
          <p className="admin-big numeric">
            {state.eggs.length
              ? fill(words.stored, { count: formatNumber(state.eggs.length) })
              : words.storedNone}
          </p>
          {summary ? <p>{summary}</p> : null}
        </section>
      </div>
      <Head title={words.spawnTitle} hint={words.spawnHint} />
      <ul className="admin-lines">
        {LINES.map((each) => (
          <li key={each}>
            <button
              className="admin-line"
              type="button"
              aria-pressed={each === line}
              onClick={() => setLine(each)}
            >
              <LineArt kind="eggs" line={each} size={56} />
              <b>{nameOf(each)}</b>
            </button>
          </li>
        ))}
      </ul>
      <div className="admin-pair">
        <section className="admin-box">
          <h4>{words.gradeTitle}</h4>
          <GradePicker grade={grade} onGrade={setGrade} />
          <div className="admin-inline">
            <Stepper
              label={words.upgrade}
              value={upgrade}
              max={MAX_UPGRADE}
              onChange={setUpgrade}
            />
            <span className="admin-note">{words.upgradeHint}</span>
          </div>
        </section>
        <section className="admin-box">
          <h4>{words.count}</h4>
          <fieldset className="admin-chips" aria-label={words.count}>
            {EGG_COUNTS.map((each) => (
              <button
                key={each}
                type="button"
                className="chip"
                aria-pressed={count === each}
                onClick={() => setCount(each)}
              >
                {each}
              </button>
            ))}
          </fieldset>
        </section>
      </div>
      <button
        className="button button-primary admin-go"
        type="button"
        onClick={() =>
          void send(
            { kind: 'addEggs', line, grade, upgrade, count },
            fill(done, { count, line: lineName }),
          )
        }
      >
        {fill(go, { count, line: lineName, grade: gradeName(grade, upgrade) })}
      </button>
    </>
  )
}

// A number the account holds, edited as a draft until the player saves the lot.
interface Field {
  key: string
  name: string
  art: ReactNode
  current: number
  max?: number
  command: (value: number) => AdminCommand
}

function useDrafts(fields: Field[], send: Send, say: (text: string) => void) {
  const [drafts, setDrafts] = useState<Record<string, number>>({})
  const [saving, setSaving] = useState(false)
  const draftOf = (field: Field) => drafts[field.key] ?? field.current
  const changed = fields.filter((field) => draftOf(field) !== field.current)
  const list = changed
    .map((field) =>
      fill(words.change, {
        name: field.name,
        from: formatNumber(field.current),
        to: formatNumber(draftOf(field)),
      }),
    )
    .join(', ')
  const set = (key: string, value: number) => setDrafts((current) => ({ ...current, [key]: value }))
  const undo = () => setDrafts({})
  const save = async () => {
    setSaving(true)
    for (const field of changed) {
      if (!(await send(field.command(draftOf(field))))) {
        setSaving(false)
        return
      }
    }
    setSaving(false)
    setDrafts({})
    say(fill(words.saved, { list }))
  }
  const bar = changed.length ? (
    <div className="admin-savebar">
      <span>
        {fill(changed.length === 1 ? words.changesOne : words.changes, {
          count: changed.length,
          list,
        })}
      </span>
      <span className="admin-savebar-actions">
        <button className="button button-small button-quiet" type="button" onClick={undo}>
          {words.undo}
        </button>
        <button
          className="button button-small button-primary"
          type="button"
          disabled={saving}
          onClick={() => void save()}
        >
          {words.save}
        </button>
      </span>
    </div>
  ) : null
  return { draftOf, set, changed, bar }
}

function FieldTile(props: {
  field: Field
  value: number
  changed: boolean
  onChange: (value: number) => void
}) {
  const { field } = props
  return (
    <li className="admin-field" data-changed={props.changed}>
      <span className="admin-field-art">{field.art}</span>
      <b>{field.name}</b>
      <Stepper
        label={fill(words.quantityOf, { name: field.name })}
        value={props.value}
        max={field.max}
        onChange={props.onChange}
      />
    </li>
  )
}

const POTION_KINDS = Object.keys(POTIONS) as (keyof typeof POTIONS)[]

function itemFields(state: GameState): Field[] {
  const item = (id: string, name: string, art: IconArt, current: number): Field => ({
    key: `item:${id}`,
    name,
    art: <ArtIcon name={art} size={44} />,
    current,
    command: (quantity) => ({ kind: 'item', item: id, quantity }),
  })
  return [
    ...POTION_KINDS.map((kind) =>
      item(
        `potion:${kind}`,
        texts.ui.potions.names[kind],
        POTION_ICONS[kind],
        state.inventory.potions[kind] ?? 0,
      ),
    ),
    item('protection', texts.ui.resources.protections, 'protection', state.inventory.protections),
    item('energy', texts.ui.resources.energy, 'data', state.inventory.energy),
    item('ticket', texts.ui.resources.tickets, 'ticket', state.inventory.tickets),
    ...world.chips.map((chip) =>
      item(`chip:${chip}`, texts.chips[chip] ?? chip, 'items', state.inventory.chips[chip] ?? 0),
    ),
  ]
}

function dnaFields(state: GameState): Field[] {
  return LINES.map((line) => ({
    key: `dna:${line}`,
    name: nameOf(line),
    art: <LineArt kind="dna" line={line} size={40} />,
    current: state.dna[line] ?? 0,
    command: (amount) => ({ kind: 'dna', line, amount }),
  }))
}

// The inventory and each line's DNA as tiles with their counts; changes wait for Save.
function ItemsTab({ state, send, say }: TabProps) {
  const items = itemFields(state)
  const dna = dnaFields(state)
  const drafts = useDrafts([...items, ...dna], send, say)
  const tile = (field: Field) => (
    <FieldTile
      key={field.key}
      field={field}
      value={drafts.draftOf(field)}
      changed={drafts.changed.includes(field)}
      onChange={(value) => drafts.set(field.key, value)}
    />
  )
  return (
    <>
      <Head title={words.inventoryTitle} hint={words.inventoryHint} />
      <ul className="admin-fields">{items.map(tile)}</ul>
      <Head title={words.dnaTitle} hint={words.dnaHint} />
      <ul className="admin-fields">{dna.map(tile)}</ul>
      {drafts.bar}
    </>
  )
}

// Bits, the account level and each Tamer's level as drafts, and a fresh test account.
function AccountTab(props: TabProps & { api: Api; run: Run }) {
  const { state, send, say } = props
  const bits: Field = {
    key: 'bits',
    name: words.bits,
    art: <ArtIcon name="bits" size={36} />,
    current: state.account.bits,
    command: (value) => ({ kind: 'bits', bits: value }),
  }
  const level: Field = {
    key: 'level',
    name: words.accountLevel,
    art: <ArtIcon name="medal-gold" size={36} />,
    current: state.account.level,
    max: MAX_LEVEL,
    command: (value) => ({ kind: 'accountLevel', level: value }),
  }
  const tamers: Field[] = state.tamers.map((tamer) => ({
    key: `tamer:${tamer.id}`,
    name: texts.tamers[tamer.id] ?? tamer.id,
    art: <TamerPortrait tamer={tamer.id} height={72} />,
    current: tamer.level,
    max: MAX_LEVEL,
    command: (value) => ({ kind: 'tamerLevel', tamer: tamer.id, level: value }),
  }))
  const drafts = useDrafts([bits, level, ...tamers], send, say)
  const bitsNow = drafts.draftOf(bits)
  const levelNow = drafts.draftOf(level)
  return (
    <>
      <div className="admin-pair">
        <section className="admin-box" data-changed={bitsNow !== bits.current}>
          <h4>{words.bits}</h4>
          <p className="admin-amount numeric">
            <ArtIcon name="bits" size={32} />
            {formatNumber(bitsNow)}
          </p>
          <div className="admin-chips">
            {BITS_STEPS.map((step) => (
              <button
                key={step}
                type="button"
                className="chip"
                onClick={() => drafts.set(bits.key, bitsNow + step)}
              >
                {fill(words.bitsAdd, { amount: formatNumber(step) })}
              </button>
            ))}
            <button type="button" className="chip" onClick={() => drafts.set(bits.key, 0)}>
              {words.zero}
            </button>
          </div>
        </section>
        <section className="admin-box" data-changed={levelNow !== level.current}>
          <h4>{words.accountLevel}</h4>
          <Stepper
            label={words.accountLevel}
            value={levelNow}
            min={1}
            max={MAX_LEVEL}
            onChange={(value) => drafts.set(level.key, value)}
          />
          <div className="admin-chips">
            {LEVEL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className="chip"
                aria-pressed={levelNow === preset}
                onClick={() => drafts.set(level.key, preset)}
              >
                {preset}
              </button>
            ))}
          </div>
        </section>
      </div>
      <Head title={words.tamersTitle} hint={words.tamersHint} />
      <ul className="admin-tamers">
        {tamers.map((tamer) => (
          <li
            key={tamer.key}
            className="admin-tamer"
            data-active={tamer.key === `tamer:${state.account.activeTamer}`}
            data-changed={drafts.changed.includes(tamer)}
          >
            {tamer.key === `tamer:${state.account.activeTamer}` ? (
              <span className="admin-tamer-active">{words.active}</span>
            ) : null}
            <span className="admin-tamer-art">{tamer.art}</span>
            <b>{tamer.name}</b>
            <Stepper
              label={fill(words.tamerLevelOf, { tamer: tamer.name })}
              value={drafts.draftOf(tamer)}
              min={1}
              max={MAX_LEVEL}
              onChange={(value) => drafts.set(tamer.key, value)}
            />
          </li>
        ))}
      </ul>
      {drafts.bar}
      <TestAccount api={props.api} run={props.run} />
    </>
  )
}

function TestAccount(props: { api: Api; run: Run }) {
  const [group, setGroup] = useState(world.starterGroups[0]?.id ?? '')
  const groupTamers = world.starterGroups.find(({ id }) => id === group)?.tamers ?? []
  const [tamer, setTamer] = useState(groupTamers[0] ?? '')
  const create = async () => {
    const created = await props.run(() =>
      props.api.createTestAccount({ starterGroup: group, tamer }),
    )
    // The session cookie now points at the new account; a fresh load starts its game clean.
    if (created) window.location.reload()
  }
  return (
    <section className="admin-box admin-test">
      <h4>
        <ArtIcon name="add" size={28} />
        {words.testAccount}
      </h4>
      <p>{words.testAccountHint}</p>
      <fieldset className="admin-chips" aria-label={words.group}>
        {world.starterGroups.map((each) => (
          <button
            key={each.id}
            type="button"
            className="chip"
            aria-pressed={each.id === group}
            onClick={() => {
              setGroup(each.id)
              setTamer(each.tamers[0] ?? '')
            }}
          >
            {texts.starterGroups[each.id] ?? each.id}
          </button>
        ))}
      </fieldset>
      <fieldset className="admin-chips" aria-label={words.tamer}>
        {groupTamers.map((each) => (
          <button
            key={each}
            type="button"
            className="chip"
            aria-pressed={each === tamer}
            onClick={() => setTamer(each)}
          >
            {texts.tamers[each] ?? each}
          </button>
        ))}
      </fieldset>
      <button className="button" type="button" onClick={() => void create()}>
        {words.create}
      </button>
    </section>
  )
}
