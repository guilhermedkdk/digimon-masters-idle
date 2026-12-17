import { texts } from '@dmi/content'
import type { GameState } from '@dmi/protocol'
import { useCallback, useEffect, useState } from 'react'
import { type Api, ApiError } from './api'
import type { BattleView } from './battle/scene'
import { CreateAccount, SignIn } from './entry'
import { Game } from './game/Game'
import type { HubView } from './hub/view'
import { Privacy } from './privacy'

type Phase =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'signup' }
  | { kind: 'unreachable'; message: string }
  | { kind: 'game'; state: GameState }

function phaseFor(error: unknown): Phase {
  const code = error instanceof ApiError ? error.code : 'unknown'
  if (code === 'signup-pending') return { kind: 'signup' }
  if (code === 'signed-out') return { kind: 'signed-out' }
  return { kind: 'unreachable', message: texts.errors[code] ?? texts.errors.unknown ?? '' }
}

/**
 * The site root: /privacidade is the privacy page, open to anyone; anywhere else the server's
 * answer to /api/me decides between sign-in, signup and the game.
 */
// Without a Hub view the stopped farm shows only its buttons, as in the tests, where jsdom
// cannot draw.
const NoHub: HubView = () => null

export function App({ api, Battle, Hub = NoHub }: { api: Api; Battle: BattleView; Hub?: HubView }) {
  if (window.location.pathname === '/privacidade') return <Privacy />
  return <Site api={api} Battle={Battle} Hub={Hub} />
}

function Site({ api, Battle, Hub }: { api: Api; Battle: BattleView; Hub: HubView }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' })

  const load = useCallback(async () => {
    try {
      setPhase({ kind: 'game', state: await api.me() })
    } catch (error) {
      setPhase(phaseFor(error))
    }
  }, [api])

  useEffect(() => {
    void load()
  }, [load])

  const signedOut = useCallback(() => setPhase({ kind: 'signed-out' }), [])

  switch (phase.kind) {
    case 'loading':
      return (
        <main className="entry">
          <h1 className="entry-title">{texts.gameTitle}</h1>
        </main>
      )
    case 'unreachable':
      return (
        <main className="entry">
          <div className="entry-card">
            <h1 className="entry-title">{texts.gameTitle}</h1>
            <p className="error" role="alert">
              {phase.message}
            </p>
            <button className="button button-primary" type="button" onClick={() => void load()}>
              {texts.ui.signIn.retry}
            </button>
          </div>
        </main>
      )
    case 'signed-out':
      return <SignIn api={api} onSignedIn={load} />
    case 'signup':
      return (
        <CreateAccount
          api={api}
          onCreated={(state) => setPhase({ kind: 'game', state })}
          onSignedOut={signedOut}
        />
      )
    case 'game':
      return (
        <Game api={api} initial={phase.state} Battle={Battle} Hub={Hub} onSignedOut={signedOut} />
      )
    default: {
      const unknown: never = phase
      throw new Error(`Unknown phase ${JSON.stringify(unknown)}`)
    }
  }
}
