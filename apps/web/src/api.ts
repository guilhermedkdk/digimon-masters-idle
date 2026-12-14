import type { PotionKind } from '@dmi/game'
import type {
  AdminCommand,
  EvolveResponse,
  GameState,
  HatchResponse,
  PendingSignup,
  SignInOptions,
  UpgradeResponse,
} from '@dmi/protocol'

/** A refusal from the server, with its error code, or `network` when it could not be reached. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code)
  }
}

/** Everything the site asks the server; `httpApi` in the browser, a fake in tests. */
export interface Api {
  me(): Promise<GameState>
  /** The ways in the server has open. */
  signInOptions(): Promise<SignInOptions>
  /** The signed-in identity still choosing its nickname. */
  pendingSignup(): Promise<PendingSignup>
  guestLogin(): Promise<void>
  createAccount(input: {
    nickname: string
    starterGroup: string
    tamer: string
  }): Promise<GameState>
  devLogin(user: string): Promise<void>
  logout(): Promise<void>
  /** Deletes the signed-in account; its nickname, typed again, confirms it. */
  deleteAccount(nickname: string): Promise<void>
  setTeam(digimon: string[], skillOrder: string[]): Promise<GameState>
  setTamer(tamer: string): Promise<GameState>
  farm(map: string): Promise<GameState>
  hub(): Promise<GameState>
  /** Enters a Hunt with the farm team: a number of victories, or every ticket (HUNT10). */
  hunt(hunt: string, target: number | 'all'): Promise<GameState>
  giveUpHunt(): Promise<GameState>
  setPotions(settings: {
    potion?: PotionKind
    threshold?: number
    auto?: boolean
  }): Promise<GameState>
  buyPotions(potion: PotionKind, quantity: number): Promise<GameState>
  convertToEgg(line: string): Promise<GameState>
  convertToEnergy(line: string, quantity: number): Promise<GameState>
  upgradeEgg(id: string, protect: boolean): Promise<UpgradeResponse>
  recycleEggs(ids: string[]): Promise<GameState>
  setEggFavorite(id: string, favorite: boolean): Promise<GameState>
  setDigimonFavorite(id: string, favorite: boolean): Promise<GameState>
  incubate(egg: string): Promise<GameState>
  evolve(id: string, to: string): Promise<EvolveResponse>
  fuse(first: string, second: string): Promise<HatchResponse>
  claimMilestone(track: string, level: number): Promise<GameState>
  claimBossEggs(): Promise<GameState>
  savePreset(name: string): Promise<GameState>
  applyPreset(id: string): Promise<GameState>
  deletePreset(id: string): Promise<GameState>
  updatePreset(id: string): Promise<GameState>
  /** The admin panel, in development only: a change to the signed-in account. */
  admin(command: AdminCommand): Promise<GameState>
  /** The admin panel: a throwaway account, signed in in place of the current one. */
  createTestAccount(input: { starterGroup: string; tamer: string }): Promise<GameState>
}

async function call<T>(method: string, url: string, body?: object): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, {
      method,
      credentials: 'same-origin',
      ...(body
        ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
        : {}),
    })
  } catch {
    throw new ApiError(0, 'network')
  }
  if (response.status === 204) return undefined as T
  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const code =
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof payload.error === 'string'
        ? payload.error
        : 'unknown'
    throw new ApiError(response.status, code)
  }
  return payload as T
}

/** The real server, on the same origin under /api. */
export const httpApi: Api = {
  me: () => call('GET', '/api/me'),
  signInOptions: () => call('GET', '/api/auth/options'),
  pendingSignup: () => call('GET', '/api/auth/signup'),
  guestLogin: () => call('POST', '/api/auth/guest'),
  createAccount: (input) => call('POST', '/api/account', input),
  devLogin: (user) => call('POST', '/api/auth/dev', { user }),
  logout: () => call('POST', '/api/auth/logout'),
  deleteAccount: (nickname) => call('DELETE', '/api/account', { nickname }),
  setTeam: (digimon, skillOrder) => call('PUT', '/api/team', { digimon, skillOrder }),
  setTamer: (tamer) => call('PUT', '/api/tamer', { tamer }),
  farm: (map) => call('PUT', '/api/farm', { map }),
  hub: () => call('POST', '/api/hub'),
  hunt: (hunt, target) => call('POST', '/api/hunt', { hunt, target }),
  giveUpHunt: () => call('POST', '/api/hunt/give-up'),
  setPotions: (settings) => call('PUT', '/api/potions', settings),
  buyPotions: (potion, quantity) => call('POST', '/api/shop/potions', { potion, quantity }),
  convertToEgg: (line) => call('POST', '/api/conversion', { line, reward: 'egg' }),
  convertToEnergy: (line, quantity) =>
    call('POST', '/api/conversion', { line, reward: 'energy', quantity }),
  upgradeEgg: (id, protect) => call('POST', `/api/eggs/${id}/upgrade`, { protect }),
  recycleEggs: (ids) => call('POST', '/api/eggs/recycle', { eggs: ids }),
  setEggFavorite: (id, favorite) => call('PUT', `/api/eggs/${id}/favorite`, { favorite }),
  setDigimonFavorite: (id, favorite) => call('PUT', `/api/digimon/${id}/favorite`, { favorite }),
  incubate: (egg) => call('POST', '/api/incubator', { egg }),
  evolve: (id, to) => call('POST', `/api/digimon/${id}/evolve`, { to }),
  fuse: (first, second) => call('POST', '/api/fusion', { first, second }),
  claimMilestone: (track, level) => call('POST', '/api/milestones', { track, level }),
  claimBossEggs: () => call('POST', '/api/boss-eggs/claim'),
  savePreset: (name) => call('POST', '/api/presets', { name }),
  applyPreset: (id) => call('POST', `/api/presets/${id}/apply`),
  deletePreset: (id) => call('DELETE', `/api/presets/${id}`),
  updatePreset: (id) => call('PUT', `/api/presets/${id}`),
  admin: (command) => call('POST', '/api/admin/commands', command),
  createTestAccount: (input) => call('POST', '/api/admin/accounts', input),
}
