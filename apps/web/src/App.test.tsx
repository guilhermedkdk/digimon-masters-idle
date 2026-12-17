import { fill, texts, world } from '@dmi/content'
import type { HuntResult } from '@dmi/game'
import type { GameState, HuntView } from '@dmi/protocol'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { type Api, ApiError } from './api'
import { type BattleView, farmScene } from './battle/scene'
import type { HubView } from './hub/view'
import { NOW, sampleState } from './test/state'

function unexpected(): never {
  throw new Error('unexpected request')
}

function fakeApi(overrides: Partial<Api>): Api {
  return {
    me: unexpected,
    // Every visitor's screens ask for these two; tests that care override them.
    signInOptions: () => Promise.resolve({ discord: true, guest: false, dev: false }),
    pendingSignup: () => Promise.resolve({ provider: 'discord', nickname: null }),
    guestLogin: unexpected,
    createAccount: unexpected,
    devLogin: unexpected,
    logout: unexpected,
    deleteAccount: unexpected,
    setTeam: unexpected,
    setTamer: unexpected,
    setPortrait: unexpected,
    farm: unexpected,
    hub: unexpected,
    hunt: unexpected,
    giveUpHunt: unexpected,
    setPotions: unexpected,
    buyPotions: unexpected,
    convertToEgg: unexpected,
    convertToEnergy: unexpected,
    upgradeEgg: unexpected,
    recycleEggs: unexpected,
    setEggFavorite: unexpected,
    setDigimonFavorite: unexpected,
    incubate: unexpected,
    evolve: unexpected,
    fuse: unexpected,
    claimMilestone: unexpected,
    claimBossEggs: unexpected,
    admin: unexpected,
    createTestAccount: unexpected,
    ...overrides,
  }
}

const Battle: BattleView = ({ scene }) => <div data-testid="battle">{scene?.key ?? 'none'}</div>

// Shows the effects it was told to play.
const Dressed: BattleView = ({ effects }) => (
  <div data-testid="battle">{JSON.stringify(effects)}</div>
)

// jsdom cannot draw the city: this stand-in says who walks it and talks for the player.
const Hub: HubView = ({ tamer, onPoint }) => (
  <div data-testid="hub">
    {tamer}
    <button type="button" onClick={() => onPoint('eggs')}>
      eggs
    </button>
  </div>
)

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

afterEach(() => {
  window.history.replaceState(null, '', '/')
})

const signedOut = () => Promise.reject(new ApiError(401, 'signed-out'))

test('a guest enters without Discord when the server opens that door', async () => {
  let pending = false
  const guestLogin = vi.fn(() => {
    pending = true
    return Promise.resolve()
  })
  render(
    <App
      api={fakeApi({
        me: () => (pending ? Promise.reject(new ApiError(401, 'signup-pending')) : signedOut()),
        signInOptions: () => Promise.resolve({ discord: true, guest: true, dev: false }),
        pendingSignup: () => Promise.resolve({ provider: 'guest', nickname: null }),
        guestLogin,
      })}
      Battle={Battle}
    />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.signIn.guest }))
  expect(await screen.findByText(texts.ui.createAccount.guestTitle)).toBeDefined()
  expect(guestLogin).toHaveBeenCalledOnce()
  expect(screen.getByRole('button', { name: texts.ui.createAccount.startGuest })).toBeDefined()
})

test('the guest door stays hidden when the server keeps it closed', async () => {
  render(<App api={fakeApi({ me: signedOut })} Battle={Battle} />)

  await screen.findByRole('link', { name: texts.ui.signIn.discord })
  expect(screen.queryByRole('button', { name: texts.ui.signIn.guest })).toBeNull()
})

test('a sign-in that came back with a reason shows it once', async () => {
  window.history.replaceState(null, '', '/?erro=login-cancelado')
  render(<App api={fakeApi({ me: signedOut })} Battle={Battle} />)

  expect(await screen.findByRole('alert')).toHaveProperty(
    'textContent',
    texts.ui.signIn.returned['login-cancelado'],
  )
  // The URL is cleaned by an effect, which can land after the alert is on screen.
  await waitFor(() => expect(window.location.search).toBe(''))
})

test('the signup offers the nickname suggested by Discord', async () => {
  render(
    <App
      api={fakeApi({
        me: () => Promise.reject(new ApiError(401, 'signup-pending')),
        pendingSignup: () => Promise.resolve({ provider: 'discord', nickname: 'taichiyagami' }),
      })}
      Battle={Battle}
    />,
  )

  expect(await screen.findByDisplayValue('taichiyagami')).toBeDefined()
  expect(screen.getByText(texts.ui.createAccount.discordTitle)).toBeDefined()
})

test('the privacy page opens without a session', async () => {
  window.history.replaceState(null, '', '/privacidade')
  render(<App api={fakeApi({})} Battle={Battle} />)

  expect(
    await screen.findByRole('heading', { level: 1, name: texts.ui.privacy.title }),
  ).toBeDefined()
})

test("the plate's portrait opens the portraits the account may wear, and a pick is the server's", async () => {
  const state = sampleState()
  const setPortrait = vi.fn((portrait: GameState['account']['portrait']) =>
    Promise.resolve({ ...state, account: { ...state.account, portrait } }),
  )
  render(<App api={fakeApi({ me: () => Promise.resolve(state), setPortrait })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.portrait.change }))
  const portraits = screen.getByRole('region', { name: texts.ui.portrait.title })
  // With none picked the account wears its active Tamer.
  const active = within(portraits).getByRole('button', { name: texts.ui.portrait.active })
  expect(active.getAttribute('aria-pressed')).toBe('true')
  // Only what the account has: its one Tamer and the two species of its collection.
  expect(within(portraits).getAllByRole('button')).toHaveLength(4)
  expect(within(portraits).queryByRole('button', { name: 'Greymon' })).toBeNull()

  fireEvent.click(within(portraits).getByRole('button', { name: 'Agumon' }))
  expect(setPortrait).toHaveBeenCalledWith({ kind: 'species', id: 'agumon' })
  await waitFor(() =>
    expect(
      within(portraits).getByRole('button', { name: 'Agumon' }).getAttribute('aria-pressed'),
    ).toBe('true'),
  )
  expect(active.getAttribute('aria-pressed')).toBe('false')
})

test('deleting the account asks for the nickname, then returns to the sign-in', async () => {
  const state = sampleState()
  const deleteAccount = vi.fn((_nickname: string) => Promise.resolve())
  let deleted = false
  render(
    <App
      api={fakeApi({
        me: () => (deleted ? signedOut() : Promise.resolve(state)),
        deleteAccount: (nickname) => {
          deleted = true
          return deleteAccount(nickname)
        },
      })}
      Battle={Battle}
    />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.options }))
  fireEvent.click(screen.getByRole('button', { name: texts.ui.nav.account }))
  const panel = screen.getByRole('region', { name: texts.ui.account.title })
  fireEvent.click(within(panel).getByRole('button', { name: texts.ui.account.deleteOpen }))
  const confirm = within(panel).getByRole('button', { name: texts.ui.account.confirm })
  expect(confirm).toHaveProperty('disabled', true)

  const nickname = state.account.nickname
  fireEvent.change(
    within(panel).getByRole('textbox', {
      name: fill(texts.ui.account.confirmLabel, { nickname }),
    }),
    { target: { value: nickname } },
  )
  fireEvent.click(confirm)

  expect(await screen.findByRole('link', { name: texts.ui.signIn.discord })).toBeDefined()
  expect(deleteAccount).toHaveBeenCalledWith(nickname)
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

