import { fill, texts, world } from '@dmi/content'
import { hasRepeatedForm } from '@dmi/game'
import type { DigimonView, GameState } from '@dmi/protocol'
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { isHunting } from '../battle/scene'
import { ArtIcon, Icon } from '../ui'
import { dropIndex, moveItem, type Span, shiftOf, travel } from './reorder'
import type { ScreenProps } from './screens'
import { DigimonSheet } from './sheet'
import { DigimonTile } from './tile'

// What the box beside the rail is filling: the place of the chosen Digimon, or a free one.
type Picker = 'swap' | 'add'
type Axis = 'x' | 'y'

const MAX_TEAM = 3

const nameOf = (digimon: DigimonView | undefined) =>
  digimon ? (texts.species[digimon.species] ?? digimon.species) : ''

function teamOf(state: GameState): DigimonView[] {
  return state.farm.team.flatMap((id) => {
    const digimon = state.digimon.find((each) => each.id === id)
    return digimon ? [digimon] : []
  })
}

// The skill order of the team as it stands: an id that left is dropped, one missing goes last.
function orderOf(team: readonly string[], skillOrder: readonly string[]): string[] {
  return [
    ...skillOrder.filter((id) => team.includes(id)),
    ...team.filter((id) => !skillOrder.includes(id)),
  ]
}

/**
 * The team in play as a rail beside the sheet of the chosen one, edited where it stands: the rail
 * is the skill order and a drag sets it; the tab on a Digimon opens a box beside the rail that
 * swaps it, fills a place or puts a saved team back. Every change starts the battle again (SPEC,
 * "Equipe").
 */
