import { fill, type SpriteStrip, sprites, texts, world } from '@dmi/content'
import type { Side } from '@dmi/game'
import { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react'
import { ArtIcon, formatNumber, LineArt } from '../ui'
import {
  type Closeup,
  type CloseupRow,
  closeups,
  fieldOf,
  plateLift,
  speciesLook,
  standAt,
} from './field'
import { OutcomeWord } from './OutcomeWord'
import {
  type BattleScene,
  type BossBill,
  type BossSpoils,
  refKey,
  type SceneFighter,
} from './scene'
import { outroAt, showAt } from './show'
import {
  BURST_MS,
  castOrder,
  energyAt,
  energySparks,
  GAIN_MS,
  markedIn,
  SPARK_MS,
  sequenceAt,
} from './staging'

const SIDES = ['enemy', 'ally'] as const
const SEGMENTS = 10
const SPARKS = 24
const SPARK_TAIL = 4
const CALLOUTS = 4
// A skill's name stays up at least this long, however short its window.
const CALLOUT_MS = 800
// The bands' slant and the close-ups' share of them, as the stylesheet cuts them.
const SLANT = 0.09
const FACES = 0.58
// A band's coloured rim, which its close-ups stand inside of, and what the gold seam takes of the
// team's band under its upper edge, as a share of the stage's height.
const BAND_RIM = 3
const SEAM_CLEAR = 0.045
// The spoils count up one after the other once the result has landed.
const SPOILS_AT_MS = 760
const SPOIL_STAGGER_MS = 110
const SPOIL_COUNT_MS = 500

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function flag(element: HTMLElement, name: string, value: string | null) {
  if (value === null) delete element.dataset[name]
  else if (element.dataset[name] !== value) element.dataset[name] = value
}

// A still frame cut into a square: `focus` is the point of the art's height the square centres on.
function Face(props: { strip: SpriteStrip | undefined; zoom: number; focus: number }) {
  const { strip, zoom, focus } = props
  if (!strip) return null
  const unit = zoom / Math.max(strip.frameWidth, strip.frameHeight)
  const wide = strip.frameWidth * unit
  const tall = strip.frameHeight * unit
  const style: CSSProperties = {
    left: `${(0.5 - wide / 2) * 100}%`,
    top: `${(0.5 - tall * focus) * 100}%`,
    width: `${wide * 100}%`,
    height: `${tall * 100}%`,
    backgroundImage: `url("${strip.file}")`,
    backgroundSize: `${strip.frames * 100}% 100%`,
  }
  return <span className="boss-cut" style={style} />
}

const faceOf = (species: string) => sprites.species[species]?.se.idle

// A team's row in its band of the cut, from who fights in it.
const rowOf = (
  fighters: readonly SceneFighter[],
  place: Pick<CloseupRow, 'band' | 'box' | 'flip' | 'edges'>,
): CloseupRow => ({
  ...place,
  figures: fighters.map(({ species, size }) => {
    const strip = faceOf(species)
    return strip && { strip, size, look: speciesLook(species), body: sprites.bodies[species] }
  }),
})

// One team's close-ups in their band, idling; `flip` turns them to face left.
function Closeups(props: {
  species: readonly string[]
  placed: readonly (Closeup | null)[]
  box: { left: number; width: number }
  flip: boolean
}) {
  const { species, placed, box, flip } = props
  const strips = species.map(faceOf)
  return (
    <div className="boss-faces" style={{ left: box.left, width: box.width }}>
      {strips.map((strip, index) => {
        const at = placed[index]
        if (!strip || !at) return null
        const width = Math.round(strip.frameWidth * at.scale)
        const height = Math.round(strip.frameHeight * at.scale)
        const style = {
          left: Math.round(at.left),
          top: Math.round(at.top),
          width,
          height,
          backgroundImage: `url("${strip.file}")`,
          backgroundSize: `${width * strip.frames}px ${height}px`,
          '--strip-end': `-${width * strip.frames}px`,
          '--strip-steps': strip.frames,
          '--strip-ms': `${Math.round((strip.frames / strip.fps) * 1000)}ms`,
        } as CSSProperties
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: a team may field the same species twice.
            key={index}
            className={`sprite sprite-idle boss-face${flip ? ' boss-face-flip' : ''}`}
            style={style}
          />
        )
      })}
    </div>
  )
}