test('the game shows the team, the resources and the battle being farmed', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)

  const team = await screen.findByRole('region', { name: texts.ui.team.title })
  expect(within(team).getByText('Agumon')).toBeDefined()
  expect(within(team).getByText(texts.ui.team.fallen)).toBeDefined()
  const plate = screen.getByRole('region', { name: 'Taichi' })
  expect(within(plate).getByText('500')).toBeDefined()
  expect(screen.getByTestId('battle').textContent).toBe(`farm-farm-1-forest-0@${NOW - 1000}`)
})

test('over the field the map shows only its name, its earnings and the boss, each opening on a look', async () => {
  const state = sampleState()
  state.farm.earnings = {
    victories: 12,
    bossVictories: 1,
    bits: 340,
    dna: { palmon: 7, tentomon: 3 },
    tickets: 1,
    eggs: 0,
  }
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)
  const stage = await screen.findByRole('region', { name: texts.maps.forest ?? '' })
  // No level or status badges.
  expect(within(stage).queryByText('Nv. 1–5')).toBeNull()
  expect(within(stage).queryByText(texts.ui.battle.farming)).toBeNull()

  const earnings = within(stage).getByRole('button', { name: texts.ui.mapEarnings.open })
  expect(earnings.textContent).toContain('340')
  expect(earnings.textContent).toContain('10')
  fireEvent.click(earnings)
  const tally = within(stage).getByRole('region', { name: texts.ui.mapEarnings.open })
  expect(
    within(tally).getByText(texts.ui.mapEarnings.victories).parentElement?.textContent,
  ).toContain('12')
  expect(within(tally).getByText('Palmon')).toBeDefined()
  expect(within(tally).getByText('Tentomon')).toBeDefined()
  expect(within(tally).getByText(texts.ui.mapEarnings.tickets)).toBeDefined()
  expect(within(tally).queryByText(texts.ui.mapEarnings.eggs)).toBeNull()
  // A look is not a window: clicking elsewhere puts it away.
  fireEvent.pointerDown(document.body)
  expect(within(stage).queryByRole('region', { name: texts.ui.mapEarnings.open })).toBeNull()

  fireEvent.click(within(stage).getByRole('button', { name: texts.ui.boss.about }))
  const boss = within(stage).getByRole('region', { name: texts.ui.boss.about })
  expect(within(boss).getByText('Goblimon')).toBeDefined()
  expect(within(boss).getByText(texts.ui.boss.howItWorks)).toBeDefined()
})

test('a look over the field is read by resting on it: a mouse click does not pin it', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  const stage = await screen.findByRole('region', { name: texts.maps.forest ?? '' })
  const earnings = within(stage).getByRole('button', { name: texts.ui.mapEarnings.open })

  fireEvent.pointerEnter(earnings, { pointerType: 'mouse' })
  expect(within(stage).getByRole('region', { name: texts.ui.mapEarnings.open })).toBeDefined()
  fireEvent.pointerDown(earnings, { pointerType: 'mouse' })
  fireEvent.click(earnings, { detail: 1 })
  // The mouse may leave the figure for the look, which holds while it rests there.
  fireEvent.pointerLeave(earnings, { pointerType: 'mouse' })
  const look = within(stage).getByRole('region', { name: texts.ui.mapEarnings.open })
  fireEvent.pointerEnter(look, { pointerType: 'mouse' })
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(within(stage).getByRole('region', { name: texts.ui.mapEarnings.open })).toBeDefined()
  fireEvent.pointerLeave(look, { pointerType: 'mouse' })
  await waitFor(() =>
    expect(within(stage).queryByRole('region', { name: texts.ui.mapEarnings.open })).toBeNull(),
  )

  // A finger cannot rest on it, so a tap keeps it open until the next one.
  fireEvent.pointerDown(earnings, { pointerType: 'touch' })
  fireEvent.click(earnings, { detail: 1 })
  expect(within(stage).getByRole('region', { name: texts.ui.mapEarnings.open })).toBeDefined()
})

test('the keyboard pins a look even after the mouse pressed inside it', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  const stage = await screen.findByRole('region', { name: texts.maps.forest ?? '' })
  const earnings = within(stage).getByRole('button', { name: texts.ui.mapEarnings.open })

  fireEvent.pointerDown(earnings, { pointerType: 'mouse' })
  fireEvent.click(earnings, { detail: 0 })
  expect(within(stage).getByRole('region', { name: texts.ui.mapEarnings.open })).toBeDefined()
})

test('the gear on the stage switches an effect off, and the browser remembers it', async () => {
  const api = fakeApi({ me: () => Promise.resolve(sampleState()) })
  const first = render(<App api={api} Battle={Dressed} />)
  const gear = await screen.findByRole('button', { name: texts.ui.stageOptions.open })
  expect(screen.getByTestId('battle').textContent).toBe('{"impact":true,"ambient":true}')

  fireEvent.click(gear)
  fireEvent.click(screen.getByRole('checkbox', { name: texts.ui.stageOptions.ambient }))
  expect(screen.getByTestId('battle').textContent).toBe('{"impact":true,"ambient":false}')

  first.unmount()
  render(<App api={api} Battle={Dressed} />)
  await screen.findByRole('button', { name: texts.ui.stageOptions.open })
  expect(screen.getByTestId('battle').textContent).toBe('{"impact":true,"ambient":false}')
  window.localStorage.clear()
})

test('a farm boss holds the stage through its outcome, then the farm that moved on takes it', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  try {
    const boss = sampleState()
    boss.farm.bossClocks = { [boss.farm.map]: 10 * 60_000 }
    // The fight ended on the server half a second ago: the next answer already moved on.
    const endMs = farmScene(boss, world)?.log.endMs ?? 0
    boss.farm.nextBattleAt = NOW - endMs - 500
    const after = sampleState()
    after.farm = { ...after.farm, battleIndex: 1, nextBattleAt: NOW + 1500, bossClocks: {} }
    const me = vi.fn<Api['me']>().mockResolvedValueOnce(boss).mockResolvedValue(after)
    render(<App api={fakeApi({ me })} Battle={Instant} />)

    expect(await screen.findByTestId('battle')).toHaveProperty('textContent', 'boss')
    await act(() => vi.advanceTimersByTimeAsync(1500))
    expect(me).toHaveBeenCalledTimes(2)
    expect(screen.getByTestId('battle').textContent).toBe('boss')
    await act(() => vi.advanceTimersByTimeAsync(4000))
    expect(screen.getByTestId('battle').textContent).toBe('farm')
  } finally {
    vi.useRealTimers()
  }
})

test('a battle that ends while the last retry still waits asks for the next one at once', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  try {
    // Each answer moves the farm one battle on, and every staged battle ends at once: the second
    // ends while the retry the first one armed is still pending.
    let index = 0
    const me = vi.fn(() => {
      const next = sampleState()
      next.farm = { ...next.farm, battleIndex: index, nextBattleAt: NOW + index * 3000 }
      index += 1
      return Promise.resolve(next)
    })
    render(<App api={fakeApi({ me })} Battle={Instant} />)
    await screen.findByTestId('battle')
    await act(() => vi.advanceTimersByTimeAsync(1000))
    expect(me).toHaveBeenCalledTimes(2)
    await act(() => vi.advanceTimersByTimeAsync(1000))
    expect(me).toHaveBeenCalledTimes(3)
  } finally {
    vi.useRealTimers()
  }
})

