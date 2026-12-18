import type { BattleLog } from '@dmi/game'
import { useId, useLayoutEffect, useRef, useState } from 'react'

// The lettering in its own units; the stylesheet scales the drawing by `--word`.
const SIZE = 84
const TALL = Math.round(SIZE * 1.5)
const BASELINE = Math.round(SIZE * 1.12)
// How far the outline and the glow reach past the letters.
const MARGIN = 22
// A capital's width until the letters are measured.
const GUESS = 0.6

/**
 * A battle's result lettered like the game's logo: slanted capitals with a gradient face, a deep
 * outline that drops under them and a bright line around the whole. The stylesheet colours it by
 * `data-outcome`.
 */
export function OutcomeWord(props: { outcome: BattleLog['outcome']; text: string }) {
  const { outcome, text } = props
  const gradient = useId()
  const face = useRef<SVGTextElement>(null)
  const word = text.toLocaleUpperCase('pt-BR')
  const [wide, setWide] = useState(() => Math.round(word.length * SIZE * GUESS))
  // biome-ignore lint/correctness/useExhaustiveDependencies: another word is measured again.
  useLayoutEffect(() => {
    let gone = false
    const measure = () => {
      const length = gone ? 0 : face.current?.getComputedTextLength?.()
      if (length) setWide(Math.ceil(length))
    }
    measure()
    // The face may still be on its way the first time a result shows.
    void document.fonts?.ready.then(measure)
    return () => {
      gone = true
    }
  }, [word])
  const at = { x: wide / 2 + MARGIN, y: BASELINE }
  return (
    <span className="outcome-word" data-outcome={outcome}>
      <span className="visually-hidden">{text}</span>
      <svg viewBox={`0 0 ${wide + MARGIN * 2} ${TALL}`} aria-hidden="true">
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop className="outcome-face-top" offset="0.12" />
            <stop className="outcome-face-mid" offset="0.5" />
            <stop className="outcome-face-low" offset="0.94" />
          </linearGradient>
        </defs>
        <text className="outcome-glow" {...at} transform="translate(0 3)">
          {word}
        </text>
        <text className="outcome-outline" {...at} transform="translate(0 6)">
          {word}
        </text>
        <text className="outcome-outline" {...at}>
          {word}
        </text>
        <text ref={face} {...at} fill={`url(#${gradient})`}>
          {word}
        </text>
        <text className="outcome-shine" {...at} transform="translate(0 -1)">
          {word}
        </text>
      </svg>
    </span>
  )
}