// The bits a victory throws, each on its own way out.
const BITS = Array.from({ length: 16 }, (_, index) => {
  const angle = (index / 16) * Math.PI * 2 + (index % 3) * 0.2
  const reach = 90 + ((index * 37) % 70)
  return {
    '--x': `${Math.round(Math.cos(angle) * reach)}px`,
    '--y': `${Math.round(Math.sin(angle) * reach * 0.7 + 40)}px`,
    '--r': `${(index % 2 ? 1 : -1) * (120 + index * 20)}deg`,
    '--s': `${5 + (index % 3) * 2}px`,
    '--c': ['#59d0ff', '#bfeeff', '#ffd23f', '#fff'][index % 4],
  } as CSSProperties
})

function spoilsOf(spoils: BossSpoils) {
  const words = texts.ui.battle.spoils
  return [
    ...(spoils.bits > 0
      ? [
          {
            key: 'bits',
            art: <ArtIcon name="bits" size={34} />,
            amount: spoils.bits,
            label: words.bits,
          },
        ]
      : []),
    ...Object.entries(spoils.dna)
      .filter(([, amount]) => amount > 0)
      .map(([line, amount]) => ({
        key: `dna-${line}`,
        art: <LineArt kind="dna" line={line} size={34} />,
        amount,
        label: fill(words.dna, { species: texts.species[line] ?? line }),
      })),
    ...(spoils.tickets > 0
      ? [
          {
            key: 'tickets',
            art: <ArtIcon name="ticket" size={34} />,
            amount: spoils.tickets,
            label: spoils.tickets === 1 ? words.ticket : words.tickets,
          },
        ]
      : []),
    ...spoils.eggs.map(({ line }, index) => ({
      key: `egg-${index}`,
      art: <LineArt kind="eggs" line={line} size={34} />,
      amount: 1,
      label: words.egg,
    })),
  ]
}

/**
 * What surrounds a boss fight on the stage: the VS cut before it, both sides' energy plates with
 * the skill sequence during it, and the outcome after a farm boss. It reads the scene's log on the
 * server clock, like the canvas under it. The plates rest at the stage's bottom, in the band the
 * field keeps clear of the fight; the outcome's band crosses the stage over the fight, which stays
 * in sight under it, and what the boss paid takes the plates' place.
 */
