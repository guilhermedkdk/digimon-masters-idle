import type { BossResponse, GameState, HatchResponse, UpgradeResponse } from '@dmi/protocol'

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
  createAccount(input: {
    nickname: string
    starterGroup: string
    tamer: string
  }): Promise<GameState>
  devLogin(user: string): Promise<void>
  logout(): Promise<void>
  setTeam(digimon: string[], skillOrder: string[]): Promise<GameState>
  setTamer(tamer: string): Promise<GameState>
  farm(map: string): Promise<GameState>
  hub(): Promise<GameState>
  setPotionThreshold(threshold: number): Promise<GameState>
  buyPotions(quantity: number): Promise<GameState>
  exchange(line: string, reward: 'egg' | 'upgradeItem'): Promise<GameState>
  upgradeEgg(id: string, protect: boolean): Promise<UpgradeResponse>
  sellEgg(id: string): Promise<GameState>
  incubate(egg: string): Promise<GameState>
  cancelIncubation(): Promise<GameState>
  collectHatch(): Promise<HatchResponse>
  evolve(id: string, to: string): Promise<GameState>
  fuse(first: string, second: string): Promise<HatchResponse>
  dismiss(id: string): Promise<GameState>
  fightBoss(map: string): Promise<BossResponse>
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
  createAccount: (input) => call('POST', '/api/account', input),
  devLogin: (user) => call('POST', '/api/auth/dev', { user }),
  logout: () => call('POST', '/api/auth/logout'),
  setTeam: (digimon, skillOrder) => call('PUT', '/api/team', { digimon, skillOrder }),
  setTamer: (tamer) => call('PUT', '/api/tamer', { tamer }),
  farm: (map) => call('PUT', '/api/farm', { map }),
  hub: () => call('POST', '/api/hub'),
  setPotionThreshold: (threshold) => call('PUT', '/api/potions/threshold', { threshold }),
  buyPotions: (quantity) => call('POST', '/api/shop/potions', { quantity }),
  exchange: (line, reward) => call('POST', '/api/exchange', { line, reward }),
  upgradeEgg: (id, protect) => call('POST', `/api/eggs/${id}/upgrade`, { protect }),
  sellEgg: (id) => call('POST', `/api/eggs/${id}/sell`),
  incubate: (egg) => call('POST', '/api/incubator', { egg }),
  cancelIncubation: () => call('DELETE', '/api/incubator'),
  collectHatch: () => call('POST', '/api/incubator/collect'),
  evolve: (id, to) => call('POST', `/api/digimon/${id}/evolve`, { to }),
  fuse: (first, second) => call('POST', '/api/fusion', { first, second }),
  dismiss: (id) => call('POST', `/api/digimon/${id}/dismiss`),
  fightBoss: (map) => call('POST', '/api/boss', { map }),
}
