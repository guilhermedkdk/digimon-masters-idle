import { texts } from '@dmi/content'
import type { GameState } from '@dmi/protocol'
import { useCallback, useEffect, useState } from 'react'
import { type Api, ApiError } from './api'
import type { BattleView } from './battle/scene'
import { CreateAccount, SignIn } from './entry'
import { Game } from './game/Game'

type Phase =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'signup' }
  | { kind: 'game'; state: GameState }

/** The site root: the server's answer to /api/me decides between sign-in, signup and the game. */
export function App({ api, Battle }: { api: Api; Battle: BattleView }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' })

  const load = useCallback(async () => {
    try {
      setPhase({ kind: 'game', state: await api.me() })
    } catch (error) {
      setPhase(
        error instanceof ApiError && error.code === 'signup-pending'
          ? { kind: 'signup' }
          : { kind: 'signed-out' },
      )
    }
  }, [api])

  useEffect(() => {
    void load()
  }, [load])

  switch (phase.kind) {
    case 'loading':
      return (
        <main className="entry">
          <h1 className="entry-title">{texts.gameTitle}</h1>
        </main>
      )
    case 'signed-out':
      return <SignIn api={api} onSignedIn={load} />
    case 'signup':
      return <CreateAccount api={api} onCreated={(state) => setPhase({ kind: 'game', state })} />
    case 'game':
      return (
        <Game
          api={api}
          initial={phase.state}
          Battle={Battle}
          onSignedOut={() => setPhase({ kind: 'signed-out' })}
        />
      )
    default: {
      const unknown: never = phase
      throw new Error(`Unknown phase ${JSON.stringify(unknown)}`)
    }
  }
}
