import { fill, texts } from '@dmi/content'
import type { GameState } from '@dmi/protocol'
import { useEffect, useId, useRef, useState } from 'react'
import type { Api } from '../api'
import { formatNumber } from '../ui'
import type { Run } from './Game'

/** The account window: who is playing, leaving, the privacy page and deleting the account. */
export function AccountScreen(props: {
  state: GameState
  api: Api
  run: Run
  onLogout: () => void
  onSignedOut: () => void
}) {
  const { nickname, level } = props.state.account
  const [deleting, setDeleting] = useState(false)
  return (
    <div className="screen-body account">
      <div className="account-who">
        <strong>{nickname}</strong>
        <span className="muted numeric">
          {fill(texts.ui.account.level, { level: formatNumber(level) })}
        </span>
      </div>
      <div className="account-actions">
        <button className="button" type="button" onClick={props.onLogout}>
          {texts.ui.account.logout}
        </button>
        <a className="account-link" href="/privacidade">
          {texts.ui.account.privacy}
        </a>
      </div>
      <section className="account-danger" aria-label={texts.ui.account.deleteTitle}>
        <h3>{texts.ui.account.deleteTitle}</h3>
        <p className="muted">{texts.ui.account.deleteNote}</p>
        {deleting ? (
          <DeleteAccount {...props} onCancel={() => setDeleting(false)} />
        ) : (
          <button className="button button-danger" type="button" onClick={() => setDeleting(true)}>
            {texts.ui.account.deleteOpen}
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
