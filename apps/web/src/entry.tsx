import { fill, sprites, texts, world } from '@dmi/content'
import type { GameState, PendingSignup, SignInOptions } from '@dmi/protocol'
import { type FormEvent, useEffect, useId, useState } from 'react'
import { type Api, ApiError } from './api'
import { ArtIcon, Portrait, TamerPortrait } from './ui'

function errorText(error: unknown): string {
  const code = error instanceof ApiError ? error.code : 'unknown'
  return texts.errors[code] ?? texts.errors.unknown ?? ''
}

const NO_OPTIONS: SignInOptions = { discord: true, guest: false, dev: false }

// The reason an OAuth sign-in came back home with, from `?erro=`; reading it has no side effect,
// so React may call it twice.
function readReturned(): string | null {
  const code = new URLSearchParams(window.location.search).get('erro')
  if (code === null) return null
  return texts.ui.signIn.returned[code] ?? texts.errors.unknown ?? ''
}

/** Discord's mark, in the current text color. */
export function DiscordMark({ size }: { size: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.11 13.11 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.011c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  )
}

/**
 * The title screen: the painted backdrop (one for landscape screens, one for portrait) and the doors
 * the server has open: Discord, the guest and, in development, any user name.
 */
export function SignIn({ api, onSignedIn }: { api: Api; onSignedIn: () => void }) {
  const [returned] = useState(readReturned)
  const [options, setOptions] = useState<SignInOptions | null>(null)
  const [devUser, setDevUser] = useState('tester')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // The reason shows once; a reload starts clean.
    const url = new URL(window.location.href)
    if (!url.searchParams.has('erro')) return
    url.searchParams.delete('erro')
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  }, [])

  useEffect(() => {
    let live = true
    api.signInOptions().then(
      (answer) => live && setOptions(answer),
      () => live && setOptions(NO_OPTIONS),
    )
    return () => {
      live = false
    }
  }, [api])

  async function enter(request: () => Promise<void>) {
    setBusy(true)
    try {
      await request()
      onSignedIn()
    } catch (caught) {
      setError(errorText(caught))
      setBusy(false)
    }
  }

  function devLogin(event: FormEvent) {
    event.preventDefault()
    void enter(() => api.devLogin(devUser))
  }

  const alert = error ?? returned
  return (
    <main className="entry entry-title-screen">
      <picture className="entry-art">
        <source media="(max-aspect-ratio: 1/1)" srcSet="/brand/login-mobile.webp" />
        <img src="/brand/login-pc.webp" alt="" />
      </picture>
      <div className="entry-door">
        <h1 className="visually-hidden">{texts.gameTitle}</h1>
        {alert ? (
          <p className="entry-alert" role="alert">
            {alert}
          </p>
        ) : null}
        {options ? (
          <div className="entry-card">
            {options.discord ? (
              <a className="entry-discord" href="/api/auth/discord">
                <DiscordMark size={28} />
                {texts.ui.signIn.discord}
              </a>
            ) : null}
            {options.guest ? (
              <>
                {options.discord ? (
                  <p className="entry-or">
                    <span>{texts.ui.signIn.or}</span>
                  </p>
                ) : null}
                <div className="entry-guest">
                  <button
                    className="button entry-guest-button"
                    type="button"
                    disabled={busy}
                    onClick={() => void enter(() => api.guestLogin())}
                  >
                    {texts.ui.signIn.guest}
                  </button>
                  <p className="muted">{texts.ui.signIn.guestNote}</p>
                </div>
              </>
            ) : null}
            {options.dev ? (
              <form className="entry-dev" onSubmit={devLogin}>
                <input
                  aria-label={texts.ui.signIn.devUser}
                  placeholder={texts.ui.signIn.devUser}
                  value={devUser}
                  onChange={(event) => setDevUser(event.target.value)}
                />
                <button className="button button-small" type="submit" disabled={busy}>
                  {texts.ui.signIn.devLogin}
                </button>
              </form>
            ) : null}
          </div>
        ) : null}
        <footer className="entry-foot">
          <span>
            {texts.ui.signIn.alpha} {texts.ui.signIn.fan}
          </span>
          <span className="entry-links">
            <a href="/privacidade">{texts.ui.signIn.privacy}</a>
            <details className="entry-credits">
              <summary>{texts.ui.signIn.credits}</summary>
              <div className="entry-credits-body">
                <p>{texts.ui.credits.fan}</p>
                <p>{texts.ui.credits.rights}</p>
                <p className="muted">{texts.ui.credits.team}</p>
              </div>
            </details>
          </span>
        </footer>
      </div>
    </main>
  )
}

