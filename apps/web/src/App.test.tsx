import { texts } from '@dmi/content'
import type { GameState } from '@dmi/protocol'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { App } from './App'
import { type Api, ApiError } from './api'
import type { BattleView } from './battle/scene'

const NOW = Date.UTC(2026, 11, 1, 12)

function sampleState(): GameState {
  return {
    now: NOW,
    account: { nickname: 'Taichi', bits: 500, activeTamer: 'tai', potionThreshold: 30 },
    tamers: [{ id: 'tai', level: 3, xp: 10 }],
    digimon: [
      {
        id: 'd1',
        species: 'agumon',
        level: 4,
        xp: 0,
        size: 100,
        hp: 120,
        maxHp: 150,
        origin: null,
      },
      { id: 'd2', species: 'gabumon', level: 4, xp: 0, size: 100, hp: 0, maxHp: 140, origin: null },
    ],
    eggs: [],
    incubator: null,
    inventory: { potions: 2, protections: 0, chips: {}, upgradeItems: {} },
    data: { agumon: 40 },
    farm: {
      id: 'farm-1',
      map: 'forest',
      team: ['d1', 'd2'],
      status: 'farming',
      nextBattleAt: NOW - 1000,
      battleIndex: 0,
    },
    maps: ['forest'],
    bosses: { forest: NOW },
    sinceLastVisit: {
      victories: 3,
      defeated: false,
      bits: 45,
      data: { agumon: 12 },
      chips: {},
      protections: 0,
      potionsUsed: 0,
    },
  }
}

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
    fightBoss: unexpected,
    ...overrides,
  }
}

const Battle: BattleView = ({ scene }) => <div data-testid="battle">{scene?.key ?? 'none'}</div>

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
  const log = screen.getByRole('region', { name: texts.ui.log.title })
  expect(within(log).getByText(texts.ui.log.away)).toBeDefined()
  expect(screen.getByTestId('battle').textContent).toBe('farm-farm-1-0')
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

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.potions.buy }))

  const resources = screen.getByRole('region', { name: texts.ui.resources.title })
  expect(await within(resources).findByText('300')).toBeDefined()
  expect(within(resources).getByText('12')).toBeDefined()
  expect(buyPotions).toHaveBeenCalledWith(10)
})
