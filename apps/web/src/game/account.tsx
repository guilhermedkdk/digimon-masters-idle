import { fill, type IconArt, sprites, texts } from '@dmi/content'
import { experienceToNext } from '@dmi/game'
import type { GameState } from '@dmi/protocol'
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react'
import type { Api } from '../api'
import { ArtIcon, Bar, formatNumber, TamerFigure } from '../ui'
import type { Run } from './Game'

const words = texts.ui.account

/**
 * The account window: the active Tamer on the farmed map with who is playing, what the account
 * holds, leaving, the privacy page and, set apart, deleting the account.
 */
export function AccountScreen(props: {
  state: GameState
  api: Api
  run: Run
  onLogout: () => void
  onSignedOut: () => void
}) {
  const { state } = props
  const { nickname, level, xp, activeTamer } = state.account
  const tamer = state.tamers.find(({ id }) => id === activeTamer)
  const toNext = experienceToNext(level)
  const ground = sprites.backgrounds[state.farm.map]
  const [deleting, setDeleting] = useState(false)
  const stats: { art: IconArt; count: number; label: string }[] = [
    { art: 'collection', count: state.digimon.length, label: words.statDigimon },
    { art: 'egg', count: state.eggs.length, label: words.statEggs },
    { art: 'tamers', count: state.tamers.length, label: words.statTamers },
    { art: 'maps', count: state.maps.length, label: words.statMaps },
  ]
  return (
    <div className="screen-body account">
      <section
        className="account-hero"
        style={ground ? ({ '--ground': `url("${ground}")` } as CSSProperties) : undefined}
        aria-label={nickname}
      >
        <span className="account-hero-tamer" aria-hidden="true">
          <span className="account-hero-feet">
            <TamerFigure tamer={activeTamer} />
          </span>
        </span>
        <div className="account-hero-id">
          <h3 className="account-nick">{nickname}</h3>
          {tamer ? (
            <p className="account-tamer">
              <b>{texts.tamers[tamer.id]}</b> ·{' '}
              <span className="numeric">
                {fill(words.tamerLevel, { level: formatNumber(tamer.level) })}
              </span>
            </p>
          ) : null}
          <p className="account-level numeric">
            <b>{fill(words.level, { level: formatNumber(level) })}</b> ·{' '}
            {fill(texts.ui.tamer.toNext, {
              percent: Math.floor((xp / toNext) * 100),
              next: formatNumber(level + 1),
            })}
          </p>
          <Bar value={xp} max={toNext} tone="xp" label={texts.ui.tamer.accountXp} />
        </div>
      </section>

      <ul className="account-stats">
        {stats.map((stat) => (
          <li key={stat.art}>
            <ArtIcon name={stat.art} size={36} />
            <strong className="numeric">{formatNumber(stat.count)}</strong>
            <span>{stat.label}</span>
          </li>
        ))}
      </ul>

      <div className="account-cards">
        <section className="account-card">
          <ArtIcon name="session" size={48} />
          <h3>{words.sessionTitle}</h3>
          <p>{words.sessionNote}</p>
          <button className="button button-small" type="button" onClick={props.onLogout}>
            {words.logout}
          </button>
        </section>
        <section className="account-card">
          <ArtIcon name="privacy" size={48} />
          <h3>{words.privacy}</h3>
          <p>{words.privacyNote}</p>
          <a className="button button-small button-quiet" href="/privacidade">
            {words.privacyOpen}
          </a>
        </section>
      </div>

      <section className="account-card account-danger" aria-label={words.deleteTitle}>
        <ArtIcon name="trash" size={48} />
        <h3>{words.deleteTitle}</h3>
        <p>{words.deleteNote}</p>
        {deleting ? (
          <DeleteAccount {...props} onCancel={() => setDeleting(false)} />
        ) : (
          <button
            className="button button-small button-danger"
            type="button"
            onClick={() => setDeleting(true)}
          >
            {words.deleteOpen}
          </button>
        )}
      </section>
    </div>
  )
}

// The nickname, typed again, unlocks the button; the safe answer takes the focus first.
function DeleteAccount(props: {
  state: GameState
  api: Api
  run: Run
  onSignedOut: () => void
  onCancel: () => void
}) {
  const { nickname } = props.state.account
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const cancel = useRef<HTMLButtonElement>(null)
  const inputId = useId()
  useEffect(() => {
    cancel.current?.focus({ preventScroll: true })
  }, [])

  async function confirm() {
    setBusy(true)
    const done = await props.run(async () => {
      await props.api.deleteAccount(typed)
      return true
    })
    if (done) props.onSignedOut()
    else setBusy(false)
  }

  return (
    <div className="account-confirm" role="alertdialog" aria-labelledby={`${inputId}-title`}>
      <p className="subhead" id={`${inputId}-title`}>
        {fill(texts.ui.account.confirmTitle, { nickname })}
      </p>
      <p>
        {fill(texts.ui.account.confirmBody, {
          digimon: formatNumber(props.state.digimon.length),
          eggs: formatNumber(props.state.eggs.length),
        })}
      </p>
      <p className="muted">{texts.ui.account.confirmAgain}</p>
      <label className="account-confirm-field" htmlFor={inputId}>
        {fill(texts.ui.account.confirmLabel, { nickname })}
      </label>
      <input
        id={inputId}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      <div className="notice-actions">
        <button className="button" type="button" onClick={props.onCancel} ref={cancel}>
          {texts.ui.account.cancel}
        </button>
        <button
          className="button button-danger-solid"
          type="button"
          disabled={busy || typed !== nickname}
          onClick={() => void confirm()}
        >
          {texts.ui.account.confirm}
        </button>
      </div>
    </div>
  )
}