test('the boss clock runs down by the second during a farm battle, not only when it ends (HUNT5)', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  try {
    const state = sampleState()
    state.farm = { ...state.farm, nextBattleAt: NOW, bossClocks: { [state.farm.map]: 3 * 60_000 } }
    render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)
    // Seconds left on the clock; the suite's own pace moves the real clock a little too.
    const left = () => {
      const [, minutes, seconds] = /(\d+) min (\d+) s/.exec(
        document.querySelector('.boss-figure')?.textContent ?? '',
      ) ?? ['', '0', '0']
      return Number(minutes) * 60 + Number(seconds)
    }
    await screen.findByTestId('battle')
    const before = left()
    expect(before).toBeGreaterThan(410)

    await act(() => vi.advanceTimersByTimeAsync(5000))
    expect(before - left()).toBeGreaterThanOrEqual(5)
  } finally {
    vi.useRealTimers()
  }
})

test('buying potions sends the request and shows the state the server answers', async () => {
  const buyPotions = vi.fn((_: string, quantity: number) => {
    const next = sampleState()
    next.account.bits = 300
    next.inventory.potions.small += quantity
    next.sinceLastVisit = { ...next.sinceLastVisit, victories: 0, bits: 0, dna: {} }
    return Promise.resolve(next)
  })
  render(
    <App api={fakeApi({ me: () => Promise.resolve(sampleState()), buyPotions })} Battle={Battle} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.items }))
  fireEvent.change(screen.getByRole('spinbutton', { name: texts.ui.potions.quantity }), {
    target: { value: '10' },
  })
  fireEvent.click(
    screen.getByRole('button', {
      name: fill(texts.ui.potions.buyKind, { count: 10, potion: texts.ui.potions.names.small }),
    }),
  )

  const plate = screen.getByRole('region', { name: 'Taichi' })
  expect(await within(plate).findByText('300')).toBeDefined()
  expect(screen.getByText(fill(texts.ui.potions.stock, { count: '12' }))).toBeDefined()
  expect(buyPotions).toHaveBeenCalledWith('small', 10)
})

test('the automatic potion has no kind to pick, a threshold in steps of ten and turns off', async () => {
  // ECO9 and ECO10: the team drinks the largest potion it holds.
  const setPotions = vi.fn(() => Promise.resolve(sampleState()))
  render(
    <App api={fakeApi({ me: () => Promise.resolve(sampleState()), setPotions })} Battle={Battle} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.items }))
  expect(screen.queryAllByRole('radio')).toEqual([])
  expect(screen.getByRole('slider').getAttribute('step')).toBe('10')
  fireEvent.click(screen.getByRole('checkbox', { name: texts.ui.potions.auto }))

  expect(setPotions).toHaveBeenCalledWith({ auto: false })
})

test('going to the Hub stops the farm from the maps screen, which gets out of the way', async () => {
  const hub = vi.fn(() => {
    const next = sampleState()
    next.farm.status = 'stopped'
    return Promise.resolve(next)
  })
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()), hub })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.maps }))
  fireEvent.click(screen.getByRole('button', { name: texts.ui.mapsScreen.goHub }))

  // The window closes on the Hub, as it does on a map; the maps screen then says the team is there.
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: texts.ui.mapsScreen.goHub })).toBeNull(),
  )
  expect(hub).toHaveBeenCalledOnce()
  fireEvent.click(screen.getByRole('button', { name: texts.ui.nav.maps }))
  expect(await screen.findByRole('button', { name: texts.ui.mapsScreen.inHub })).toBeDefined()
})

test('after a defeat the stage says so and sends the team back to the same map at once', async () => {
  const fallen = sampleState()
  fallen.farm.status = 'stopped'
  fallen.sinceLastVisit.defeated = true
  const farm = vi.fn(() => Promise.resolve(sampleState()))
  render(<App api={fakeApi({ me: () => Promise.resolve(fallen), farm })} Battle={Battle} />)

  const stage = await screen.findByRole('region', { name: texts.maps[fallen.farm.map] ?? '' })
  expect(within(stage).getByText(texts.ui.battle.defeat)).toBeDefined()
  fireEvent.click(within(stage).getByRole('button', { name: texts.ui.battle.resume }))

  await waitFor(() => expect(farm).toHaveBeenCalledWith(fallen.farm.map))
})

test('a team stopped in the Hub can also pick another map from the stage', async () => {
  const idle = sampleState()
  idle.farm.status = 'stopped'
  render(<App api={fakeApi({ me: () => Promise.resolve(idle) })} Battle={Battle} />)

  const stage = await screen.findByRole('region', { name: texts.maps[idle.farm.map] ?? '' })
  expect(within(stage).queryByText(texts.ui.battle.defeat)).toBeNull()
  fireEvent.click(within(stage).getByRole('button', { name: texts.ui.battle.otherMap }))

  expect(await screen.findByRole('heading', { name: texts.ui.mapsScreen.title })).toBeDefined()
})

test('the notice over the field is a mark: a tap reads it and offers the way there', async () => {
  const idle = sampleState()
  idle.farm.status = 'stopped'
  render(<App api={fakeApi({ me: () => Promise.resolve(idle) })} Battle={Battle} />)

  const stage = await screen.findByRole('region', { name: texts.maps[idle.farm.map] ?? '' })
  const mark = within(stage).getByRole('button', { name: texts.ui.next.resume })
  fireEvent.pointerDown(mark, { pointerType: 'touch' })
  fireEvent.click(mark)
  const words = within(stage).getByRole('region', { name: texts.ui.next.resume })
  expect(screen.queryByRole('heading', { name: texts.ui.mapsScreen.title })).toBeNull()
  fireEvent.click(within(words).getByRole('button', { name: texts.ui.next.go }))

  expect(await screen.findByRole('heading', { name: texts.ui.mapsScreen.title })).toBeDefined()
})

test('a mouse, which reads the notice by resting on its mark, goes there on the click', async () => {
  const idle = sampleState()
  idle.farm.status = 'stopped'
  render(<App api={fakeApi({ me: () => Promise.resolve(idle) })} Battle={Battle} />)

  const stage = await screen.findByRole('region', { name: texts.maps[idle.farm.map] ?? '' })
  const mark = within(stage).getByRole('button', { name: texts.ui.next.resume })
  fireEvent.pointerEnter(mark, { pointerType: 'mouse' })
  expect(within(stage).getByRole('region', { name: texts.ui.next.resume })).toBeDefined()
  fireEvent.pointerDown(mark, { pointerType: 'mouse' })
  fireEvent.click(mark, { detail: 1 })

  expect(await screen.findByRole('heading', { name: texts.ui.mapsScreen.title })).toBeDefined()
})

test('in the Hub the Tamer walks the city, and talking to a point opens its screen', async () => {
  const idle = sampleState()
  idle.farm.status = 'stopped'
  render(<App api={fakeApi({ me: () => Promise.resolve(idle) })} Battle={Battle} Hub={Hub} />)

  expect((await screen.findByTestId('hub')).textContent).toContain(idle.account.activeTamer)
  fireEvent.click(screen.getByRole('button', { name: 'eggs' }))
  expect(await screen.findByRole('heading', { name: texts.ui.eggs.title })).toBeDefined()
})