/** The first choice of an account: a starter group, one of its Tamers and a nickname. */
export function CreateAccount({
  api,
  onCreated,
  onSignedOut,
}: {
  api: Api
  onCreated: (state: GameState) => void
  onSignedOut: () => void
}) {
  const [groupId, setGroupId] = useState(world.starterGroups[0]?.id ?? '')
  const group = world.starterGroups.find(({ id }) => id === groupId)
  const [tamer, setTamer] = useState(group?.tamers[0] ?? '')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [signup, setSignup] = useState<PendingSignup | null>(null)
  const hintId = useId()

  useEffect(() => {
    let live = true
    api.pendingSignup().then(
      (answer) => {
        if (!live) return
        setSignup(answer)
        // The suggestion fills an empty field only, never over what the player typed.
        if (answer.nickname) setNickname((typed) => typed || (answer.nickname ?? ''))
      },
      (caught: unknown) => {
        if (live && caught instanceof ApiError && caught.code === 'signed-out') onSignedOut()
      },
    )
    return () => {
      live = false
    }
  }, [api, onSignedOut])

  async function leave() {
    setBusy(true)
    try {
      await api.logout()
    } finally {
      onSignedOut()
    }
  }

  const guest = signup?.provider === 'guest'

  function chooseGroup(id: string) {
    setGroupId(id)
    setTamer(world.starterGroups.find((each) => each.id === id)?.tamers[0] ?? '')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    try {
      onCreated(await api.createAccount({ nickname, starterGroup: groupId, tamer }))
    } catch (caught) {
      // The pending signup expired: only a new sign-in brings it back.
      if (caught instanceof ApiError && caught.code === 'signed-out') {
        onSignedOut()
        return
      }
      setError(errorText(caught))
      setBusy(false)
    }
  }

  const first = world.maps[0]
  const background = first ? sprites.backgrounds[first.id] : undefined
  const [left, right] = group?.digimon ?? []
  return (
    <main className="entry create-entry">
      <form className="create" onSubmit={submit}>
        <header className="create-head">
          <img className="create-logo" src="/brand/logo.webp" alt={texts.gameTitle} />
          <div>
            <h1>{texts.ui.createAccount.title}</h1>
            <p className="muted">{texts.ui.createAccount.intro}</p>
          </div>
        </header>
        <fieldset className="create-groups">
          <legend className="create-label">
            <span aria-hidden="true">1 · </span>
            {texts.ui.createAccount.group}
          </legend>
          {world.starterGroups.map((each) => (
            <label key={each.id} className="create-group">
              <input
                className="visually-hidden"
                type="radio"
                name="starter-group"
                value={each.id}
                checked={each.id === groupId}
                onChange={() => chooseGroup(each.id)}
              />
              <span className="create-group-art">
                {each.digimon.map((species) => (
                  <Portrait key={species} species={species} height={56} />
                ))}
              </span>
              <span className="create-group-text">
                <span className="create-group-name">{texts.starterGroups[each.id]}</span>
                <span className="muted small">
                  {each.digimon.map((species) => texts.species[species]).join(' + ')}
                </span>
                {each.level > 1 ? (
                  <span className="muted small numeric">
                    {fill(texts.ui.createAccount.startsAt, { level: each.level })}
                  </span>
                ) : null}
              </span>
            </label>
          ))}
        </fieldset>
        <section className="create-stage" aria-label={texts.ui.createAccount.stage}>
          <span
            className="create-stage-ground"
            style={background ? { backgroundImage: `url("${background}")` } : undefined}
          />
          <div className="create-stage-head">
            <h2>{group ? texts.starterGroups[group.id] : null}</h2>
            {first ? (
              <span className="muted">
                {fill(texts.ui.createAccount.firstMap, { map: texts.maps[first.id] ?? first.id })}
              </span>
            ) : null}
          </div>
          <div className="create-stage-cast">
            {left ? <Portrait species={left} height={120} animate /> : null}
            {tamer ? <TamerPortrait tamer={tamer} height={132} animate /> : null}
            {right ? <Portrait species={right} height={120} animate /> : null}
          </div>
          <div className="create-stage-names">
            {[left, right].map((species, index) =>
              species ? (
                <span
                  key={species}
                  className="create-stage-name"
                  data-affinity={world.species[species]?.affinity ?? 'free'}
                  style={{ order: index * 2 }}
                >
                  {texts.species[species]}
                  <span className="affinity-pill">
                    {texts.ui.collection.affinity[world.species[species]?.affinity ?? 'free']}
                  </span>
                </span>
              ) : null,
            )}
            {tamer ? (
              <span className="create-stage-tamer" style={{ order: 1 }}>
                {texts.tamers[tamer]}
              </span>
            ) : null}
          </div>
        </section>
        <div className="create-side">
          <fieldset className="create-tamers">
            <legend className="create-label">
              <span aria-hidden="true">2 · </span>
              {texts.ui.createAccount.tamer}
            </legend>
            {group?.tamers.map((id) => {
              const passive = world.tamers[id]?.passive
              return (
                <label key={id} className="create-tamer">
                  <input
                    className="visually-hidden"
                    type="radio"
                    name="tamer"
                    value={id}
                    checked={id === tamer}
                    onChange={() => setTamer(id)}
                  />
                  <TamerPortrait tamer={id} height={96} animate={id === tamer} />
                  <span className="create-group-name">{texts.tamers[id]}</span>
                  {passive ? (
                    <span className="create-tamer-passive">
                      {fill(texts.passives[passive.kind] ?? '', {
                        bonus: Math.round(passive.bonus * 100),
                      })}
                    </span>
                  ) : null}
                </label>
              )
            })}
          </fieldset>
          <p className="muted small">{texts.ui.createAccount.alphaTamers}</p>
          {signup?.provider === 'discord' ? (
            <div className="create-identity create-identity-discord">
              <span className="create-identity-mark">
                <DiscordMark size={22} />
              </span>
              <span className="create-identity-text">
                <strong>{texts.ui.createAccount.discordTitle}</strong>
                <span className="small">{texts.ui.createAccount.discordNote}</span>
              </span>
              <button
                className="button button-small button-quiet"
                type="button"
                disabled={busy}
                onClick={() => void leave()}
              >
                {texts.ui.createAccount.leave}
              </button>
            </div>
          ) : null}
          {guest ? (
            <div className="create-identity create-identity-guest">
              <ArtIcon name="lock" size={36} />
              <span className="create-identity-text">
                <strong>{texts.ui.createAccount.guestTitle}</strong>
                <span className="small">{texts.ui.createAccount.guestNote}</span>
              </span>
            </div>
          ) : null}
          <label className="create-nickname">
            <span className="create-label">
              <span aria-hidden="true">3 · </span>
              {texts.ui.createAccount.nickname}
            </span>
            <input
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              pattern="[A-Za-z0-9_]{3,16}"
              maxLength={16}
              required
              autoComplete="nickname"
              aria-describedby={hintId}
            />
          </label>
          <p className="muted small" id={hintId}>
            {signup?.nickname && nickname === signup.nickname
              ? `${texts.ui.createAccount.suggested} `
              : null}
            {texts.ui.createAccount.nicknameHint}
          </p>
          {error ? <p className="error">{error}</p> : null}
          <button className="button button-primary create-start" type="submit" disabled={busy}>
            {guest ? texts.ui.createAccount.startGuest : texts.ui.createAccount.start}
          </button>
        </div>
      </form>
    </main>
  )
}
