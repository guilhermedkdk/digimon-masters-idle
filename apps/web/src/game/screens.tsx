import { fill, texts, world } from '@dmi/content'
import {
  BOSS_COOLDOWN_MS,
  DATA_PER_EXCHANGE,
  dismissPrice,
  EGG_LIMIT,
  eggPrice,
  FUSION_BITS,
  naturalStats,
  sizeRange,
} from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import { useState } from 'react'
import type { Api } from '../api'
import { formatDuration, formatNumber, Icon, Panel, Portrait, TamerPortrait } from '../ui'
import type { Run } from './Game'

export type ScreenId = 'team' | 'collection' | 'eggs' | 'tamers' | 'maps' | 'credits'

type Act = (request: () => Promise<GameState>) => Promise<void>

interface ScreenProps {
  state: GameState
  api: Api
  act: Act
  run: Run
  now: number
  onFightBoss: (map: string) => void
}

/** The screen the player opened, under the battle display. */
export function Screens(props: ScreenProps & { screen: ScreenId; onClose: () => void }) {
  const titles: Record<ScreenId, string> = {
    team: texts.ui.teamScreen.title,
    collection: texts.ui.collection.title,
    eggs: texts.ui.eggs.title,
    tamers: texts.ui.tamersScreen.title,
    maps: texts.ui.mapsScreen.title,
    credits: texts.ui.credits.title,
  }
  return (
    <Panel title={titles[props.screen]} className="screen">
      <button className="button button-small screen-close" type="button" onClick={props.onClose}>
        <Icon name="back" size={16} />
        {texts.ui.nav.close}
      </button>
      {props.screen === 'team' ? <TeamScreen {...props} /> : null}
      {props.screen === 'collection' ? <CollectionScreen {...props} /> : null}
      {props.screen === 'eggs' ? <EggsScreen {...props} /> : null}
      {props.screen === 'tamers' ? <TamersScreen {...props} /> : null}
      {props.screen === 'maps' ? <MapsScreen {...props} /> : null}
      {props.screen === 'credits' ? <CreditsScreen /> : null}
    </Panel>
  )
}

function TeamScreen({ state, api, act }: ScreenProps) {
  const [chosen, setChosen] = useState<string[]>(state.farm.team)
  const [order, setOrder] = useState<string[]>(state.farm.skillOrder)
  const toggle = (id: string) => {
    if (chosen.includes(id)) {
      setChosen(chosen.filter((each) => each !== id))
      setOrder(order.filter((each) => each !== id))
    } else if (chosen.length < 3) {
      setChosen([...chosen, id])
      setOrder([...order, id])
    }
  }
  // Swaps a Digimon with the one before it in the skill order.
  const moveUp = (index: number) => {
    const previous = order[index - 1]
    const current = order[index]
    if (previous === undefined || current === undefined) return
    setOrder(order.with(index - 1, current).with(index, previous))
  }
  const nameOf = (id: string) => {
    const species = state.digimon.find((each) => each.id === id)?.species
    return species ? (texts.species[species] ?? species) : id
  }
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
                className="digimon-card"
                aria-pressed={slot >= 0}
                onClick={() => toggle(digimon.id)}
              >
                <Portrait species={digimon.species} height={56} />
                <span className="team-name">{texts.species[digimon.species]}</span>
                <span className="numeric muted">
                  {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })} ·{' '}
                  {digimon.size}%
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
      <h3 className="subhead" id="skill-order">
        {texts.ui.teamScreen.skillOrder}
      </h3>
      <p className="muted small">{texts.ui.teamScreen.skillOrderHint}</p>
      <ol className="skill-order" aria-labelledby="skill-order">
        {order.map((id, index) => (
          <li key={id}>
            <span className="numeric muted">{index + 1}</span>
            <span>{nameOf(id)}</span>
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
        ))}
      </ol>
      <button
        className="button button-primary"
        type="button"
        disabled={chosen.length === 0}
        onClick={() => act(() => api.setTeam(chosen, order))}
      >
        {texts.ui.teamScreen.save}
      </button>
    </div>
  )
}