export function TeamScreen(props: ScreenProps & { focus?: string | undefined }) {
  const { state, api, act } = props
  const team = teamOf(state)
  const locked = isHunting(state)
  const asked = props.focus === 'swap' || props.focus === 'add' ? props.focus : null
  const [selected, setSelected] = useState(asked ? team[0]?.id : (props.focus ?? team[0]?.id))
  const [picker, setPicker] = useState<Picker | null>(asked)
  const [busy, setBusy] = useState(false)
  const [host, setHost] = useState<Element | null>(null)
  const [edge, setEdge] = useState<number | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const pickerId = useId()
  const digimon = team.find(({ id }) => id === selected) ?? team[0]
  // A Hunt that starts while the box is open closes it (HUNT10).
  const open = locked || (picker === 'swap' && !digimon) ? null : picker
  const order = orderOf(state.farm.team, state.farm.skillOrder)

  // The box lies over the window's body, not inside what scrolls under it.
  useLayoutEffect(() => {
    setHost(root.current?.closest('.screen') ?? null)
  }, [])

  // The box starts where the rail ends, whatever width the window leaves the rail.
  useLayoutEffect(() => {
    const node = root.current
    if (!open || !host || !node) return
    const measure = () => {
      const rail = node.querySelector('.team-rail')
      if (!rail) return
      setEdge(Math.round(rail.getBoundingClientRect().right - host.getBoundingClientRect().left))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [open, host])

  const save = async (nextTeam: string[], nextOrder: string[]) => {
    setBusy(true)
    const next = await act(() => api.setTeam(nextTeam, nextOrder))
    setBusy(false)
    return next !== null
  }
  const pick = async (id: string) => {
    const out = open === 'swap' ? digimon?.id : undefined
    const swap = (list: readonly string[]) => list.map((each) => (each === out ? id : each))
    const saved = out
      ? await save(swap(state.farm.team), swap(order))
      : await save([...state.farm.team, id], [...order, id])
    if (!saved) return
    setSelected(id)
    setPicker(null)
  }
  const remove = async () => {
    const out = digimon?.id
    if (!out) return
    const keep = (list: readonly string[]) => list.filter((each) => each !== out)
    if (await save(keep(state.farm.team), keep(order))) setPicker(null)
  }
  // The tab of the Digimon the box is open for closes it; another one's moves the box there.
  const swap = (id: string) => {
    setPicker(open === 'swap' && digimon?.id === id ? null : 'swap')
    setSelected(id)
  }

  return (
    <div ref={root} className="screen-body team-screen">
      <div className="team-layout">
        <TeamRail
          team={team}
          order={order}
          locked={locked}
          busy={busy}
          selected={digimon?.id}
          picker={open}
          pickerId={pickerId}
          onSelect={setSelected}
          onVacant={() => setPicker((current) => (current === 'add' ? null : 'add'))}
          onSwap={swap}
          onOrder={(next) => save(state.farm.team, next)}
        />
        <div className="team-main">
          {locked ? <p className="muted small">{texts.ui.huntsScreen.lockedNote}</p> : null}
          {digimon ? <DigimonSheet {...props} digimon={digimon} /> : null}
        </div>
      </div>
      {open && host
        ? createPortal(
            <TeamPicker
              id={pickerId}
              mode={open}
              state={state}
              team={team}
              out={open === 'swap' ? digimon : undefined}
              edge={edge}
              busy={busy}
              onPick={pick}
              onRemove={remove}
              onClose={() => setPicker(null)}
            />,
            host,
          )
        : null}
    </div>
  )
}

// A press on the rail that may become a drag once it travels far enough.
interface Press {
  id: string
  from: number
  pointer: number
  x: number
  y: number
  touch: boolean
  live: boolean
  axis: Axis
  // How far a card passed over steps aside: the held card's own size and the gap after it.
  step: number
  spans: Span[]
  min: number
  max: number
  to: number
  delta: number
}

interface Drag {
  id: string
  from: number
  to: number
  delta: number
  axis: Axis
  step: number
}

const slide = (axis: Axis, offset: number) =>
  offset ? { translate: axis === 'x' ? `${offset}px 0` : `0 ${offset}px` } : undefined

// The rail: each Digimon in its turn in the skill order, then the places still free. A Digimon
// dragged along the rail, or picked up by its grip from the keyboard, takes a new turn; the order
// is saved once, when it is let go.
function TeamRail(props: {
  team: DigimonView[]
  order: string[]
  locked: boolean
  busy: boolean
  selected: string | undefined
  picker: Picker | null
  pickerId: string
  onSelect: (id: string) => void
  onVacant: () => void
  onSwap: (id: string) => void
  onOrder: (order: string[]) => Promise<boolean>
}) {
  const { team, locked, picker, pickerId } = props
  const [pending, setPending] = useState<string[] | null>(null)
  const [grab, setGrab] = useState<{ id: string; to: number } | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const [settle, setSettle] = useState<{ id: string; offset: number; axis: Axis } | null>(null)
  const [said, setSaid] = useState('')
  const press = useRef<Press | null>(null)
  const swallow = useRef(false)
  const refocus = useRef<string | null>(null)
  const slots = useRef(new Map<string, HTMLLIElement>())
  const grips = useRef(new Map<string, HTMLButtonElement>())
  const list = useRef<HTMLOListElement>(null)
  const hintId = useId()
  const saved = pending ?? props.order
  const order = grab ? moveItem(saved, saved.indexOf(grab.id), grab.to) : saved
  const shown = drag ? moveItem(saved, drag.from, drag.to) : order
  const count = saved.length
  const canMove = !locked && !props.busy && pending === null && count > 1
  const byId = (id: string) => team.find((each) => each.id === id)
  const vacant = Array.from({ length: Math.max(0, MAX_TEAM - team.length) }, (_, index) => index)

  // A Digimon moved in the list loses the focus with its old place; its grip takes it back.
  useLayoutEffect(() => {
    const id = refocus.current
    if (!id) return
    refocus.current = null
    grips.current.get(id)?.focus({ preventScroll: true })
  })

  // The dropped Digimon is drawn where the pointer left it for one frame, then glides home.
  useEffect(() => {
    if (!settle) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSettle(null))
    })
    return () => cancelAnimationFrame(frame)
  }, [settle])

  const commit = async (next: string[], id: string) => {
    if (next.join() === saved.join()) return
    const name = nameOf(byId(id))
    const turn = next.indexOf(id) + 1
    setPending(next)
    const ok = await props.onOrder(next)
    setPending(null)
    if (ok) setSaid(fill(texts.ui.teamScreen.dropped, { name, turn }))
  }

  const begin = (event: PointerEvent<HTMLLIElement>, id: string) => {
    swallow.current = false
    // A press on the rail puts down a Digimon held from the keyboard.
    if (grab) {
      setGrab(null)
      return
    }
    if (!canMove || (event.pointerType === 'mouse' && event.button !== 0)) return
    const rects = saved.map((each) => slots.current.get(each)?.getBoundingClientRect())
    const from = saved.indexOf(id)
    const [first, second] = rects
    if (!first || !second || rects.some((rect) => !rect)) return
    const axis: Axis =
      Math.abs(second.left - first.left) > Math.abs(second.top - first.top) ? 'x' : 'y'
    const spans = rects.flatMap((rect) =>
      rect
        ? [
            axis === 'x'
              ? { start: rect.left, end: rect.right }
              : { start: rect.top, end: rect.bottom },
          ]
        : [],
    )
    const own = spans[from]
    const head = spans[0]
    const tail = spans.at(-1)
    const next = spans[1]
    if (!own || !head || !tail || !next) return
    press.current = {
      id,
      from,
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      touch: event.pointerType !== 'mouse',
      live: false,
      axis,
      step: own.end - own.start + next.start - head.end,
      spans,
      min: head.start - own.start,
      max: tail.start - own.start,
      to: from,
      delta: 0,
    }
  }

  const move = (event: PointerEvent<HTMLLIElement>) => {
    const held = press.current
    if (!held || event.pointerId !== held.pointer) return
    const dx = event.clientX - held.x
    const dy = event.clientY - held.y
    if (!held.live) {
      if (Math.hypot(dx, dy) < (held.touch ? 8 : 4)) return
      // A finger running across the rail scrolls the window instead.
      const along = Math.abs(held.axis === 'x' ? dx : dy)
      const across = Math.abs(held.axis === 'x' ? dy : dx)
      if (held.touch && across > along) {
        press.current = null
        return
      }
      held.live = true
      event.currentTarget.setPointerCapture?.(event.pointerId)
    }
    held.delta = Math.min(held.max, Math.max(held.min, held.axis === 'x' ? dx : dy))
    held.to = dropIndex(held.spans, held.from, held.delta)
    setDrag({
      id: held.id,
      from: held.from,
      to: held.to,
      delta: held.delta,
      axis: held.axis,
      step: held.step,
    })
  }

  const end = (event: PointerEvent<HTMLLIElement>) => {
    const held = press.current
    if (!held || event.pointerId !== held.pointer) return
    press.current = null
    if (!held.live) return
    // The click that ends a drag is not a pick.
    swallow.current = true
    setDrag(null)
    if (held.to === held.from) return
    setSettle({
      id: held.id,
      offset: held.delta - travel(held.spans, held.from, held.to),
      axis: held.axis,
    })
    void commit(moveItem(saved, held.from, held.to), held.id)
  }

  const cancel = () => {
    press.current = null
    setDrag(null)
  }

  const key = (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const name = nameOf(byId(id))
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      // While an order is being saved the grip keeps the focus but does nothing.
      if (!canMove) return
      if (!grab) {
        const from = saved.indexOf(id)
        setGrab({ id, to: from })
        setSaid(fill(texts.ui.teamScreen.grabbed, { name, turn: from + 1, count }))
        return
      }
      const next = moveItem(saved, saved.indexOf(grab.id), grab.to)
      setGrab(null)
      refocus.current = grab.id
      if (next.join() === saved.join()) {
        setSaid(fill(texts.ui.teamScreen.cancelled, { name, turn: grab.to + 1 }))
        return
      }
      void commit(next, grab.id)
      return
    }
    if (!grab) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      const turn = saved.indexOf(grab.id) + 1
      setGrab(null)
      refocus.current = grab.id
      setSaid(fill(texts.ui.teamScreen.cancelled, { name, turn }))
      return
    }
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key] ?? 0
    if (!step) return
    event.preventDefault()
    const to = Math.min(count - 1, Math.max(0, grab.to + step))
    refocus.current = grab.id
    setGrab({ ...grab, to })
    setSaid(fill(texts.ui.teamScreen.movedTo, { name, turn: to + 1 }))
  }

  return (
    <nav className="team-rail" aria-label={texts.ui.team.title}>
      <p id={hintId} className="visually-hidden">
        {texts.ui.teamScreen.reorderHint}
      </p>
      <p className="visually-hidden" role="status">
        {said}
      </p>
      <ol
        ref={list}
        className="team-rail-list"
        aria-label={texts.ui.teamScreen.skillOrder}
        data-settling={settle !== null}
        onBlur={(event) => {
          // Leaving the list with a Digimon in hand puts it back. A blur to nowhere may be the
          // list moving the focused grip, which takes the focus back before the next frame.
          if (!grab) return
          const next = event.relatedTarget
          if (next instanceof Node) {
            if (!list.current?.contains(next)) setGrab(null)
            return
          }
          requestAnimationFrame(() => {
            if (!list.current?.contains(document.activeElement)) setGrab(null)
          })
        }}
      >
        {order.map((id, index) => {
          const digimon = byId(id)
          if (!digimon) return null
          const lifted = drag?.id === id
          const offset = lifted
            ? drag.delta
            : settle?.id === id
              ? settle.offset
              : drag
                ? shiftOf(index, drag.from, drag.to, drag.step)
                : 0
          const turn = shown.indexOf(id) + 1
          const name = nameOf(digimon)
          return (
            <li
              key={id}
              ref={(node) => {
                if (node) slots.current.set(id, node)
                else slots.current.delete(id)
              }}
              className="team-rail-slot"
              data-lifted={lifted || grab?.id === id}
              data-movable={canMove}
              style={slide(drag?.axis ?? settle?.axis ?? 'y', offset)}
              onPointerDown={(event) => begin(event, id)}
              onPointerMove={move}
              onPointerUp={end}
              onPointerCancel={cancel}
              onLostPointerCapture={(event) => {
                // A touch's own capture, handed from the card to the slot, bubbles here too.
                if (
                  event.target === event.currentTarget &&
                  press.current?.pointer === event.pointerId
                )
                  cancel()
              }}
              onClickCapture={(event) => {
                if (!swallow.current) return
                swallow.current = false
                event.preventDefault()
                event.stopPropagation()
              }}
            >
              <DigimonTile
                digimon={digimon}
                pressed={id === props.selected}
                turn={turn}
                onClick={() => props.onSelect(id)}
              />
              <button
                ref={(node) => {
                  if (node) grips.current.set(id, node)
                  else grips.current.delete(id)
                }}
                type="button"
                className="team-rail-grip"
                aria-label={fill(texts.ui.teamScreen.turnOf, { name, turn, count })}
                aria-describedby={hintId}
                aria-pressed={grab?.id === id}
                // Busy only for a moment: the grip stays focusable, so the focus survives the save.
                disabled={locked || count < 2}
                aria-disabled={!canMove}
                onKeyDown={(event) => key(event, id)}
                onKeyUp={(event) => {
                  if (event.key === ' ') event.preventDefault()
                }}
                onClick={() => props.onSelect(id)}
              />
              <button
                type="button"
                className="team-rail-swap"
                aria-label={fill(texts.ui.teamScreen.swapOf, { name })}
                aria-expanded={picker === 'swap' && id === props.selected}
                aria-controls={picker === 'swap' && id === props.selected ? pickerId : undefined}
                disabled={locked}
                onClick={() => props.onSwap(id)}
              >
                <ArtIcon name="swap" size={24} />
              </button>
            </li>
          )
        })}
        {vacant.map((slot) => (
          <li key={`vacant-${slot}`} className="team-rail-slot">
            <button
              type="button"
              className="team-rail-vacant"
              aria-label={texts.ui.dock.vacant}
              aria-expanded={picker === 'add'}
              aria-controls={picker === 'add' ? pickerId : undefined}
              disabled={locked}
              onClick={props.onVacant}
            >
              {texts.ui.team.empty}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

// The box beside the rail: the Digimon that can take a place, and nothing else. One click puts
// one in. It is no modal: the sheet stays in sight, and a press outside it, Escape or its own
// button close it.
function TeamPicker(props: {
  id: string
  mode: Picker
  state: GameState
  team: DigimonView[]
  out: DigimonView | undefined
  /** Where the rail ends, in px from the window's left edge. */
  edge: number | null
  busy: boolean
  onPick: (id: string) => void
  onRemove: () => void
  onClose: () => void
}) {
  const { mode, state, team, out } = props
  const titleId = useId()
  const box = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const close = useRef(props.onClose)
  close.current = props.onClose
  // Read on the first render, before the heading takes the focus.
  const [opener] = useState(() =>
    document.activeElement instanceof HTMLElement ? document.activeElement : null,
  )

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new mode or Digimon is a new box to read.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [mode, out?.id])

  useEffect(() => {
    const node = box.current
    // The rail stays live beside the box: another Digimon there is another one to swap.
    const away = (event: globalThis.PointerEvent) => {
      const target = event.target
      if (!(target instanceof Element) || node?.contains(target) || target.closest('.team-rail'))
        return
      close.current()
    }
    // Before the window's own Escape, which would close everything.
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      // A Digimon held from the keyboard and the evolution answer Escape themselves first.
      const target = event.target
      if (target instanceof Element && target.closest('.evo, .team-rail-grip[aria-pressed="true"]'))
        return
      event.stopPropagation()
      close.current()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', onEscape, true)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', onEscape, true)
      if (document.activeElement === document.body || node?.contains(document.activeElement)) {
        opener?.focus({ preventScroll: true })
      }
    }
  }, [opener])

  const title = out
    ? fill(texts.ui.teamScreen.swapOf, { name: nameOf(out) })
    : texts.ui.teamScreen.addTitle
  const staying = team.filter((each) => each.id !== out?.id).map((each) => each.species)
  const pool = state.digimon
    .filter((each) => !state.farm.team.includes(each.id))
    .sort((a, b) => b.level - a.level)
  // A form already at its limit greys out instead of being refused by the server (INV7, H24).
  const blocked = (digimon: DigimonView) =>
    staying.length >= MAX_TEAM || hasRepeatedForm([...staying, digimon.species], world.species)

  return (
    <section
      ref={box}
      id={props.id}
      className="team-picker"
      data-mode={mode}
      aria-labelledby={titleId}
      style={props.edge ? ({ '--rail-edge': `${props.edge}px` } as CSSProperties) : undefined}
    >
      <header className="team-picker-head">
        <h3 id={titleId} ref={heading} tabIndex={-1}>
          {title}
        </h3>
        {out ? (
          <button
            className="button button-small team-picker-remove"
            type="button"
            aria-label={fill(texts.ui.teamScreen.remove, { name: nameOf(out) })}
            disabled={props.busy || team.length < 2}
            onClick={props.onRemove}
          >
            <Icon name="minus" size={16} />
            {texts.ui.teamScreen.removeShort}
          </button>
        ) : null}
        <button
          className="button button-small screen-close"
          type="button"
          aria-label={texts.ui.nav.close}
          onClick={props.onClose}
        >
          <Icon name="close" size={16} />
        </button>
      </header>
      <div className="team-picker-body">
        {pool.length ? (
          <ul className="collection-grid team-picker-grid" aria-label={texts.ui.teamScreen.pool}>
            {pool.map((digimon) => {
              const repeats = blocked(digimon)
              return (
                <li key={digimon.id}>
                  <DigimonTile
                    digimon={digimon}
                    disabled={props.busy || repeats}
                    {...(repeats ? { note: texts.ui.teamScreen.repeated } : {})}
                    onClick={() => props.onPick(digimon.id)}
                  />
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="muted small">{texts.ui.teamScreen.poolEmpty}</p>
        )}
      </div>
    </section>
  )
}
