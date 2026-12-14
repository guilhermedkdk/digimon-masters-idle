import { fill, texts, world } from '@dmi/content'
import { type Grade, MAX_DIGIMON_LEVEL, POTIONS, SIZE_RANGES } from '@dmi/game'
import type { AdminCommand, GameState } from '@dmi/protocol'
import { type FormEvent, type ReactNode, useState } from 'react'
import type { Api } from '../api'
import { formatDuration } from '../ui'
import type { Run } from './Game'

const words = texts.ui.admin
const GRADES = Object.keys(SIZE_RANGES) as Grade[]

const byName = (names: Readonly<Record<string, string>>) => (a: string, b: string) =>
  (names[a] ?? a).localeCompare(names[b] ?? b)

// Everything below is read from the world, so new species, lines, maps and chips show up here
// without touching this screen.
const SPECIES = Object.keys(world.species).sort(byName(texts.species))
const LINES = [...new Set(Object.values(world.species).map(({ line }) => line))].sort(
  byName(texts.species),
)
const ITEMS: { id: string; name: string }[] = [
  ...(Object.keys(POTIONS) as (keyof typeof POTIONS)[]).map((kind) => ({
    id: `potion:${kind}`,
    name: texts.ui.potions.names[kind],
  })),
  { id: 'protection', name: texts.ui.resources.protections },
  { id: 'energy', name: texts.ui.resources.energy },
  { id: 'ticket', name: texts.ui.resources.tickets },
  ...world.chips.map((chip) => ({ id: `chip:${chip}`, name: texts.chips[chip] ?? chip })),
]

function held(state: GameState, item: string): number {
  if (item === 'protection') return state.inventory.protections
  if (item === 'energy') return state.inventory.energy
  if (item === 'ticket') return state.inventory.tickets
  if (item.startsWith('chip:')) return state.inventory.chips[item.slice(5)] ?? 0
  const kind = item.slice('potion:'.length) as keyof GameState['inventory']['potions']
  return state.inventory.potions[kind] ?? 0
}

function Row(props: { label: string; onSubmit: () => void; children: ReactNode }) {
  const submit = (event: FormEvent) => {
    event.preventDefault()
    props.onSubmit()
  }
  return (
    <form className="admin-row" onSubmit={submit}>
      {props.children}
      <button className="button button-small" type="submit">
        {props.label}
      </button>
    </form>
  )
}

function NumberInput(props: {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
}) {
  return (
    <label className="admin-field">
      <span className="muted">{props.label}</span>
      <input
        type="number"
        value={props.value}
        min={props.min ?? 0}
        max={props.max}
        step={props.step ?? 1}
        onChange={(event) => props.onChange(Number(event.target.value))}
        required
      />
    </label>
  )
}