export function BossShow(props: { scene: BattleScene; serverNow: () => number; bill: BossBill }) {
  const { scene, serverNow } = props
  const { spoils, title, team } = props.bill
  const root = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = root.current
    if (!element) return
    const measure = () =>
      setSize((current) => {
        const width = Math.round(element.clientWidth)
        const height = Math.round(element.clientHeight)
        return current.width === width && current.height === height ? current : { width, height }
      })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Everything the frames read from the scene, worked out once.
  const model = useMemo(() => {
    const fighters = [
      ...scene.allies.map((each, index) => ({ ...each, side: 'ally' as const, slot: index + 1 })),
      ...scene.enemies.map((each, index) => ({ ...each, side: 'enemy' as const, slot: index + 1 })),
    ].map((fighter) => {
      const set = sprites.species[fighter.species]
      return {
        key: refKey(fighter),
        side: fighter.side,
        slot: fighter.slot,
        size: fighter.size,
        look: speciesLook(fighter.species),
        name: texts.species[fighter.species] ?? fighter.species,
        skill: texts.skills[fighter.species] ?? '',
        affinity: world.species[fighter.species]?.affinity ?? 'free',
        idle: set?.[fighter.side === 'ally' ? 'nw' : 'se'].idle,
        face: set?.se.idle,
      }
    })
    const byKey = new Map(fighters.map((fighter) => [fighter.key, fighter]))
    const order = (side: Side) => {
      const count = side === 'ally' ? scene.allies.length : scene.enemies.length
      return castOrder(scene.log, side, count).flatMap((slot) => {
        const fighter = byKey.get(refKey({ side, slot }))
        return fighter ? [fighter] : []
      })
    }
    const defeats = new Map<string, number>()
    for (const event of scene.log.events) {
      if (event.kind === 'defeat') defeats.set(refKey(event.fighter), event.atMs)
    }
    // A skill a stun cut as it began never shows its name.
    const casts = scene.log.events.flatMap((event) => {
      if (event.kind !== 'skillStart') return []
      const key = refKey(event.fighter)
      const cut = scene.log.events.some(
        (other) =>
          other.kind === 'interrupt' && other.atMs === event.atMs && refKey(other.fighter) === key,
      )
      return cut
        ? []
        : [{ key, atMs: event.atMs, until: Math.max(event.endsAtMs, event.atMs + CALLOUT_MS) }]
    })
    return {
      byKey,
      order: { ally: order('ally'), enemy: order('enemy') },
      defeats,
      casts,
      sparks: energySparks(scene.log),
      marked: new Set(markedIn(scene.log).map(refKey)),
    }
  }, [scene])

  useEffect(() => {
    const element = root.current
    if (!element) return
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const plates = Object.fromEntries(
      SIDES.map((side) => {
        const plate = element.querySelector<HTMLElement>(`.boss-plate-${side}`)
        return [
          side,
          plate && {
            plate,
            meter: plate.querySelector<HTMLElement>('.boss-meter'),
            cells: [...plate.querySelectorAll<HTMLElement>('.boss-segment')],
            flash: plate.querySelector<HTMLElement>('.boss-flash'),
            number: plate.querySelector<HTMLElement>('.boss-readout b'),
            skill: plate.querySelector<HTMLElement>('.boss-skill'),
            chips: [...plate.querySelectorAll<HTMLElement>('.boss-chip')],
          },
        ]
      }),
    )
    const sparkNodes = [...element.querySelectorAll<HTMLElement>('.boss-spark')]
    const calloutNodes = [...element.querySelectorAll<HTMLElement>('.boss-callout')]
    let frame = 0

    const draw = () => {
      frame = requestAnimationFrame(draw)
      const now = serverNow()
      const phase = showAt(scene, now)
      flag(element, 'mood', phase.mood)
      flag(element, 'hud', phase.hud ? 'on' : null)
      flag(element, 'vs', phase.vs)
      flag(element, 'outro', phase.outro)

      const box = element.getBoundingClientRect()
      if (!box.width || !box.height) return

      const sinceStart = now - scene.startsAt
      const battleTime = Math.max(0, sinceStart)
      const field = fieldOf(box.width, box.height)
      const heads: Partial<Record<Side, (value: number) => { x: number; y: number }>> = {}

      for (const side of SIDES) {
        const view = plates[side]
        if (!view?.meter) continue
        const energy = energyAt({ log: scene.log, side, atMs: battleTime })
        // A full bar flares and drains before the next basics fill it again.
        const burst = energy.burstAge === null ? 0 : 1 - energy.burstAge / BURST_MS
        const shown = Math.max(energy.value, burst > 0 ? 1000 * burst ** 2 : 0)
        const share = clamp(shown / 1000, 0, 1)
        view.cells.forEach((cell, index) => {
          const filled = clamp(share * SEGMENTS - index, 0, 1)
          cell.style.setProperty('--fill', filled.toFixed(3))
          const from = energy.gain ? clamp(energy.gain.from / 100 - index, 0, 1) : 1
          const gain = energy.gain && filled > from ? 1 - energy.gain.age / GAIN_MS : 0
          cell.style.setProperty('--gain', gain.toFixed(2))
        })
        if (view.flash) view.flash.style.opacity = burst > 0 ? String(burst ** 1.5) : '0'
        if (view.number) {
          const text = String(Math.min(100, Math.floor(shown / 10)))
          if (view.number.textContent !== text) view.number.textContent = text
          const pop = energy.gain && !still ? 1 + 0.28 * Math.max(0, 1 - energy.gain.age / 200) : 1
          view.number.style.transform = `scale(${pop})`
        }
        view.plate.classList.toggle('is-near', energy.value >= 800)

        const run = sinceStart < 0 ? null : sequenceAt({ log: scene.log, side, atMs: battleTime })
        view.plate.classList.toggle('is-casting', run !== null)
        const casting = run?.findLast((cast) => battleTime >= cast.atMs)
        if (casting && view.skill) {
          const name = model.byKey.get(refKey(casting.fighter))?.skill ?? ''
          if (view.skill.textContent !== name) view.skill.textContent = name
        }
        for (const chip of view.chips) {
          const key = chip.dataset.key ?? ''
          const fallenAt = model.defeats.get(key)
          const cast = run?.find((each) => refKey(each.fighter) === key)
          flag(
            chip,
            'state',
            fallenAt !== undefined && battleTime >= fallenAt
              ? 'fallen'
              : !run
                ? 'ready'
                : !cast || battleTime < cast.atMs
                  ? 'waiting'
                  : battleTime < cast.endsAtMs
                    ? 'casting'
                    : 'done',
          )
        }

        const meter = view.meter.getBoundingClientRect()
        heads[side] = (value) => {
          const part = clamp(value / 1000, 0, 1) * meter.width
          return {
            x: (side === 'ally' ? meter.right - part : meter.left + part) - box.left,
            y: meter.top + meter.height / 2 - box.top,
          }
        }
      }
      const standOf = (key: string) => {
        const fighter = model.byKey.get(key)
        return fighter ? standAt(field, fighter) : undefined
      }

      let spark = 0
      if (!still && sinceStart >= 0) {
        for (const each of model.sparks) {
          const age = battleTime - (each.landsAt - SPARK_MS)
          if (age < 0 || age > SPARK_MS) continue
          const stand = standOf(refKey(each.source))
          const to = heads[each.side]?.(each.to)
          if (!stand || !to) continue
          const from = { x: stand.x, y: stand.y - stand.tall * 0.5 }
          const lift = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 40 * field.zoom }
          for (let tail = 0; tail < SPARK_TAIL; tail++) {
            const node = sparkNodes[spark]
            if (!node) break
            spark += 1
            const t = clamp(age / SPARK_MS - tail * 0.07, 0, 1) ** 1.6
            const x = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * lift.x + t ** 2 * to.x
            const y = (1 - t) ** 2 * from.y + 2 * (1 - t) * t * lift.y + t ** 2 * to.y
            flag(node, 'side', each.side)
            node.style.display = ''
            node.style.transform = `translate(${x}px, ${y}px) scale(${1.3 - tail * 0.25})`
            node.style.opacity = String(1 - tail * 0.22)
          }
        }
      }
      for (let index = spark; index < sparkNodes.length; index++) {
        const node = sparkNodes[index]
        if (node && node.style.display !== 'none') node.style.display = 'none'
      }

      let callout = 0
      for (const cast of model.casts) {
        if (sinceStart < cast.atMs || sinceStart >= cast.until) continue
        const fighter = model.byKey.get(cast.key)
        const stand = standOf(cast.key)
        const node = calloutNodes[callout]
        if (!fighter || !stand || !node) continue
        callout += 1
        const age = sinceStart - cast.atMs
        if (node.textContent !== fighter.skill) node.textContent = fighter.skill
        flag(node, 'side', fighter.side)
        const nameTop =
          stand.y +
          Math.max(
            -plateLift(field, { tall: stand.tall, effects: model.marked.has(cast.key) }),
            field.plateMin - stand.y,
          )
        const pop = still ? 1 : 0.7 + 0.3 * Math.min(1, age / 140) ** 0.5
        node.style.display = ''
        node.style.opacity = String(Math.min(1, age / 100, (cast.until - sinceStart) / 150))
        node.style.transform = `translate(${clamp(stand.x, 70, box.width - 70)}px, ${
          nameTop - 22 * field.labelScale
        }px) translate(-50%, -100%) scale(${pop})`
      }
      for (let index = callout; index < calloutNodes.length; index++) {
        const node = calloutNodes[index]
        if (node && node.style.display !== 'none') node.style.display = 'none'
      }

      if (phase.outro) {
        const outroTime = now - outroAt(scene)
        for (const amount of element.querySelectorAll<HTMLElement>('[data-amount]')) {
          const index = Number(amount.dataset.index)
          const t = still
            ? 1
            : clamp((outroTime - SPOILS_AT_MS - index * SPOIL_STAGGER_MS) / SPOIL_COUNT_MS, 0, 1)
          const text = formatNumber(Number(amount.dataset.amount) * (1 - (1 - t) ** 3))
          if (amount.textContent !== text) amount.textContent = text
        }
      }
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [scene, model, serverNow])

  const { width, height } = size
  const slant = width * SLANT
  const bossSpecies = scene.enemies.map(({ species }) => species)
  const teamSpecies = scene.allies.map(({ species }) => species)
  const names = (species: readonly string[]) =>
    species.map((id) => texts.species[id] ?? id).join(' · ')
  // The two bands of the cut, in their own pixels: the boss's lower edge rises to the right, and
  // the team's upper edge with it, the gold seam a little inside.
  const bossTall = height * 0.36
  const teamTall = height * 0.36 + slant
  const [bossFaces = [], teamFaces = []] =
    scene.staging?.introAt != null && width > 0
      ? closeups([
          rowOf(scene.enemies, {
            band: { width, height: bossTall },
            box: { left: 0, width: width * FACES },
            flip: false,
            edges: (x) => ({ ceiling: 0, floor: bossTall - BAND_RIM - slant * (x / width) }),
          }),
          rowOf(scene.allies, {
            band: { width, height: teamTall },
            box: { left: width * (1 - FACES), width: width * FACES },
            flip: true,
            edges: (x) => ({
              ceiling: slant * (1 - x / width) + height * SEAM_CLEAR,
              floor: teamTall - BAND_RIM - 2,
            }),
          }),
        ])
      : []
  const { outcome } = scene.log
  const won = outcome === 'victory'
  const paid = won && spoils ? spoilsOf(spoils) : []

  return (
    <div className="boss-show" ref={root} data-outcome={outcome}>
      <div className="boss-hud" aria-hidden="true">
        {SIDES.map((side) => {
          const order = (
            <div className="boss-order" key="order">
              {side === 'ally' ? <span className="boss-skill" /> : null}
              <div className="boss-chips">
                {model.order[side].map((fighter, index) => (
                  <span
                    className="boss-chip"
                    key={fighter.key}
                    data-key={fighter.key}
                    data-affinity={fighter.affinity}
                  >
                    <Face strip={fighter.face} zoom={1.5} focus={0.42} />
                    <b>{index + 1}</b>
                  </span>
                ))}
              </div>
              {side === 'enemy' ? <span className="boss-skill" /> : null}
            </div>
          )
          const meter = (
            <div className="boss-meter" key="meter">
              <div className="boss-segments">
                {Array.from({ length: SEGMENTS }, (_, index) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: the segments never reorder.
                  <span className="boss-segment" key={index}>
                    <i />
                    <u />
                  </span>
                ))}
              </div>
              <div className="boss-flash" />
            </div>
          )
          const readout = (
            <div className="boss-readout numeric" key="readout">
              <b>0</b>
            </div>
          )
          return (
            <div className={`boss-plate boss-plate-${side}`} key={side}>
              {side === 'enemy' ? [order, meter, readout] : [readout, meter, order]}
            </div>
          )
        })}
      </div>
      <div className="boss-callouts" aria-hidden="true">
        {Array.from({ length: CALLOUTS }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a pool of nodes the frames hand out.
          <span className="boss-callout" key={index} style={{ display: 'none' }} />
        ))}
      </div>
      <div className="boss-sparks" aria-hidden="true">
        {Array.from({ length: SPARKS }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a pool of nodes the frames hand out.
          <i className="boss-spark" key={index} style={{ display: 'none' }} />
        ))}
      </div>

      {scene.staging?.introAt != null && width > 0 ? (
        <div className="boss-vs" aria-hidden="true">
          <div className="boss-band boss-band-boss">
            <div className="boss-lines" />
            <Closeups
              species={bossSpecies}
              placed={bossFaces}
              box={{ left: 0, width: width * FACES }}
              flip={false}
            />
            <div className="boss-text">
              <strong>{title}</strong>
              <span>{names(bossSpecies)}</span>
            </div>
          </div>
          <div className="boss-band boss-band-team">
            <div className="boss-lines" />
            <div className="boss-text">
              <strong>{team.name}</strong>
              <span>{names(teamSpecies)}</span>
              <span className="boss-tamer">
                <i className="boss-tamer-face">
                  <Face strip={sprites.tamers[team.tamer]?.idle} zoom={1.5} focus={0.3} />
                </i>
                {team.tamerName}
              </span>
            </div>
            <Closeups
              species={teamSpecies}
              placed={teamFaces}
              box={{ left: width * (1 - FACES), width: width * FACES }}
              flip
            />
          </div>
          <div className="boss-seam" />
          <div className="boss-mark">
            <span>{texts.ui.battle.versus}</span>
          </div>
          <div className="boss-white" />
        </div>
      ) : null}

      {scene.staging?.outro && width > 0 ? (
        <div className="boss-outro">
          {won ? <div className="boss-rays" aria-hidden="true" /> : null}
          {outcome === 'impasse' ? null : (
            <div className="boss-band-edge" aria-hidden="true">
              <div className="boss-band boss-band-win">
                <div className="boss-lines" />
              </div>
            </div>
          )}
          <div className="boss-title">
            {outcome === 'impasse' ? null : (
              <span className="boss-kicker">{texts.ui.battle.kicker[outcome]}</span>
            )}
            <OutcomeWord outcome={outcome} text={texts.ui.battle[outcome]} />
          </div>
          {won ? (
            <div className="boss-bits" aria-hidden="true">
              {BITS.map((style, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: the bits never reorder.
                <i className="boss-bit" key={index} style={style} />
              ))}
            </div>
          ) : null}
          {paid.length ? (
            <ul className="boss-spoils">
              {paid.map((spoil, index) => (
                <li key={spoil.key} style={{ '--i': index } as CSSProperties}>
                  {spoil.art}
                  <span className="boss-spoil-amount numeric" aria-hidden="true">
                    +
                    <span data-amount={spoil.amount} data-index={index}>
                      {formatNumber(spoil.amount)}
                    </span>
                  </span>
                  <span className="visually-hidden">+{formatNumber(spoil.amount)}</span>
                  <small>{spoil.label}</small>
                </li>
              ))}
            </ul>
          ) : null}
          {outcome === 'defeat' ? <p className="boss-hint">{texts.ui.battle.defeatHint}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
