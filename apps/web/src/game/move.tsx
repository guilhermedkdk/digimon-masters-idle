import type { CSSProperties, ReactNode } from 'react'

/** One move as a row: its painted icon, what it is and does, and its main number. */
export function Move(props: {
  kind: 'basic' | 'skill' | 'trait'
  label: string
  hint?: string
  name: string
  icon: ReactNode
  mark: string | null
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <section
      className="sheet-move"
      data-kind={props.kind}
      aria-label={props.label}
      style={props.style}
    >
      <span className="sheet-move-icon">{props.icon}</span>
      <div className="sheet-move-body">
        <h5 className="sheet-move-head" title={props.hint}>
          <span className="sheet-move-kind">{props.label}</span>
          <span className="sheet-move-name">{props.name}</span>
        </h5>
        {props.children}
      </div>
      {props.mark ? <span className="sheet-move-mark numeric">{props.mark}</span> : null}
    </section>
  )
}