test('the rail sets the skill order apart from the field order, in place', async () => {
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
  ).toEqual([
    expect.stringContaining('Agumon'),
    expect.stringContaining('Gabumon'),
    texts.ui.team.empty,
  ])
  // The keyboard's way to drag: pick Gabumon up by its number, move it ahead and let it go.
  const grip = within(order).getByRole('button', {
    name: fill(texts.ui.teamScreen.turnOf, { name: 'Gabumon', turn: 2, count: 2 }),
  })
  fireEvent.keyDown(grip, { key: ' ' })
  fireEvent.keyDown(grip, { key: 'ArrowUp' })
  expect(setTeam).not.toHaveBeenCalled()
  fireEvent.keyDown(
    within(order).getByRole('button', {
      name: fill(texts.ui.teamScreen.turnOf, { name: 'Gabumon', turn: 1, count: 2 }),
    }),
    { key: ' ' },
  )

  expect(setTeam).toHaveBeenCalledWith(['d1', 'd2'], ['d2', 'd1'])
  // The window stays: the next change is made on the same screen.
  expect(await screen.findByRole('status')).toHaveProperty(
    'textContent',
    fill(texts.ui.teamScreen.dropped, { name: 'Gabumon', turn: 1 }),
  )
  expect(screen.getByRole('heading', { name: texts.ui.teamScreen.title })).toBeDefined()
})

test('a Digimon picked up from the keyboard goes back where it was on Escape', async () => {
  const setTeam = vi.fn(() => Promise.resolve(sampleState()))
  render(
    <App api={fakeApi({ me: () => Promise.resolve(sampleState()), setTeam })} Battle={Battle} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.dock.edit }))
  const grip = screen.getByRole('button', {
    name: fill(texts.ui.teamScreen.turnOf, { name: 'Agumon', turn: 1, count: 2 }),
  })
  fireEvent.keyDown(grip, { key: 'Enter' })
  fireEvent.keyDown(grip, { key: 'ArrowDown' })
  fireEvent.keyDown(
    screen.getByRole('button', {
      name: fill(texts.ui.teamScreen.turnOf, { name: 'Agumon', turn: 2, count: 2 }),
    }),
    { key: 'Escape' },
  )

  expect(
    screen.getByRole('button', {
      name: fill(texts.ui.teamScreen.turnOf, { name: 'Agumon', turn: 1, count: 2 }),
    }),
  ).toBeDefined()
  // Escape put the Digimon back; it did not close the window.
  expect(screen.getByRole('heading', { name: texts.ui.teamScreen.title })).toBeDefined()
  expect(setTeam).not.toHaveBeenCalled()
})

// The collection opens on the grid; the full sheet is one click away.
async function openSheet() {
  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.collection }))
  fireEvent.click(screen.getByRole('button', { name: texts.ui.collection.open }))
}

test('the collection filters its grid by stage and affinity', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.collection }))
  const tiles = () =>
    within(document.querySelector('.collection-grid') as HTMLElement)
      .queryAllByRole('button')
      .map((tile) => tile.textContent)

  expect(tiles().some((text) => text?.includes('Agumon'))).toBe(true)
  const affinity = screen.getByRole('group', { name: texts.ui.sheet.affinity })
  fireEvent.click(within(affinity).getByRole('button', { name: texts.ui.collection.affinity.data }))
  expect(tiles().some((text) => text?.includes('Agumon'))).toBe(false)
  expect(tiles().some((text) => text?.includes('Gabumon'))).toBe(true)

  const stage = screen.getByRole('group', { name: texts.ui.sheet.stage })
  fireEvent.click(within(stage).getByRole('button', { name: texts.ui.collection.stage.champion }))
  expect(screen.getByText(texts.ui.collection.none)).toBeDefined()
})

test('evolving asks for the level and every chip the evolution costs', async () => {
  const withChips = (count: number) => {
    const state = sampleState()
    state.digimon = state.digimon.map((each) => (each.id === 'd1' ? { ...each, level: 20 } : each))
    state.inventory.chips = { evolution: count }
    return state
  }
  const evolveButton = async (count: number) => {
    const { unmount } = render(
      <App api={fakeApi({ me: () => Promise.resolve(withChips(count)) })} Battle={Battle} />,
    )
    await openSheet()
    const button = screen.getByRole('button', {
      name: new RegExp(fill(texts.ui.collection.evolve, { species: 'Greymon' })),
    })
    const result = {
      disabled: (button as HTMLButtonElement).disabled,
      text: button.textContent,
    }
    unmount()
    return result
  }

  const short = await evolveButton(19)
  expect(short.disabled).toBe(true)
  expect(short.text).toContain(fill(texts.ui.team.level, { level: '20' }))
  expect(short.text).toContain(
    fill(texts.ui.collection.evolveChips, { have: '19', count: '20', chip: 'Chip evolutivo' }),
  )
  expect((await evolveButton(20)).disabled).toBe(false)
})

test('a Digimon at level 100 shows its XP bar full and keeps its reserve off the sheet (XP3)', async () => {
  const state = sampleState()
  state.digimon = state.digimon.map((digimon) =>
    digimon.id === 'd1' ? { ...digimon, level: 100, xp: 0, reserve: 1234.5 } : digimon,
  )
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)
  await openSheet()

  const sheet = document.querySelector('.sheet') as HTMLElement
  expect(within(sheet).getByText(texts.ui.sheet.maxLevel)).toBeDefined()
  expect(sheet.textContent).not.toContain('1.235')
  const bar = within(sheet).getByLabelText(fill(texts.ui.team.xp, { species: 'Agumon' }))
  expect(bar.getAttribute('value')).toBe(bar.getAttribute('max'))
})

test('below level 100 the sheet does not say the level is the last', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  await openSheet()

  const sheet = document.querySelector('.sheet') as HTMLElement
  expect(within(sheet).queryByText(texts.ui.sheet.maxLevel)).toBeNull()
})

test("the Digimon sheet reads its basic and its skill, by name, with the skill's effects", async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  await openSheet()
  const skill = screen.getByRole('region', { name: texts.ui.sheet.skill })
  expect(within(skill).getByRole('heading').textContent).toContain('Pepper Breath')
  expect(within(skill).getByRole('listitem').textContent).toMatch(/^Dano de \d+% do SKI/)
  expect(screen.getByRole('region', { name: texts.ui.sheet.basic }).textContent).toContain(
    'A cada 2 s',
  )
})

test('the sheet tells what the form is: affinity, element and subspecies (GDD 4.2)', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  await openSheet()
  const kind = document.querySelector('.sheet-class') as HTMLElement
  expect(within(kind).getByText(texts.ui.sheet.affinity).nextSibling?.textContent).toBe('Vaccine')
  expect(within(kind).getByText(texts.ui.sheet.element).nextSibling?.textContent).toBe('Fogo')
  expect(within(kind).getByText(texts.ui.sheet.subspecies).nextSibling?.textContent).toBe('Dragão')
})

