import type { HubWalkerArt, SpriteStrip } from '@dmi/content'
import { Container, Graphics, Sprite, Text, type TextStyleOptions, Texture } from 'pixi.js'
import { type Field, tamerStand } from './field'
import { ground, hopAt, show } from './figure'
import { FONT } from './plates'
import { ORDER_MS } from './staging'

/**
 * The facing of a Hub walker's strips that shows its back, up-left: the way the team's own backs
 * turn in battle (the facings run clockwise from east).
 */
export const TAMER_FACING = 5

const GOLD = 0xffd23f
const INK = 0x0b1118
const PAPER = 0xfffdf5
// The player's name in gold and no bar under it: nobody reads the Tamer as a fourth fighter.
const NAME_STYLE: TextStyleOptions = {
  fontFamily: FONT,
  fontSize: 13,
  fontWeight: '700',
  fill: GOLD,
  stroke: { color: INK, width: 3 },
  letterSpacing: 0.3,
}
const CALL_STYLE: TextStyleOptions = {
  fontFamily: FONT,
  fontSize: 15,
  fontWeight: '800',
  fill: INK,
  letterSpacing: 0.3,
}
// In label pixels: the name over the head, and the balloon's padding, corner and tail.
const NAME_OVER = 4
const CALL = { padX: 9, padY: 3, round: 9, tail: 7, over: 3 }
const CALL_IN_MS = 120
const CALL_OUT_MS = 200
const EDGE_PX = 4
// Art pixels a millisecond: a little faster than a hop's own way down.
const HOP_FALL = 0.14

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** What the Tamer does in one frame. */
export interface TamerFrame {
  field: Field
  now: number
  /** The player's name, over its head. */
  name: string
  /** How far behind its spot it trails on the walk, in map pixels. */
  trail: { x: number; y: number }
  running: boolean
  /** Milliseconds into its hops after a win; negative while it stands. */
  cheering: number
  /** The Digimon it calls by name. */
  order: { name: string; age: number } | null
  /** How much of it shows through a boss fight's VS cut, from 0 to 1. */
  unveiled: number
}

/**
 * The Tamer on the field: behind its team, following it on the walk, calling its Digimon and
 * cheering a win. It is staging only: no HP, never a target, nothing of the battle depends on it.
 */
export interface TamerFigure {
  /** Goes among the fighters, where its feet sort it. */
  root: Container
  /** Goes over the fighters: its name and the balloon of a call. */
  over: Container
  draw(frame: TamerFrame): void
}

export function createTamer(input: {
  art: HubWalkerArt
  strip: SpriteStrip
  frames: readonly Texture[]
  /** The soft disc every figure's contact patch is cut from. */
  glow: Texture
}): TamerFigure {
  const { art, strip, frames } = input
  const root = new Container()
  const contact = new Sprite(input.glow)
  contact.anchor.set(0.5)
  contact.tint = 0x000000
  const body = new Sprite(frames[0] ?? Texture.EMPTY)
  const shadow = new Sprite(body.texture)
  shadow.tint = 0x000000
  root.addChild(contact, shadow, body)

  const name = new Text({ text: '', style: NAME_STYLE })
  name.anchor.set(0.5, 1)
  const balloon = new Container()
  const back = new Graphics()
  const word = new Text({ text: '', style: CALL_STYLE })
  word.anchor.set(0.5)
  balloon.addChild(back, word)
  balloon.visible = false
  const over = new Container()
  over.addChild(name, balloon)
  let lift = 0
  let drawnAt = 0

  return {
    root,
    over,
    draw({ field, now, trail, running, cheering, order, unveiled, ...frame }) {
      const { zoom, labelScale } = field
      const stand = tamerStand(field, strip)
      // The trail never takes it out by the edge it stands next to.
      const x = Math.min(stand.x + trail.x * zoom, field.width - stand.wide / 2)
      const y = stand.y + trail.y * zoom
      root.position.set(x, y)
      // Odd, as the fighters: on one line with a map object it stands in front.
      root.zIndex = Math.round(y) * 2 + 1
      root.alpha = unveiled

      const run = running ? art.run : art.idle
      const texture = frames[run.first + (Math.floor((now / 1000) * run.fps) % run.count)]
      if (texture) {
        const shown = { strip, texture }
        show(body, shown, stand.artScale)
        ground({ body, shadow, contact }, shown, stand.artScale, stand.tall, 1)
      }
      // A hop the walk cuts short comes down instead of snapping to the ground.
      lift = Math.max(running ? 0 : hopAt(cheering), lift - (now - drawnAt) * HOP_FALL)
      drawnAt = now
      body.y = -lift * zoom

      if (name.text !== frame.name) name.text = frame.name
      name.scale.set(labelScale)
      name.alpha = unveiled
      const head = y - stand.tall - NAME_OVER * labelScale
      const half = name.width / 2 + EDGE_PX
      name.position.set(clamp(x, half, Math.max(half, field.width - half)), head)

      balloon.visible = order !== null && unveiled > 0
      if (order) {
        const text = `${order.name}!`
        if (word.text !== text) word.text = text
        const wide = word.width + CALL.padX * 2
        const tall = word.height + CALL.padY * 2
        const pop = labelScale * (0.6 + 0.4 * Math.min(1, order.age / CALL_IN_MS))
        const reach = (wide / 2) * pop + EDGE_PX
        const centre = clamp(x, reach, Math.max(reach, field.width - reach))
        // The tail keeps pointing at the Tamer when the stage's edge pushes the balloon aside.
        const tip = clamp(Math.round((x - centre) / pop), -wide / 2 + 12, wide / 2 - 12)
        const drawn = `${text}|${tip}`
        if (balloon.label !== drawn) {
          balloon.label = drawn
          const base = -CALL.tail
          back
            .clear()
            .roundRect(-wide / 2, base - tall, wide, tall, CALL.round)
            .fill({ color: PAPER })
            .stroke({ color: INK, width: 2 })
            .poly([tip - 6, base - 1, tip + 6, base - 1, tip, 0])
            .fill({ color: PAPER })
            .stroke({ color: INK, width: 2 })
            // Over the seam, so the tail opens into the balloon.
            .rect(tip - 4.5, base - 2.5, 9, 3)
            .fill({ color: PAPER })
          word.position.set(0, base - tall / 2)
        }
        balloon.scale.set(pop)
        balloon.alpha = unveiled * Math.min(1, (ORDER_MS - order.age) / CALL_OUT_MS)
        balloon.position.set(centre, head - (name.height + CALL.over * labelScale))
      }
    },
  }
}
