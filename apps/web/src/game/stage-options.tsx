import { texts } from '@dmi/content'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { StageEffects } from '../battle/scene'
import { ArtIcon } from '../ui'

const STORE_KEY = 'dmi.stageEffects'
const ALL_ON: StageEffects = { impact: true, ambient: true }

// Only an effect saved as off is off: a missing or broken entry leaves the stage whole.
function stored(): StageEffects {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? 'null')
    if (typeof saved !== 'object' || saved === null) return ALL_ON
    return {
      impact: !('impact' in saved && saved.impact === false),
      ambient: !('ambient' in saved && saved.ambient === false),
    }
  } catch {
    return ALL_ON
  }
}

/**
 * The stage effects the player left on, kept in this browser: they only dress the battle, so the
 * server never hears of them.
 */
export function useStageEffects(): [StageEffects, (next: StageEffects) => void] {
  const [effects, setEffects] = useState(stored)
  const change = useCallback((next: StageEffects) => {
    setEffects(next)
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(next))
    } catch {
      // A browser that refuses storage still switches the effects until the page closes.
    }
  }, [])
  return [effects, change]
}

const SWITCHES = [
  { effect: 'impact', label: 'impact', hint: 'impactHint' },
  { effect: 'ambient', label: 'ambient', hint: 'ambientHint' },
] as const

/** The gear in the stage's corner: the battle's effects, each on a switch. */
export function StageOptions(props: {
  effects: StageEffects
  onChange: (next: StageEffects) => void
}) {
  const { effects, onChange } = props
  const words = texts.ui.stageOptions
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const away = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  return (
    <div className="stage-options" ref={box}>
      <button
        type="button"
        className="stage-options-toggle"
        aria-label={words.open}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <ArtIcon name="options" size={30} />
      </button>
      {open ? (
        <fieldset id={id} className="stage-options-menu">
          <legend>{words.open}</legend>
          {SWITCHES.map(({ effect, label, hint }) => (
            <label key={effect} className="switch stage-option">
              <input
                type="checkbox"
                checked={effects[effect]}
                aria-labelledby={`${id}-${effect}`}
                aria-describedby={`${id}-${effect}-hint`}
                onChange={(event) => onChange({ ...effects, [effect]: event.target.checked })}
              />
              <span className="stage-option-words">
                <strong id={`${id}-${effect}`}>{words[label]}</strong>
                <small id={`${id}-${effect}-hint`}>{words[hint]}</small>
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}
    </div>
  )
}