test('the sheet leads each move with its number and leaves the boss marks out', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  await openSheet()
  const sheet = document.querySelector('.sheet') as HTMLElement
  expect(within(sheet).getByText('100% ATK')).toBeDefined()
  expect(within(sheet).getByText('250% SKI')).toBeDefined()
  const trait = within(sheet).getByRole('region', { name: texts.ui.sheet.trait })
  expect(within(trait).getByRole('heading').textContent).toContain('Fighting Spirit')
  expect(within(trait).getByText('+10%')).toBeDefined()
  expect(within(sheet).queryByText('Só contra chefe')).toBeNull()
  expect(within(sheet).queryByText('Barra cheia')).toBeNull()
})

test('the sheet lays the whole line out, with the Tamer whose partner it is', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  await openSheet()
  const lineage = screen.getByRole('region', { name: texts.ui.sheet.lineage })
  expect(within(lineage).getByText('Agumon')).toBeDefined()
  expect(
    within(lineage).getByRole('button', {
      name: new RegExp(fill(texts.ui.collection.evolve, { species: 'Greymon' })),
    }),
  ).toBeDefined()
  expect(within(lineage).getByText('MetalGreymon')).toBeDefined()
  expect(lineage.textContent).not.toContain('Tamer associado')
})

test('the sheet of a 0.51 form reads its new rules and its place in the team', async () => {
  const state = sampleState()
  state.digimon = state.digimon.map((digimon) =>
    digimon.id === 'd1' ? { ...digimon, species: 'dracomon' } : digimon,
  )
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)
  await openSheet()

  const skill = screen.getByRole('region', { name: texts.ui.sheet.skill })
  expect(within(skill).getByRole('listitem').textContent).toContain(
    fill(texts.ui.sheet.clauses.withAlly, { species: 'Dracomon', percent: '30' }),
  )
  expect(skill.textContent).toContain(fill(texts.ui.sheet.teamLimit, { limit: '2' }))
})

test('the maps screen lists the mountain and the glacier with their bosses', async () => {
  const state = sampleState()
  state.maps = ['forest', 'mountain', 'glacier']
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)
  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.maps }))

  const names = screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent)
  expect(names).toEqual([texts.hub, 'Floresta', 'Montanha', 'Geleira'])
  const boss = (map: string) =>
    document.querySelector(`[data-map="${map}"] .map-boss`)?.textContent ?? ''
  expect(boss('mountain')).toBe(fill(texts.ui.mapsScreen.boss, { species: '2× Dracomon' }))
  expect(boss('glacier')).toBe(fill(texts.ui.mapsScreen.boss, { species: 'Icemon + Garurumon' }))
  // PVE20: the glacier's enemies come at levels 20 to 25.
  expect(document.querySelector('[data-map="glacier"]')?.textContent).toContain('Nv. 20–25')
})

test('an open map card takes the team there, and a locked one says when it opens', async () => {
  const state = sampleState()
  state.maps = ['forest', 'mountain']
  const farm = vi.fn(() => Promise.resolve(sampleState()))
  render(<App api={fakeApi({ me: () => Promise.resolve(state), farm })} Battle={Battle} />)
  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.maps }))

  const travel = (map: string) => fill(texts.ui.mapsScreen.travelTo, { map })
  // The team already farms the forest, so its card has nothing to do.
  expect(screen.queryByRole('button', { name: travel('Floresta') })).toBeNull()
  expect(screen.queryByRole('button', { name: travel('Geleira') })).toBeNull()
  expect(document.querySelector('[data-map="glacier"]')?.textContent).toContain(
    fill(texts.ui.mapsScreen.locked, { level: 20 }),
  )
  fireEvent.click(screen.getByRole('button', { name: travel('Montanha') }))

  await waitFor(() => expect(farm).toHaveBeenCalledWith('mountain'))
  // The trip ends on the field: the window closes so the farm shows.
  await waitFor(() =>
    expect(screen.queryByRole('heading', { name: texts.ui.mapsScreen.title })).toBeNull(),
  )
})

test('an open window stays open while the player clicks elsewhere, and Escape closes it', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)
  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.items }))
  const title = () => screen.queryByRole('heading', { name: texts.ui.resources.items })
  expect(title()).not.toBeNull()

  fireEvent.pointerDown(screen.getByTestId('battle'))
  fireEvent.pointerDown(document.body)
  expect(title()).not.toBeNull()

  fireEvent.keyDown(document, { key: 'Escape' })
  expect(title()).toBeNull()
})

test('chips, energy, tickets and protections show on the items screen once the account has any', async () => {
  const state = sampleState()
  state.inventory.chips = { evolution: 2 }
  state.inventory.energy = 30
  state.inventory.tickets = 3
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.items }))
  const items = screen.getByRole('region', { name: texts.ui.resources.bag })
  expect(within(items).getByText(texts.chips.evolution ?? '')).toBeDefined()
  expect(within(items).getByText(texts.ui.resources.energy)).toBeDefined()
  expect(within(items).getByText(texts.ui.resources.tickets)).toBeDefined()
  expect(within(items).queryByText(texts.ui.resources.protections)).toBeNull()
})

test('picked eggs recycle into energy by grade, and a favorite cannot be picked', async () => {
  const state = sampleState()
  state.eggs = [
    { id: 'e1', line: 'agumon', grade: 'B', upgrade: 2, favorite: false },
    { id: 'e2', line: 'agumon', grade: 'D', upgrade: 0, favorite: true },
  ]
  const recycleEggs = vi.fn(() => Promise.resolve(sampleState()))
  render(<App api={fakeApi({ me: () => Promise.resolve(state), recycleEggs })} Battle={Battle} />)

  const [eggsButton] = await screen.findAllByRole('button', { name: texts.ui.nav.eggs })
  fireEvent.click(eggsButton as HTMLElement)
  const favorite = screen.getByRole('checkbox', {
    name: fill(texts.ui.eggs.select, { grade: 'D', species: 'Agumon' }),
  })
  expect((favorite as HTMLInputElement).disabled).toBe(true)
  fireEvent.click(
    screen.getByRole('checkbox', {
      name: fill(texts.ui.eggs.select, { grade: 'B', species: 'Agumon' }),
    }),
  )
  fireEvent.click(
    screen.getByRole('button', { name: fill(texts.ui.eggs.recycle, { count: 1, energy: '30' }) }),
  )

  expect(recycleEggs).toHaveBeenCalledWith(['e1'])
})

test('a milestone the account reached is claimed from the Tamers screen', async () => {
  const state = sampleState()
  state.account.level = 10
  const claimMilestone = vi.fn(() => Promise.resolve(sampleState()))
  render(
    <App api={fakeApi({ me: () => Promise.resolve(state), claimMilestone })} Battle={Battle} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.tamers }))
  const track = screen.getByRole('region', { name: new RegExp(texts.ui.tamersScreen.accountTrack) })
  const [first] = within(track).getAllByRole('button', { name: texts.ui.tamersScreen.claim })
  fireEvent.click(first as HTMLElement)

  expect(claimMilestone).toHaveBeenCalledWith('account', 10)
})

