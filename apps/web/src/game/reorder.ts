/** Where an item lies along the list's axis. */
export interface Span {
  start: number
  end: number
}

/** The list with the item at `from` taken out and put back at `to`. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const item = list[from]
  if (item === undefined) return [...list]
  const next = list.filter((_, index) => index !== from)
  next.splice(to, 0, item)
  return next
}

const middle = (span: Span) => (span.start + span.end) / 2

/**
 * Where the item at `from` lands, moved by `delta`: past each item behind it whose middle its
 * trailing edge has reached, and before each item ahead of it whose middle its leading edge has
 * crossed. Edges, not its own middle, so the last place is reached even at the end of the travel.
 */
export function dropIndex(spans: readonly Span[], from: number, delta: number): number {
  const own = spans[from]
  if (!own) return from
  const lead = own.start + delta
  const trail = own.end + delta
  return spans.filter((span, index) =>
    index < from ? middle(span) < lead : index > from && middle(span) <= trail,
  ).length
}

/** How far the item at `from` travels to stand at `to` once the others close up behind it. */
export function travel(spans: readonly Span[], from: number, to: number): number {
  const [first, second] = spans
  const gap = first && second ? second.start - first.end : 0
  const size = (span: Span) => span.end - span.start + gap
  if (to > from) return spans.slice(from + 1, to + 1).reduce((sum, span) => sum + size(span), 0)
  if (to < from) return -spans.slice(to, from).reduce((sum, span) => sum + size(span), 0)
  return 0
}

/** How far an item steps aside while the one at `from` is held over `to`. */
export function shiftOf(index: number, from: number, to: number, step: number): number {
  if (from < to && index > from && index <= to) return -step
  if (to < from && index >= to && index < from) return step
  return 0
}