function DigimonSheet({ digimon, state, api, act }: ScreenProps & { digimon: DigimonView }) {
  const species = world.species[digimon.species]
  if (!species) return null
  const stats = naturalStats({ ...species, level: digimon.level, size: digimon.size })
  const inTeam = state.farm.team.includes(digimon.id)
  const evolutions = world.evolutions.filter(({ from }) => from === digimon.species)
  return (
    <div className="sheet">
      <div className="sheet-head">
        <Portrait species={digimon.species} height={96} />
        <div>
          <h3>{texts.species[digimon.species]}</h3>
          <p className="muted">
            {texts.ui.collection.stage[species.stage]} ·{' '}
            {texts.ui.collection.affinity[species.affinity]} ·{' '}
            <span className="numeric">
              {fill(texts.ui.team.level, { level: formatNumber(digimon.level) })}
            </span>
          </p>
          <p className="muted">
            {texts.ui.collection.size} <span className="numeric">{digimon.size}%</span> ·{' '}
            {texts.ui.collection.origin}:{' '}
            {digimon.origin
              ? `${digimon.origin.grade} +${digimon.origin.upgrade}`
              : texts.ui.collection.starter}
          </p>
        </div>
      </div>
      <dl className="stats">
        {(['hp', 'atk', 'ski', 'def'] as const).map((stat) => (
          <div key={stat}>
            <dt>{texts.ui.collection.statNames[stat]}</dt>
            <dd className="numeric">{formatNumber(stats[stat])}</dd>
          </div>
        ))}
      </dl>
      <div className="sheet-actions">
        {evolutions.map((evolution) => (
          <button
            key={evolution.to}
            className="button"
            type="button"
            disabled={
              digimon.level < evolution.level || (state.inventory.chips[evolution.chip] ?? 0) < 1
            }
            onClick={() => act(() => api.evolve(digimon.id, evolution.to))}
            title={fill(texts.ui.collection.evolveNeeds, {
              level: evolution.level,
              chip: texts.chips[evolution.chip] ?? evolution.chip,
            })}
          >
            {fill(texts.ui.collection.evolve, {
              species: texts.species[evolution.to] ?? evolution.to,
            })}
            <span className="muted small">
              {fill(texts.ui.collection.evolveNeeds, {
                level: evolution.level,
                chip: texts.chips[evolution.chip] ?? evolution.chip,
              })}
            </span>
          </button>
        ))}
        {inTeam ? (
          <span className="chip">{texts.ui.collection.inTeam}</span>
        ) : (
          <button
            className="button button-small"
            type="button"
            onClick={() => act(() => api.dismiss(digimon.id))}
          >
            {fill(texts.ui.collection.dismiss, {
              bits: formatNumber(dismissPrice({ level: digimon.level, stage: species.stage })),
            })}
          </button>
        )}
      </div>
    </div>
  )
}