test('the eggs the bosses left wait in the eggs screen, which rescues them', async () => {
  // HUNT2 and INV17: two eggs wait in the rescue queue, and the eggs door says so.
  const state = sampleState()
  state.bossEggs = [
    { id: 'q1', line: 'goblimon', grade: 'D' },
    { id: 'q2', line: 'impmon', grade: 'S' },
  ]
  const claimBossEggs = vi.fn(() => Promise.reject(new ApiError(409, 'egg-limit')))
  render(<App api={fakeApi({ me: () => Promise.resolve(state), claimBossEggs })} Battle={Battle} />)

  const menu = await screen.findByRole('navigation', { name: texts.ui.nav.menu })
  const door = within(menu).getByRole('button', { name: texts.ui.nav.eggs })
  expect(door.querySelector('.menu-badge')).not.toBeNull()
  fireEvent.click(door)
  const queue = screen.getByRole('region', { name: texts.ui.boss.queue })
  expect(within(queue).getAllByRole('listitem')).toHaveLength(2)
  fireEvent.click(within(queue).getByRole('button', { name: texts.ui.boss.rescue }))

  expect(claimBossEggs).toHaveBeenCalled()
  expect(await screen.findByText(texts.errors['egg-limit'] as string)).toBeTruthy()
})

test('a Jogress with a favorite parent unlocks its confirmation after 5 s (J2, INV8)', async () => {
  const state = sampleState()
  const champion = (id: string, species: string, favorite: boolean) => ({
    id,
    species,
    level: 75,
    xp: 0,
    reserve: 0,
    size: 100,
    hp: 300,
    maxHp: 300,
    origin: { grade: 'B' as const, upgrade: 0 },
    favorite,
  })
  state.digimon.push(champion('e1', 'exveemon', true), champion('s1', 'stingmon', false))
  state.inventory.chips = { evolution: 200 }
  // jsdom has no layout to scroll the confirmation into.
  Element.prototype.scrollIntoView = vi.fn()
  render(<App api={fakeApi({ me: () => Promise.resolve(state) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.collection }))
  const level = fill(texts.ui.team.level, { level: 75 })
  fireEvent.click(screen.getByRole('button', { name: `ExVeemon ${level}` }))
  fireEvent.click(screen.getByRole('button', { name: `Stingmon ${level}` }))
  vi.useFakeTimers()
  try {
    fireEvent.click(
      screen.getByRole('button', {
        name: fill(texts.ui.collection.fuseInto, { species: 'Paildramon' }),
      }),
    )
    const dialog = screen.getByRole('alertdialog')
    expect(within(dialog).getByText(texts.ui.collection.fuseFavorite)).toBeTruthy()
    const waiting = within(dialog).getByRole('button', {
      name: fill(texts.ui.confirm.wait, { label: texts.ui.collection.fuseConfirm, seconds: 5 }),
    })
    expect((waiting as HTMLButtonElement).disabled).toBe(true)

    for (let second = 0; second < 5; second++) act(() => vi.advanceTimersByTime(1000))
    const ready = within(dialog).getByRole('button', { name: texts.ui.collection.fuseConfirm })
    expect((ready as HTMLButtonElement).disabled).toBe(false)
  } finally {
    vi.useRealTimers()
  }
})

// A Digimon's tile on the rail, the one that opens its sheet, not its grip.
function railCard(name: string) {
  const order = screen.getByRole('list', { name: texts.ui.teamScreen.skillOrder })
  const item = within(order)
    .getAllByRole('listitem')
    .find((each) => each.textContent?.includes(name))
  if (!item) throw new Error(`${name} is not on the rail`)
  return within(item).getAllByRole('button')[0] as HTMLElement
}

test('the box beside the rail holds a form to its limit and swaps in place', async () => {
  // INV7: a second Agumon may only take the first one's place.
  const state = sampleState()
  state.digimon.push({
    id: 'd3',
    species: 'agumon',
    level: 2,
    xp: 0,
    reserve: 0,
    size: 100,
    hp: 100,
    maxHp: 100,
    origin: { grade: 'D', upgrade: 0 },
    favorite: false,
  })
  const setTeam = vi.fn(() => Promise.resolve(state))
  render(<App api={fakeApi({ me: () => Promise.resolve(state), setTeam })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.dock.swap }))
  const box = screen.getByRole('region', {
    name: fill(texts.ui.teamScreen.swapOf, { name: 'Agumon' }),
  })
  const pool = within(box).getByRole('list', { name: texts.ui.teamScreen.pool })
  const second = within(pool).getByRole('button', { name: /Agumon/ }) as HTMLButtonElement
  expect(second.disabled).toBe(false)
  // Another Digimon on the rail is another one to swap: next to Agumon, a second one cannot play.
  fireEvent.click(railCard('Gabumon'))
  expect(
    screen.getByRole('region', { name: fill(texts.ui.teamScreen.swapOf, { name: 'Gabumon' }) }),
  ).toBeDefined()
  expect(second.disabled).toBe(true)
  fireEvent.click(railCard('Agumon'))
  fireEvent.click(second)

  await waitFor(() => expect(setTeam).toHaveBeenCalledWith(['d3', 'd2'], ['d3', 'd2']))
  // Saved, the box closes and the window stays on the team.
  await waitFor(() => expect(screen.queryByRole('region', { name: /^Trocar/ })).toBeNull())
  expect(screen.getByRole('heading', { name: texts.ui.teamScreen.title })).toBeDefined()
})

test('the tab on a Digimon opens the box for it and closes it again', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.dock.edit }))
  const tab = screen.getByRole('button', {
    name: fill(texts.ui.teamScreen.swapOf, { name: 'Gabumon' }),
  })
  fireEvent.click(tab)
  const box = screen.getByRole('region', {
    name: fill(texts.ui.teamScreen.swapOf, { name: 'Gabumon' }),
  })
  // Taking it out is at the top of the box.
  expect(
    within(box).getByRole('button', {
      name: fill(texts.ui.teamScreen.remove, { name: 'Gabumon' }),
    }),
  ).toBeDefined()
  fireEvent.click(tab)

  expect(screen.queryByRole('region', { name: /^Trocar/ })).toBeNull()
})

test('the box takes a Digimon out of the team, never the last one', async () => {
  const setTeam = vi.fn(() => Promise.resolve(sampleState()))
  render(
    <App api={fakeApi({ me: () => Promise.resolve(sampleState()), setTeam })} Battle={Battle} />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.dock.swap }))
  fireEvent.click(
    screen.getByRole('button', { name: fill(texts.ui.teamScreen.remove, { name: 'Agumon' }) }),
  )

  await waitFor(() => expect(setTeam).toHaveBeenCalledWith(['d2'], ['d2']))
})

test('the box closes on Escape and leaves the window open', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.dock.vacant }))
  expect(screen.getByRole('region', { name: texts.ui.teamScreen.addTitle })).toBeDefined()
  fireEvent.keyDown(document.body, { key: 'Escape' })

  expect(screen.queryByRole('region', { name: texts.ui.teamScreen.addTitle })).toBeNull()
  expect(screen.getByRole('heading', { name: texts.ui.teamScreen.title })).toBeDefined()
})