function Choice(props: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { id: string; name: string }[]
}) {
  return (
    <label className="admin-field">
      <span className="muted">{props.label}</span>
      <select value={props.value} onChange={(event) => props.onChange(event.target.value)}>
        {props.options.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}

const named = (ids: readonly string[], names: Readonly<Record<string, string>>) =>
  ids.map((id) => ({ id, name: names[id] ?? id }))

/**
 * The admin panel, in development only: shortcuts that rewrite the signed-in account so a
 * scenario can be checked by hand without waiting for the farm, the incubator or the boss roll.
 */
export function AdminScreen(props: {
  state: GameState
  api: Api
  act: (request: () => Promise<GameState>) => Promise<void>
  run: Run
}) {
  const { state, api, act } = props
  const send = (command: AdminCommand) => act(() => api.admin(command))
  return (
    <div className="screen-body admin">
      <p className="muted">{words.hint}</p>
      <AccountSection {...props} send={send} />
      <FarmSection state={state} send={send} />
      <DigimonSection state={state} send={send} />
      <EggSection state={state} send={send} />
      <ItemSection state={state} send={send} />
    </div>
  )
}

type Send = (command: AdminCommand) => Promise<void>

function AccountSection(props: { state: GameState; api: Api; run: Run; send: Send }) {
  const { state, api, run, send } = props
  const [bits, setBits] = useState(state.account.bits)
  const [level, setLevel] = useState(state.account.level)
  const [tamer, setTamer] = useState(state.account.activeTamer)
  const [tamerLevel, setTamerLevel] = useState(
    state.tamers.find(({ id }) => id === state.account.activeTamer)?.level ?? 1,
  )
  const [group, setGroup] = useState(world.starterGroups[0]?.id ?? '')
  const groupTamers = world.starterGroups.find(({ id }) => id === group)?.tamers ?? []
  const [newTamer, setNewTamer] = useState(groupTamers[0] ?? '')

  const createTestAccount = async () => {
    const created = await run(() => api.createTestAccount({ starterGroup: group, tamer: newTamer }))
    // The session cookie now points at the new account; a fresh load starts its game clean.
    if (created) window.location.reload()
  }

  return (
    <section>
      <h3 className="subhead">{words.account}</h3>
      <Row label={words.set} onSubmit={() => void send({ kind: 'bits', bits })}>
        <NumberInput label={words.bits} value={bits} onChange={setBits} />
      </Row>
      <Row label={words.set} onSubmit={() => void send({ kind: 'accountLevel', level })}>
        <NumberInput
          label={words.accountLevel}
          value={level}
          onChange={setLevel}
          min={1}
          max={200}
        />
      </Row>
      <Row
        label={words.set}
        onSubmit={() => void send({ kind: 'tamerLevel', tamer, level: tamerLevel })}
      >
        <Choice
          label={words.tamer}
          value={tamer}
          onChange={(id) => {
            setTamer(id)
            setTamerLevel(state.tamers.find((each) => each.id === id)?.level ?? 1)
          }}
          options={named(
            state.tamers.map(({ id }) => id),
            texts.tamers,
          )}
        />
        <NumberInput
          label={words.tamerLevel}
          value={tamerLevel}
          onChange={setTamerLevel}
          min={1}
          max={200}
        />
      </Row>
      <h4 className="admin-subhead">{words.testAccount}</h4>
      <p className="muted">{words.testAccountHint}</p>
      <Row label={words.create} onSubmit={() => void createTestAccount()}>
        <Choice
          label={words.group}
          value={group}
          onChange={(id) => {
            setGroup(id)
            setNewTamer(world.starterGroups.find((each) => each.id === id)?.tamers[0] ?? '')
          }}
          options={named(
            world.starterGroups.map(({ id }) => id),
            texts.starterGroups,
          )}
        />
        <Choice
          label={words.tamer}
          value={newTamer}
          onChange={setNewTamer}
          options={named(groupTamers, texts.tamers)}
        />
      </Row>
    </section>
  )
}

function FarmSection({ state, send }: { state: GameState; send: Send }) {
  const mapName = texts.maps[state.farm.map] ?? state.farm.map
  const hasBoss = Boolean(world.maps.find(({ id }) => id === state.farm.map)?.boss?.length)
  const [map, setMap] = useState(world.maps[0]?.id ?? '')
  const [minutes, setMinutes] = useState(60)
  return (
    <section>
      <h3 className="subhead">{words.farm}</h3>
      <div className="admin-row">
        <button
          className="button button-primary"
          type="button"
          disabled={!hasBoss}
          onClick={() => void send({ kind: 'bossNow' })}
        >
          {fill(hasBoss ? words.bossNow : words.noBoss, { map: mapName })}
        </button>
      </div>
      <Row label={words.mark} onSubmit={() => void send({ kind: 'defeatBoss', map })}>
        <Choice
          label={words.defeatBoss}
          value={map}
          onChange={setMap}
          options={named(
            world.maps.map(({ id }) => id),
            texts.maps,
          )}
        />
      </Row>
      <Row label={words.simulate} onSubmit={() => void send({ kind: 'absence', minutes })}>
        <NumberInput
          label={words.absence}
          value={minutes}
          onChange={setMinutes}
          min={1}
          max={3 * 24 * 60}
        />
      </Row>
      <p className="muted">{words.absenceHint}</p>
      <div className="admin-row">
        <span className="muted">
          {fill(words.offlineUsed, {
            used: formatDuration(state.offline.usedMs),
            quota: formatDuration(state.offline.quotaMs),
          })}
        </span>
        <button
          className="button button-small"
          type="button"
          onClick={() => void send({ kind: 'resetOffline' })}
        >
          {words.resetOffline}
        </button>
      </div>
    </section>
  )
}

function DigimonSection({ state, send }: { state: GameState; send: Send }) {
  const [species, setSpecies] = useState(SPECIES[0] ?? '')
  const [level, setLevel] = useState(1)
  const [size, setSize] = useState(100)
  const [grade, setGrade] = useState<Grade>('C')
  const [upgrade, setUpgrade] = useState(0)

  const [picked, setPicked] = useState(state.digimon[0]?.id ?? '')
  const current = state.digimon.find(({ id }) => id === picked)
  const [editLevel, setEditLevel] = useState(current?.level ?? 1)
  const [editSize, setEditSize] = useState(current?.size ?? 100)
  const pick = (id: string) => {
    setPicked(id)
    const next = state.digimon.find((each) => each.id === id)
    if (next) {
      setEditLevel(next.level)
      setEditSize(next.size)
    }
  }

  return (
    <section>
      <h3 className="subhead">{words.digimon}</h3>
      <h4 className="admin-subhead">{words.addDigimon}</h4>
      <Row
        label={words.add}
        onSubmit={() => void send({ kind: 'addDigimon', species, level, size, grade, upgrade })}
      >
        <Choice
          label={words.species}
          value={species}
          onChange={setSpecies}
          options={named(SPECIES, texts.species)}
        />
        <NumberInput
          label={words.level}
          value={level}
          onChange={setLevel}
          min={1}
          max={MAX_DIGIMON_LEVEL}
        />
        <NumberInput
          label={words.size}
          value={size}
          onChange={setSize}
          min={50}
          max={200}
          step={0.01}
        />
        <GradeFields grade={grade} upgrade={upgrade} onGrade={setGrade} onUpgrade={setUpgrade} />
      </Row>
      {state.digimon.length ? (
        <>
          <h4 className="admin-subhead">{words.editDigimon}</h4>
          <Row
            label={words.save}
            onSubmit={() =>
              void send({ kind: 'editDigimon', digimon: picked, level: editLevel, size: editSize })
            }
          >
            <Choice
              label={words.pick}
              value={picked}
              onChange={pick}
              options={state.digimon.map((each) => ({
                id: each.id,
                name: `${texts.species[each.species] ?? each.species} · ${fill(texts.ui.tamer.level, { level: each.level })}`,
              }))}
            />
            <NumberInput
              label={words.level}
              value={editLevel}
              onChange={setEditLevel}
              min={1}
              max={MAX_DIGIMON_LEVEL}
            />
            <NumberInput
              label={words.size}
              value={editSize}
              onChange={setEditSize}
              min={50}
              max={200}
              step={0.01}
            />
          </Row>
        </>
      ) : null}
    </section>
  )
}

function GradeFields(props: {
  grade: Grade
  upgrade: number
  onGrade: (grade: Grade) => void
  onUpgrade: (upgrade: number) => void
}) {
  return (
    <>
      <Choice
        label={words.grade}
        value={props.grade}
        onChange={(id) => props.onGrade(id as Grade)}
        options={GRADES.map((id) => ({ id, name: id }))}
      />
      <NumberInput
        label={words.upgrade}
        value={props.upgrade}
        onChange={props.onUpgrade}
        max={10}
      />
    </>
  )
}

function EggSection({ state, send }: { state: GameState; send: Send }) {
  const [line, setLine] = useState(LINES[0] ?? '')
  const [grade, setGrade] = useState<Grade>('C')
  const [upgrade, setUpgrade] = useState(0)
  const [count, setCount] = useState(1)
  return (
    <section>
      <h3 className="subhead">{words.eggs}</h3>
      <Row
        label={words.spawn}
        onSubmit={() => void send({ kind: 'addEggs', line, grade, upgrade, count })}
      >
        <Choice
          label={words.line}
          value={line}
          onChange={setLine}
          options={named(LINES, texts.species)}
        />
        <GradeFields grade={grade} upgrade={upgrade} onGrade={setGrade} onUpgrade={setUpgrade} />
        <NumberInput label={words.count} value={count} onChange={setCount} min={1} max={100} />
      </Row>
      <div className="admin-row">
        <button
          className="button button-small"
          type="button"
          disabled={!state.incubator}
          onClick={() => void send({ kind: 'hatchNow' })}
        >
          {words.hatchNow}
        </button>
      </div>
    </section>
  )
}

function ItemSection({ state, send }: { state: GameState; send: Send }) {
  const [item, setItem] = useState(ITEMS[0]?.id ?? '')
  const [quantity, setQuantity] = useState(held(state, item))
  const [line, setLine] = useState(LINES[0] ?? '')
  const [amount, setAmount] = useState(state.dna[line] ?? 0)
  return (
    <section>
      <h3 className="subhead">{words.items}</h3>
      <Row label={words.set} onSubmit={() => void send({ kind: 'item', item, quantity })}>
        <Choice
          label={words.item}
          value={item}
          onChange={(id) => {
            setItem(id)
            setQuantity(held(state, id))
          }}
          options={ITEMS}
        />
        <NumberInput label={words.quantity} value={quantity} onChange={setQuantity} />
      </Row>
      <Row label={words.set} onSubmit={() => void send({ kind: 'dna', line, amount })}>
        <Choice
          label={words.dna}
          value={line}
          onChange={(id) => {
            setLine(id)
            setAmount(state.dna[id] ?? 0)
          }}
          options={named(LINES, texts.species)}
        />
        <NumberInput label={words.quantity} value={amount} onChange={setAmount} />
      </Row>
    </section>
  )
}
