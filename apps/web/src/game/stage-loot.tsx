import {
  type ReactNode,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { fieldOf, standAt } from '../battle/field'
import { ArtIcon } from '../ui'

const FLY_MS = 760
const STAGGER_MS = 70
const MOST_EACH = 3
// A counter swells for an instant as a drop lands on it.
const LAND_MS = 240
const KINDS = ['bits', 'dna'] as const
// Where each drop pops to before it flies, in stage pixels from where the enemies fell.
const POPS: [number, number][] = [
  [-20, -28],
  [16, -36],
  [2, -12],
  [-32, -6],
  [28, -16],
  [-6, -42],
]

type Point = { x: number; y: number }

interface Drop {
  id: number
  kind: (typeof KINDS)[number]
  /** Its share of what the victory paid: the counter gains it as the drop lands. */
  worth: number
  counter: Element
  from: Point
  pop: Point
  to: Point
  delay: number
}

const at = ({ x, y }: Point) => `${Math.round(x)}px ${Math.round(y)}px`

function LootDrop({ drop, onDone }: { drop: Drop; onDone: (id: number) => void }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const flight = ref.current?.animate(
      [
        { translate: at(drop.from), scale: 0.3, opacity: 0, easing: 'cubic-bezier(0.2,0.9,0.3,1)' },
        {
          translate: at(drop.pop),
          scale: 1,
          opacity: 1,
          offset: 0.3,
          easing: 'cubic-bezier(0.5,0,0.9,0.5)',
        },
        { translate: at(drop.to), scale: 0.6, opacity: 0.9 },
      ],
      { duration: FLY_MS, delay: drop.delay, fill: 'both' },
    )
    if (!flight) return
    flight.onfinish = () => {
      drop.counter.animate([{ scale: 1.35 }, { scale: 1 }], {
        duration: LAND_MS,
        easing: 'ease-out',
      })
      onDone(drop.id)
    }
    return () => flight.cancel()
  }, [drop, onDone])
  return (
    <span className="loot-drop" ref={ref}>
      <ArtIcon name={drop.kind === 'bits' ? 'bits' : 'data'} size={22} />
    </span>
  )
}

/**
 * What a victory paid, flying from where the enemies fell to the map's counters. It follows the
 * earnings the server sent: the client learns of a drop only when the farm settles. A counter
 * gains what a drop carries only as it lands, so `landed` is what the counters show meanwhile.
 */
export function useStageLoot(input: {
  map: string
  bits: number
  dna: number
  /** The stage, which holds both the field and the counters. */
  stage: RefObject<HTMLElement | null>
}): { layer: ReactNode; landed: { bits: number; dna: number } } {
  const { map, bits, dna, stage } = input
  const [drops, setDrops] = useState<Drop[]>([])
  const seen = useRef({ map, bits, dna })
  const lastId = useRef(0)
  // Before the paint, so a counter never shows a gain its drops have not carried yet.
  useLayoutEffect(() => {
    const before = seen.current
    seen.current = { map, bits, dna }
    const box = stage.current
    // Another map's earnings are not a gain, and its drops have nowhere left to land.
    if (before.map !== map) {
      setDrops((current) => (current.length ? [] : current))
      return
    }
    // A hidden tab would pile the drops up.
    if (!box || document.hidden || typeof box.animate !== 'function') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const frame = box.getBoundingClientRect()
    const field = fieldOf(frame.width, frame.height)
    const fallen = standAt(field, { side: 'enemy', slot: 1, size: 100, look: 1, idle: undefined })
    const from = { x: fallen.x, y: fallen.y - fallen.tall / 2 }
    const gained = { bits: bits - before.bits, dna: dna - before.dna }
    const fresh: Drop[] = []
    for (const kind of KINDS) {
      const counter = box.querySelector(`[data-loot="${kind}"] .art-icon`)
      if (gained[kind] <= 0 || !counter) continue
      const rect = counter.getBoundingClientRect()
      const to = {
        x: rect.left + rect.width / 2 - frame.left,
        y: rect.top + rect.height / 2 - frame.top,
      }
      const count = Math.min(MOST_EACH, gained[kind])
      const share = Math.floor(gained[kind] / count)
      for (let index = 0; index < count; index += 1) {
        const pop = POPS[fresh.length % POPS.length] ?? [0, 0]
        lastId.current += 1
        fresh.push({
          id: lastId.current,
          kind,
          // The last drop carries what the even shares leave over.
          worth: index === count - 1 ? gained[kind] - share * (count - 1) : share,
          counter,
          from,
          pop: { x: from.x + pop[0] * field.zoom, y: from.y + pop[1] * field.zoom },
          to,
          delay: fresh.length * STAGGER_MS,
        })
      }
    }
    if (fresh.length) setDrops((current) => [...current, ...fresh])
  }, [map, bits, dna, stage])
  const onDone = useCallback(
    (id: number) => setDrops((current) => current.filter((drop) => drop.id !== id)),
    [],
  )
  const flying = { bits: 0, dna: 0 }
  for (const drop of drops) flying[drop.kind] += drop.worth
  return {
    landed: { bits: bits - flying.bits, dna: dna - flying.dna },
    layer: drops.length ? (
      <div className="stage-loot" aria-hidden="true">
        {drops.map((drop) => (
          <LootDrop key={drop.id} drop={drop} onDone={onDone} />
        ))}
      </div>
    ) : null,
  }
}