test('an evolution that pushes a Digimon out of the team says so until closed', async () => {
  const state = sampleState()
  state.digimon = state.digimon.map((each) => (each.id === 'd1' ? { ...each, level: 20 } : each))
  state.inventory.chips = { evolution: 20 }
  const evolve = vi.fn(() => Promise.resolve({ state: sampleState(), result: { removed: ['d2'] } }))
  render(<App api={fakeApi({ me: () => Promise.resolve(state), evolve })} Battle={Battle} />)

  await openSheet()
  fireEvent.click(
    screen.getByRole('button', {
      name: new RegExp(fill(texts.ui.collection.evolve, { species: 'Greymon' })),
    }),
  )

  // The sequence plays first, and the notice waits behind it.
  fireEvent.click(await screen.findByRole('button', { name: texts.ui.sheet.evolveSkip }))
  expect(screen.queryByRole('alertdialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: texts.ui.sheet.evolveContinue }))

  const notice = await screen.findByRole('alertdialog', { name: texts.ui.teamScreen.removedTitle })
  expect(notice.textContent).toContain('Gabumon')
  fireEvent.click(within(notice).getByRole('button', { name: texts.ui.teamScreen.removedClose }))
  expect(screen.queryByRole('alertdialog')).toBeNull()
})

test('an evolution plays its sequence, which a tap skips to the new form and its gains', async () => {
  const state = sampleState()
  state.digimon = state.digimon.map((each) => (each.id === 'd1' ? { ...each, level: 20 } : each))
  state.inventory.chips = { evolution: 20 }
  const evolved = sampleState()
  evolved.digimon = evolved.digimon.map((each) =>
    each.id === 'd1' ? { ...each, species: 'greymon', level: 20, maxHp: each.maxHp + 40 } : each,
  )
  const evolve = vi.fn(() => Promise.resolve({ state: evolved, result: { removed: [] } }))
  render(<App api={fakeApi({ me: () => Promise.resolve(state), evolve })} Battle={Battle} />)

  await openSheet()
  fireEvent.click(
    screen.getByRole('button', {
      name: new RegExp(fill(texts.ui.collection.evolve, { species: 'Greymon' })),
    }),
  )

  const sequence = await screen.findByRole('dialog', { name: texts.ui.sheet.evolving })
  expect(sequence.textContent).toContain(fill(texts.ui.sheet.evolveCall, { from: 'Agumon' }))
  expect(within(sequence).queryByRole('button', { name: texts.ui.sheet.evolveContinue })).toBeNull()

  fireEvent.click(within(sequence).getByRole('button', { name: texts.ui.sheet.evolveSkip }))
  expect(within(sequence).getByRole('heading', { name: 'Greymon' })).toBeDefined()
  expect(within(sequence).getByText(texts.ui.collection.statNames.hp)).toBeDefined()
  expect(sequence.textContent).toContain('+40')

  fireEvent.click(within(sequence).getByRole('button', { name: texts.ui.sheet.evolveContinue }))
  expect(screen.queryByRole('dialog', { name: texts.ui.sheet.evolving })).toBeNull()
  expect(screen.getByRole('heading', { name: 'Greymon' })).toBeDefined()
})

test('the sheet offers no way to release a Digimon (INV16)', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(sampleState()) })} Battle={Battle} />)

  await openSheet()

  expect(screen.queryByRole('button', { name: /liberar/i })).toBeNull()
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

test('in development the admin panel calls the boss onto the field and sets items of the account', async () => {
  const state = sampleState()
  const admin = vi.fn(() => Promise.resolve(state))
  render(<App api={fakeApi({ me: () => Promise.resolve(state), admin })} Battle={Battle} />)
  const openAdmin = async () => {
    fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.options }))
    fireEvent.click(screen.getByRole('button', { name: texts.ui.admin.open }))
    return screen.getByRole('region', { name: texts.ui.admin.title })
  }

  const map = texts.maps[state.farm.map] ?? ''
  fireEvent.click(
    within(await openAdmin()).getByRole('button', { name: fill(texts.ui.admin.bossNow, { map }) }),
  )
  await waitFor(() => expect(admin).toHaveBeenCalledWith({ kind: 'bossNow' }))
  // The window steps aside so the boss is seen from its first blow, and says so over the field.
  await waitFor(() =>
    expect(screen.queryByRole('region', { name: texts.ui.admin.title })).toBeNull(),
  )
  expect(await screen.findByText(fill(texts.ui.admin.bossCalled, { map }))).toBeDefined()

  const panel = await openAdmin()
  fireEvent.click(within(panel).getByRole('tab', { name: texts.ui.admin.tabs.items }))
  const name = texts.ui.resources.protections
  fireEvent.change(
    within(panel).getByRole('spinbutton', { name: fill(texts.ui.admin.quantityOf, { name }) }),
    { target: { value: '42' } },
  )
  fireEvent.click(within(panel).getByRole('button', { name: texts.ui.admin.save }))
  await waitFor(() =>
    expect(admin).toHaveBeenCalledWith({ kind: 'item', item: 'protection', quantity: 42 }),
  )
  expect(screen.getByRole('region', { name: texts.ui.admin.title })).toBeDefined()
})

const huntWords = texts.ui.huntsScreen

// An account at level 20 with three tickets: the Rookie Hunts are open, the Champion ones are not.
function huntReady(): GameState {
  const state = sampleState()
  state.account.level = 20
  state.hunts = ['hr1', 'hr2', 'hr3']
  state.inventory.tickets = 3
  return state
}

// The same account in the middle of a Hunt of three victories, one already counted.
function hunting(): GameState {
  const state = huntReady()
  state.farm.status = 'stopped'
  state.farm.leftAt = null
  state.digimon = state.digimon.map((each) => ({ ...each, hp: each.maxHp }))
  state.hunt = {
    id: 'hunt-1',
    hunt: 'hr1',
    status: 'hunting',
    target: 3,
    victories: 1,
    startedAt: NOW - 60_000,
    nextBattleAt: NOW - 1000,
    battleIndex: 1,
    rewards: { chips: 2, protections: 1 },
    report: null,
  }
  return state
}

function huntEnded(result: HuntResult, target: number | null): GameState {
  const state = hunting()
  state.farm.leftAt = NOW
  state.hunt = {
    ...(state.hunt as HuntView),
    status: 'ended',
    target,
    victories: 2,
    report: { result, endedAt: NOW, durationMs: 95_000, ticketsLeft: 2 },
  }
  state.inventory.tickets = 2
  return state
}

