import { fill, texts, world } from '@dmi/content'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { useEffect } from 'react'
import { expect, test, vi } from 'vitest'
import { App } from './App'
import { type Api, ApiError } from './api'
import { type BattleView, farmScene } from './battle/scene'
import { NOW, sampleState } from './test/state'

function unexpected(): never {
  throw new Error('unexpected request')
}

function fakeApi(overrides: Partial<Api>): Api {
  return {
    me: unexpected,
    createAccount: unexpected,
    devLogin: unexpected,
    logout: unexpected,
    setTeam: unexpected,
    setTamer: unexpected,
    farm: unexpected,
    hub: unexpected,
    setPotionThreshold: unexpected,
    buyPotions: unexpected,
    exchange: unexpected,
    upgradeEgg: unexpected,
    sellEgg: unexpected,
    incubate: unexpected,
    cancelIncubation: unexpected,
    collectHatch: unexpected,
    evolve: unexpected,
    fuse: unexpected,
    dismiss: unexpected,
    ...overrides,
  }
}

const Battle: BattleView = ({ scene }) => <div data-testid="battle">{scene?.key ?? 'none'}</div>

// Every battle ends as soon as it is staged.
const Instant: BattleView = ({ scene, onEnd }) => {
  useEffect(() => {
    if (scene) onEnd(scene.key)
  }, [scene, onEnd])
  return <div data-testid="battle">{scene?.mode ?? 'none'}</div>
}

test('a visitor without a session sees the Discord sign-in', async () => {
  render(
    <App
      api={fakeApi({ me: () => Promise.reject(new ApiError(401, 'signed-out')) })}
      Battle={Battle}
    />,
  )

  const link = await screen.findByRole('link', { name: texts.ui.signIn.discord })
  expect(link.getAttribute('href')).toBe('/api/auth/discord')
})

test('a new player picks a starter and a nickname, then lands in the game', async () => {
  const createAccount = vi.fn(() => Promise.resolve(sampleState()))
  render(
    <App
      api={fakeApi({
        me: () => Promise.reject(new ApiError(403, 'signup-pending')),
        createAccount,
      })}
      Battle={Battle}
    />,
  )

  fireEvent.change(await screen.findByRole('textbox', { name: texts.ui.createAccount.nickname }), {
    target: { value: 'Taichi' },
  })
  fireEvent.click(screen.getByRole('button', { name: texts.ui.createAccount.start }))

  expect(await screen.findByText('Taichi')).toBeDefined()
  expect(createAccount).toHaveBeenCalledWith({
    nickname: 'Taichi',
    starterGroup: 'adventure',
    tamer: 'tai',
  })
})

test('the game shows the team, the resources, the farm log and the battle being farmed', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)

  const team = await screen.findByRole('region', { name: texts.ui.team.title })
  expect(within(team).getByText('Agumon')).toBeDefined()
  expect(within(team).getByText(texts.ui.team.fallen)).toBeDefined()
  const resources = screen.getByRole('region', { name: texts.ui.resources.title })
  expect(within(resources).getByText('500')).toBeDefined()
  expect(screen.getByTestId('battle').textContent).toBe('farm-farm-1-0')

  fireEvent.click(screen.getByRole('button', { name: texts.ui.log.open }))
  const log = screen.getByRole('region', { name: texts.ui.log.title })
  expect(within(log).getByText(texts.ui.log.away)).toBeDefined()
})

test('new farm log entries stay lit while the log is open and clear once it closes', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)

  const opener = await screen.findByRole('button', { name: texts.ui.log.open })
  fireEvent.pointerEnter(opener)
  fireEvent.click(opener)
  const log = screen.getByRole('region', { name: texts.ui.log.title })
  expect(within(log).getByText(texts.ui.log.away).closest('li')?.className).toBe('log-new')

  fireEvent.click(within(log).getByRole('button', { name: texts.ui.nav.close }))
  expect(screen.getByRole('button', { name: texts.ui.log.open }).className).not.toContain(
    'earnings-unseen',
  )
})

test('a boss that fell while away shows in the farm log', async () => {
  const state = sampleState()
  state.sinceLastVisit = { ...state.sinceLastVisit, victories: 0, bossVictories: 1, bits: 60 }
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.log.open }))
  const log = screen.getByRole('region', { name: texts.ui.log.title })
  const entry = within(log).getByText(texts.ui.log.away).parentElement
  expect(entry?.textContent).toContain(fill(texts.ui.log.boss, { count: '1' }))
  expect(entry?.textContent).not.toContain(fill(texts.ui.log.victories, { count: '0' }))
})

test('the boss result stays on the stage after the farm moves on to the next battle', async () => {
  const boss = sampleState()
  boss.farm.nextBossAt = boss.farm.nextBattleAt
  const outcome = farmScene(boss, world)?.log.outcome
  const after = sampleState()
  after.farm = {
    ...after.farm,
    battleIndex: 1,
    nextBattleAt: NOW + 3000,
    nextBossAt: NOW + 600_000,
  }
  const me = vi.fn<Api['me']>().mockResolvedValueOnce(boss).mockResolvedValue(after)
  render(<App api={fakeApi({ me })} Battle={Instant} />)

  expect(await screen.findByTestId('battle')).toHaveProperty('textContent', 'boss')
  await waitFor(() => expect(screen.getByTestId('battle').textContent).toBe('farm'), {
    timeout: 3000,
  })
  expect(outcome).toBeDefined()
  expect(screen.getByText(texts.ui.battle[outcome ?? 'victory'])).toBeDefined()
})