function CollectionScreen(props: ScreenProps) {
  const { state, api, run, act } = props
  const [selected, setSelected] = useState(state.digimon[0]?.id ?? '')
  const [fusion, setFusion] = useState<string[]>([])
  const digimon = state.digimon.find(({ id }) => id === selected) ?? state.digimon[0]
  const recipe = (() => {
    const [a, b] = fusion.map((id) => state.digimon.find((each) => each.id === id)?.species)
    return world.recipes.find(({ parents: [x, y] }) => (x === a && y === b) || (x === b && y === a))
  })()
  const champions = state.digimon.filter(
    ({ species, id }) =>
      world.species[species]?.stage === 'champion' && !state.farm.team.includes(id),
  )
  return (
    <div className="screen-body collection">
      <ul className="digimon-grid">
        {state.digimon.map((each) => (
          <li key={each.id}>
            <button
              type="button"
              className="digimon-card"
              aria-pressed={each.id === digimon?.id}
              onClick={() => setSelected(each.id)}
            >
              <Portrait species={each.species} height={48} />
              <span className="team-name">{texts.species[each.species]}</span>
              <span className="numeric muted">
                {fill(texts.ui.team.level, { level: formatNumber(each.level) })} · {each.size}%
              </span>
            </button>
          </li>
        ))}
      </ul>
      {digimon ? <DigimonSheet {...props} digimon={digimon} /> : null}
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
                onClick={() =>
                  setFusion((current) =>
                    current.includes(each.id)
                      ? current.filter((id) => id !== each.id)
                      : [...current, each.id].slice(-2),
                  )
                }
              >
                {texts.species[each.species]} {fill(texts.ui.team.level, { level: each.level })}
              </button>
            ))}
          </div>
          {recipe && fusion.length === 2 ? (
            <button
              className="button button-primary"
              type="button"
              onClick={async () => {
                const [first, second] = fusion
                if (!first || !second) return
                const response = await run(() => api.fuse(first, second))
                if (response) {
                  await act(async () => response.state)
                  setFusion([])
                  setSelected(response.result.digimon)
                }
              }}
            >
              {fill(texts.ui.collection.fuseInto, {
                species: texts.species[recipe.result] ?? recipe.result,
                bits: formatNumber(FUSION_BITS),
              })}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

function EggsScreen({ state, api, act, run }: ScreenProps) {
  const [protect, setProtect] = useState(false)
  const [outcome, setOutcome] = useState<string | null>(null)
  const lines = Object.entries(state.data)
  return (
    <div className="screen-body eggs">
      <section>
        <h3 className="subhead">{texts.ui.eggs.data}</h3>
        <p className="muted">{texts.ui.eggs.exchangeHint}</p>
        <ul className="data-exchange">
          {lines.map(([line, amount]) => (
            <li key={line}>
              <Portrait species={line} height={32} />
              <span>{texts.species[line]}</span>
              <span className="numeric">{formatNumber(amount)}</span>
              <button
                className="button button-small button-primary"
                type="button"
                disabled={amount < DATA_PER_EXCHANGE || state.eggs.length >= EGG_LIMIT}
                onClick={() => act(() => api.exchange(line, 'egg'))}
              >
                <Icon name="egg" size={16} />
                {texts.ui.eggs.buyEgg}
              </button>
              <button
                className="button button-small"
                type="button"
                disabled={amount < DATA_PER_EXCHANGE}
                onClick={() => act(() => api.exchange(line, 'upgradeItem'))}
              >
                {texts.ui.eggs.buyItem}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="subhead">{texts.ui.eggs.list}</h3>
        {state.eggs.length > 0 && state.inventory.protections > 0 ? (
          <label className="protect">
            <input
              type="checkbox"
              checked={protect}
              onChange={(event) => setProtect(event.target.checked)}
            />
            {texts.ui.eggs.protect} ({formatNumber(state.inventory.protections)})
          </label>
        ) : null}
        {outcome ? <p className="lit">{outcome}</p> : null}
        {state.eggs.length ? (
          <ul className="egg-list">
            {state.eggs.map((egg) => {
              const range = sizeRange(egg)
              const items = state.inventory.upgradeItems[egg.line] ?? 0
              return (
                <li key={egg.id}>
                  <div className="egg-badge">
                    <Portrait species={egg.line} height={36} />
                    <span className="grade numeric">{egg.grade}</span>
                    <span className="numeric muted">+{egg.upgrade}</span>
                  </div>
                  <span className="numeric muted">{fill(texts.ui.eggs.range, range)}</span>
                  <span className="muted small">
                    {fill(items === 1 ? texts.ui.eggs.item : texts.ui.eggs.items, { count: items })}
                  </span>
                  <div className="egg-actions">
                    <button
                      className="button button-small"
                      type="button"
                      disabled={items < 1 || egg.upgrade >= 10}
                      onClick={async () => {
                        const response = await run(() =>
                          api.upgradeEgg(egg.id, protect && state.inventory.protections > 0),
                        )
                        if (!response) return
                        await act(async () => response.state)
                        setOutcome(texts.ui.eggs.outcome[response.result.outcome])
                      }}
                    >
                      {texts.ui.eggs.upgrade}
                    </button>
                    <button
                      className="button button-small button-primary"
                      type="button"
                      disabled={state.incubator !== null}
                      onClick={() => act(() => api.incubate(egg.id))}
                    >
                      {texts.ui.eggs.incubate}
                    </button>
                    <button
                      className="button button-small"
                      type="button"
                      onClick={() => act(() => api.sellEgg(egg.id))}
                    >
                      {fill(texts.ui.eggs.sell, { bits: eggPrice(egg.grade) })}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="muted">{texts.ui.eggs.none}</p>
        )}
      </section>
    </div>
  )
}

function TamersScreen({ state, api, act }: ScreenProps) {
  return (
    <div className="screen-body">
      <p className="muted">{texts.ui.tamersScreen.hint}</p>
      <ul className="tamer-list">
        {state.tamers.map((tamer) => {
          const passive = world.tamers[tamer.id]?.passive
          const active = tamer.id === state.account.activeTamer
          return (
            <li key={tamer.id} className={active ? 'tamer-active' : ''}>
              <TamerPortrait tamer={tamer.id} height={72} />
              <div>
                <p className="team-name">
                  {texts.tamers[tamer.id]}{' '}
                  <span className="numeric muted">
                    {fill(texts.ui.tamer.level, { level: formatNumber(tamer.level) })}
                  </span>
                </p>
                {passive ? (
                  <p className="muted">
                    {fill(texts.passives[passive.kind] ?? '', {
                      bonus: Math.round(passive.bonus * 100),
                    })}
                  </p>
                ) : null}
              </div>
              {active ? (
                <span className="chip chip-on">{texts.ui.tamersScreen.active}</span>
              ) : (
                <button
                  className="button button-small"
                  type="button"
                  onClick={() => act(() => api.setTamer(tamer.id))}
                >
                  {texts.ui.tamersScreen.choose}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function MapsScreen({ state, api, act, now, onFightBoss }: ScreenProps) {
  const inHub = state.farm.status === 'stopped'
  return (
    <ul className="screen-body map-list">
      <li className="map-hub">
        <div className="map-head">
          <h3>{texts.hub}</h3>
          <span className="muted small">{texts.ui.mapsScreen.hubHint}</span>
        </div>
        <div className="map-actions">
          <button
            className="button button-small"
            type="button"
            disabled={inHub}
            onClick={() => act(() => api.hub())}
          >
            <Icon name="hub" />
            {inHub ? texts.ui.mapsScreen.inHub : texts.ui.mapsScreen.goHub}
          </button>
        </div>
      </li>
      {world.maps.map((map) => {
        const open = state.maps.includes(map.id)
        const here = state.farm.map === map.id && state.farm.status === 'farming'
        const lastWin = state.bosses[map.id]
        const ready = lastWin === undefined || now >= lastWin + BOSS_COOLDOWN_MS
        const after = map.unlock.afterBossOf
        return (
          <li key={map.id} className={open ? '' : 'map-locked'}>
            <div className="map-head">
              <h3>{texts.maps[map.id]}</h3>
              <span className="chip numeric">{fill(texts.ui.battle.levels, map.levels)}</span>
              <span className="muted small">
                {map.reward === 'data'
                  ? texts.ui.mapsScreen.rewardData
                  : texts.ui.mapsScreen.rewardItems}
              </span>
            </div>
            <div className="map-enemies">
              {map.enemies.map((species) => (
                <Portrait key={species} species={species} height={40} />
              ))}
            </div>
            {open ? (
              <div className="map-actions">
                <button
                  className="button button-small button-primary"
                  type="button"
                  disabled={here}
                  onClick={() => act(() => api.farm(map.id))}
                >
                  {here ? texts.ui.mapsScreen.farming : texts.ui.mapsScreen.farmHere}
                </button>
                {map.boss ? (
                  <button
                    className="button button-small"
                    type="button"
                    disabled={!ready}
                    onClick={() => onFightBoss(map.id)}
                  >
                    <Icon name="boss" size={16} />
                    {ready
                      ? fill(texts.ui.mapsScreen.boss, {
                          species: texts.species[map.boss.species] ?? '',
                        })
                      : fill(texts.ui.mapsScreen.cooldown, {
                          time: formatDuration((lastWin ?? now) + BOSS_COOLDOWN_MS - now),
                        })}
                  </button>
                ) : null}
              </div>
            ) : (
              <p className="muted small">
                {after
                  ? fill(texts.ui.mapsScreen.locked, {
                      map: texts.maps[after] ?? after,
                      level: map.unlock.tamerLevel,
                    })
                  : fill(texts.ui.mapsScreen.lockedLevel, { level: map.unlock.tamerLevel })}
              </p>
            )}
          </li>
        )
      })}
    </ul>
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