test('the Hunts screen groups the six pairs by stage, locks them by account level and shows the odds (HUNT9, HUNT11)', async () => {
  render(<App api={fakeApi({ me: () => Promise.resolve(huntReady()) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.hunts }))
  const rookie = screen.getByRole('region', { name: huntWords.stage.rookie })
  const champion = screen.getByRole('region', { name: huntWords.stage.champion })
  for (const id of ['hr1', 'hr2', 'hr3']) {
    expect(
      within(rookie).getByRole('button', {
        name: fill(huntWords.prepareTo, { hunt: texts.hunts[id] ?? '' }),
      }),
    ).toBeDefined()
  }
  expect(within(champion).queryAllByRole('button')).toEqual([])
  expect(within(champion).getAllByText(fill(huntWords.locked, { level: 60 }))).toHaveLength(3)
  expect(within(rookie).getByText(fill(huntWords.skills, { order: 'Terriermon → Tentomon' })))
  expect(rookie.textContent).toContain(
    `${fill(huntWords.level, { level: 20 })} · ${fill(huntWords.size, { size: '120%' })}`,
  )
  expect(champion.textContent).toContain(fill(huntWords.level, { level: 75 }))

  const odds = screen.getByRole('region', { name: huntWords.rewards })
  expect(odds.textContent).toContain('3')
  for (const [count, percent] of [
    [1, 40],
    [2, 30],
    [3, 15],
    [4, 10],
    [5, 5],
  ] as const) {
    expect(within(odds).getByText(fill(huntWords.chipOdd, { count, percent }))).toBeDefined()
  }
  expect(within(odds).getByText(fill(huntWords.protectionOdd, { percent: 33 }))).toBeDefined()
})

test('the Hunt entry warns of a fallen member and the potions it spends, then posts the target (HUNT10, HUNT12)', async () => {
  const hunt = vi.fn((_: string, __: number | 'all') => Promise.resolve(hunting()))
  render(<App api={fakeApi({ me: () => Promise.resolve(huntReady()), hunt })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.hunts }))
  fireEvent.click(
    screen.getByRole('button', {
      name: fill(huntWords.prepareTo, { hunt: texts.hunts.hr1 ?? '' }),
    }),
  )
  const entry = screen.getByRole('dialog', {
    name: fill(huntWords.confirmTitle, { hunt: texts.hunts.hr1 ?? '' }),
  })
  expect(within(entry).getByText(huntWords.hpWarning)).toBeDefined()
  // Two small potions: Agumon drinks toward full, Gabumon comes back with 1 HP and drinks the rest.
  expect(within(entry).getByText(fill(huntWords.potionsSpent, { count: '2' }))).toBeDefined()
  expect(within(entry).getByText(huntWords.potionsShort)).toBeDefined()
  expect(entry.textContent).toContain(huntWords.costNote)
  expect(within(entry).getByText(huntWords.leaveFarm)).toBeDefined()
  expect(within(entry).getByText(huntWords.fallen)).toBeDefined()

  fireEvent.click(within(entry).getByRole('button', { name: huntWords.more }))
  fireEvent.click(within(entry).getByRole('button', { name: huntWords.more }))
  expect(within(entry).getByRole('button', { name: huntWords.more })).toHaveProperty(
    'disabled',
    true,
  )
  fireEvent.click(within(entry).getByRole('button', { name: huntWords.enter }))

  await waitFor(() => expect(hunt).toHaveBeenCalledWith('hr1', 3))
  expect(await screen.findByTestId('battle')).toHaveProperty('textContent', 'hunt-hunt-1-1')
})

test('the Hunt entry stays closed without a ticket', async () => {
  const broke = huntReady()
  broke.inventory.tickets = 0
  render(<App api={fakeApi({ me: () => Promise.resolve(broke) })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.hunts }))
  fireEvent.click(
    screen.getByRole('button', {
      name: fill(huntWords.prepareTo, { hunt: texts.hunts.hr2 ?? '' }),
    }),
  )
  expect(screen.getByText(huntWords.noTickets)).toBeDefined()
  expect(screen.getByRole('button', { name: huntWords.enter })).toHaveProperty('disabled', true)
})

test('the Hunt entry can run until the tickets run out', async () => {
  const hunt = vi.fn((_: string, __: number | 'all') => Promise.resolve(hunting()))
  render(<App api={fakeApi({ me: () => Promise.resolve(huntReady()), hunt })} Battle={Battle} />)

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.hunts }))
  fireEvent.click(
    screen.getByRole('button', {
      name: fill(huntWords.prepareTo, { hunt: texts.hunts.hr2 ?? '' }),
    }),
  )
  fireEvent.click(screen.getByRole('radio', { name: fill(huntWords.targetAll, { count: '3' }) }))
  fireEvent.click(screen.getByRole('button', { name: huntWords.enter }))
  await waitFor(() => expect(hunt).toHaveBeenCalledWith('hr2', 'all'))
})

test('a Hunt under way stages its battle, locks the team and gives up after asking, then reports (HUNT10, HUNT12)', async () => {
  const giveUpHunt = vi.fn(() => Promise.resolve(huntEnded('gaveUp', 3)))
  render(
    <App api={fakeApi({ me: () => Promise.resolve(hunting()), giveUpHunt })} Battle={Battle} />,
  )

  const stage = await screen.findByRole('region', { name: texts.hunts.hr1 ?? '' })
  expect(screen.getByTestId('battle').textContent).toBe('hunt-hunt-1-1')
  expect(within(stage).getByText(fill(huntWords.progress, { count: '1', target: '3' })))
  expect(within(stage).getByText(fill(huntWords.rewardChips, { count: '2' }))).toBeDefined()
  expect(within(stage).getByText(fill(huntWords.ticketsLeft, { count: '3' }))).toBeDefined()
  expect(within(stage).queryByRole('button', { name: texts.ui.battle.resume })).toBeNull()
  expect(screen.getByRole('button', { name: texts.ui.dock.edit })).toHaveProperty('disabled', true)
  expect(screen.getByRole('button', { name: texts.ui.dock.swap })).toHaveProperty('disabled', true)

  fireEvent.click(screen.getByRole('button', { name: texts.ui.nav.maps }))
  expect(screen.getByRole('button', { name: texts.ui.mapsScreen.goHub })).toHaveProperty(
    'disabled',
    true,
  )
  expect(screen.queryByRole('button', { name: /^Levar a equipe/ })).toBeNull()

  fireEvent.click(within(stage).getByRole('button', { name: huntWords.giveUp }))
  const ask = within(stage).getByRole('alertdialog', { name: huntWords.giveUpTitle })
  expect(giveUpHunt).not.toHaveBeenCalled()
  fireEvent.click(within(ask).getByRole('button', { name: huntWords.giveUp }))

  const report = await screen.findByRole('region', { name: huntWords.report })
  expect(giveUpHunt).toHaveBeenCalledOnce()
  expect(within(report).getByText(huntWords.results.gaveUp)).toBeDefined()
  expect(within(report).getByText('1 min 35 s')).toBeDefined()
  expect(within(report).getByRole('button', { name: huntWords.repeat })).toBeDefined()
})

test('during a Hunt the client asks the server every 10 s, even with the tab hidden (DEV-46)', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  try {
    const me = vi.fn(() => Promise.resolve(hunting()))
    render(<App api={fakeApi({ me })} Battle={Battle} />)
    await screen.findByRole('region', { name: texts.hunts.hr1 ?? '' })
    const before = me.mock.calls.length
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    await act(() => vi.advanceTimersByTimeAsync(10_000))
    expect(me.mock.calls.length).toBe(before + 1)
  } finally {
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
    vi.useRealTimers()
  }
})

test('the report of the last Hunt repeats it with the same target, and Voltar goes back to the list', async () => {
  const hunt = vi.fn((_: string, __: number | 'all') => Promise.resolve(hunting()))
  render(
    <App
      api={fakeApi({ me: () => Promise.resolve(huntEnded('target', 3)), hunt })}
      Battle={Battle}
    />,
  )

  fireEvent.click(await screen.findByRole('button', { name: texts.ui.nav.hunts }))
  fireEvent.click(screen.getByRole('button', { name: huntWords.seeReport }))
  const report = screen.getByRole('region', { name: huntWords.report })
  expect(within(report).getByText(huntWords.results.target)).toBeDefined()
  expect(within(report).getByText(huntWords.ticketsRemaining)).toBeDefined()
  fireEvent.click(within(report).getByRole('button', { name: huntWords.close }))
  expect(screen.getByRole('region', { name: huntWords.stage.rookie })).toBeDefined()

  fireEvent.click(screen.getByRole('button', { name: huntWords.seeReport }))
  fireEvent.click(screen.getByRole('button', { name: huntWords.repeat }))
  await waitFor(() => expect(hunt).toHaveBeenCalledWith('hr1', 3))
})