test('buying potions sends the request and shows the state the server answers', async () => {
  const buyPotions = vi.fn((quantity: number) => {
    const next = sampleState()
    next.account.bits = 300
    next.inventory.potions += quantity
    next.sinceLastVisit = { ...next.sinceLastVisit, victories: 0, bits: 0, data: {} }
    return Promise.resolve(next)
  })
  render(
    <App api={fakeApi({ me: () => Promise.resolve(sampleState()), buyPotions })} Battle={Battle} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.items }))
  fireEvent.click(screen.getByRole('button', { name: texts.ui.potions.buy }))

  const resources = screen.getByRole('region', { name: texts.ui.resources.title })
  expect(await within(resources).findByText('300')).toBeDefined()
  expect(within(resources).getByText('12')).toBeDefined()
  expect(buyPotions).toHaveBeenCalledWith(10)
})

test('going to the Hub stops the farm from the maps screen', async () => {
  const hub = vi.fn(() => {
    const next = sampleState()
    next.farm.status = 'stopped'
    return Promise.resolve(next)
  })
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()), hub })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.maps }))
  fireEvent.click(screen.getByRole('button', { name: texts.ui.mapsScreen.goHub }))

  expect(await screen.findByRole('button', { name: texts.ui.mapsScreen.inHub })).toBeDefined()
  expect(hub).toHaveBeenCalledOnce()
})

test('editing the team sets the skill order apart from the field order', async () => {
  const setTeam = vi.fn(() => Promise.resolve(sampleState()))
  render(
    <App api={fakeApi({ me: () => Promise.resolve(sampleState()), setTeam })} Battle={Battle} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.dock.edit }))
  const order = screen.getByRole('list', { name: texts.ui.teamScreen.skillOrder })
  expect(
    within(order)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual([expect.stringContaining('Agumon'), expect.stringContaining('Gabumon')])
  fireEvent.click(
    within(order).getByRole('button', {
      name: fill(texts.ui.teamScreen.moveUp, { name: 'Gabumon' }),
    }),
  )
  fireEvent.click(screen.getByRole('button', { name: texts.ui.teamScreen.save }))

  expect(setTeam).toHaveBeenCalledWith(['d1', 'd2'], ['d2', 'd1'])
})

test('evolving asks for the level and every chip the evolution costs', async () => {
  const withChips = (count: number) => {
    const state = sampleState()
    state.digimon = state.digimon.map((each) => (each.id === 'd1' ? { ...each, level: 20 } : each))
    state.inventory.chips = { 'chip-fire': count }
    return state
  }
  const evolveButton = async (count: number) => {
    const { unmount } = render(
      <App api={fakeApi({ me: () => Promise.resolve(withChips(count)) })} Battle={Battle} />,
    )
    fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.collection }))
    const button = screen.getByRole('button', {
      name: new RegExp(fill(texts.ui.collection.evolve, { species: 'Greymon' })),
    })
    const result = {
      disabled: (button as HTMLButtonElement).disabled,
      text: button.parentElement?.textContent,
    }
    unmount()
    return result
  }

  const short = await evolveButton(19)
  expect(short.disabled).toBe(true)
  expect(short.text).toContain(
    fill(texts.ui.collection.evolveNeeds, { level: '20', count: '20', chip: 'Chip de Fogo' }),
  )
  expect((await evolveButton(20)).disabled).toBe(false)
})

test('chips and upgrade items show on the items screen once the account has any', async () => {
  const state = sampleState()
  state.inventory.chips = { 'chip-fire': 2 }
  state.inventory.upgradeItems = { agumon: 1, gabumon: 0 }
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.items }))
  const items = screen.getByRole('region', { name: texts.ui.resources.items })
  expect(within(items).getByText('Chip de Fogo')).toBeDefined()
  expect(within(items).getByText('Aprimoramento Agumon')).toBeDefined()
  expect(within(items).queryByText('Aprimoramento Gabumon')).toBeNull()
})

test('an unreachable server shows the reason and a retry instead of the sign-in', async () => {
  const me = vi
    .fn<Api['me']>()
    .mockRejectedValueOnce(new ApiError(0, 'network'))
    .mockResolvedValueOnce(sampleState())
  render(<App api={fakeApi({ me })} Battle={Battle} />)

  expect(await screen.findByText(texts.errors.network ?? '')).toBeDefined()
  expect(screen.queryByRole('link', { name: texts.ui.signIn.discord })).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: texts.ui.signIn.retry }))
  expect(await screen.findByText('Taichi')).toBeDefined()
})

test('a signup whose session expired goes back to the sign-in', async () => {
  render(
    <App
      api={fakeApi({
        me: () => Promise.reject(new ApiError(403, 'signup-pending')),
        createAccount: () => Promise.reject(new ApiError(401, 'signed-out')),
      })}
      Battle={Battle}
    />,
  )

  fireEvent.change(await screen.findByRole('textbox', { name: texts.ui.createAccount.nickname }), {
    target: { value: 'Taichi' },
  })
  fireEvent.click(screen.getByRole('button', { name: texts.ui.createAccount.start }))

  expect(await screen.findByRole('link', { name: texts.ui.signIn.discord })).toBeDefined()
})
