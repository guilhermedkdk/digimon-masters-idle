import { fill, sprites, texts, world } from '@dmi/content'
import type { GameState } from '@dmi/protocol'
import { type FormEvent, useId, useState } from 'react'
import { type Api, ApiError } from './api'
import { Icon, Portrait, TamerPortrait } from './ui'

function errorText(error: unknown): string {
  const code = error instanceof ApiError ? error.code : 'unknown'
  return texts.errors[code] ?? texts.errors.unknown ?? ''
}

/** The title screen: the key art and the Discord door of the invite-only alpha. */
export function SignIn({ api, onSignedIn }: { api: Api; onSignedIn: () => void }) {
  const notInvited = new URLSearchParams(window.location.search).get('erro') === 'nao-convidado'
  const [devUser, setDevUser] = useState('tester')
  const [error, setError] = useState<string | null>(null)

  async function devLogin(event: FormEvent) {
    event.preventDefault()
    try {
      await api.devLogin(devUser)
      onSignedIn()
    } catch (caught) {
      setError(errorText(caught))
    }
  }

  return (
    <main className="entry entry-title-screen">
      <img className="entry-art" src="/brand/key-art-pixel.webp" alt="" />
      <div className="entry-card">
        <h1 className="visually-hidden">{texts.gameTitle}</h1>
        {notInvited ? <p className="error">{texts.ui.signIn.notInvited}</p> : null}
        <a className="button button-primary entry-discord" href="/api/auth/discord">
          <Icon name="login" />
          {texts.ui.signIn.discord}
        </a>
        {import.meta.env.DEV ? (
          <form className="entry-dev" onSubmit={devLogin}>
            <label>
              <span className="muted">{texts.ui.signIn.devUser}</span>
              <input value={devUser} onChange={(event) => setDevUser(event.target.value)} />
            </label>
            <button className="button button-small" type="submit">
              {texts.ui.signIn.devLogin}
            </button>
          </form>
        ) : null}
        {error ? <p className="error">{error}</p> : null}
        <p className="entry-fan muted">
          {texts.ui.signIn.alpha}. {texts.ui.credits.fan}
        </p>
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
  const hintId = useId()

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
            <label key={each.id} className="create-group" data-group={each.id}>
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
            {texts.ui.createAccount.nicknameHint}
          </p>
          {error ? <p className="error">{error}</p> : null}
          <button className="button button-primary create-start" type="submit" disabled={busy}>
            {texts.ui.createAccount.start}
          </button>
        </div>
      </form>
    </main>
  )
}
