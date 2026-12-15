import { type StatusGlyph, statusArt, statusSheet } from '@dmi/content'
import {
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  type TextStyleOptions,
  Texture,
} from 'pixi.js'
import { PLATE_BAR as BAR } from './field'
import type { Mark, StagedFighter } from './staging'

/** The face of every text the canvas draws. */
export const FONT = 'Saira Condensed'

// In label pixels, which the plate's own scale turns into stage pixels.
const CHIP = { size: 18, gap: 2, rim: 1.5, under: 3, glyph: 13 }
// Five chips are as wide as a plate may grow without running into its neighbour's.
const MOST_CHIPS = 5
const INK = 0x0b1118
// The table's dark well, under every bar the canvas draws.
const TRACK = 0x141c26
const HP = { ally: 0x4fd98a, enemy: 0xf2c230, low: 0xff5f6d }
const LOW_HP = 0.3
const SHIELD = { rim: 0x7cc4ff, fill: 0x6db8ff, stripe: 0xbfe3ff }
// The frame says whether an effect helps or hinders its carrier; an immunity is neither.
const TONE = { help: 0x4aa3ff, harm: 0xff5f6d, immune: 0xf4f1e8 }
const NAME_STYLE: TextStyleOptions = {
  fontFamily: FONT,
  fontSize: 14,
  fontWeight: '700',
  fill: 0xffffff,
  stroke: { color: INK, width: 3 },
  letterSpacing: 0.3,
}
const LEVEL_STYLE: TextStyleOptions = { ...NAME_STYLE, fontSize: 11, fill: 0xf7d35e }

const share = (value: number) => Math.min(1, Math.max(0, value))

function toneOf(kind: Mark['kind']): number {
  switch (kind) {
    case 'buff':
    case 'shield':
    case 'hot':
    case 'conversion':
      return TONE.help
    case 'debuff':
    case 'control':
    case 'dot':
    case 'bleed':
    case 'taunt':
      return TONE.harm
    case 'immunity':
      return TONE.immune
    default: {
      const _exhaustive: never = kind
      return _exhaustive
    }
  }
}

// A buff and a debuff show the property they change; the lock stands for any immunity.
function glyphOf(mark: Mark): StatusGlyph {
  return mark.kind === 'buff' || mark.kind === 'debuff' ? mark.property : mark.kind
}

/** The status glyphs by id, cut from their sheet. They live as long as the page. */
export async function loadStatusGlyphs(): Promise<ReadonlyMap<string, Texture>> {
  const sheet = await Assets.load<Texture>(statusSheet.file)
  const { cell } = statusSheet
  return new Map(
    Object.keys(statusArt).map((id, index) => [
      id,
      new Texture({ source: sheet.source, frame: new Rectangle(index * cell, 0, cell, cell) }),
    ]),
  )
}

/** A fighter's name, HP bar and running effects, floating over it. */
export interface Plate {
  /** For the overlay: its origin is the top centre of the bar, and its scale the labels'. */
  view: Container
  /** How wide its row of text is, in label pixels. */
  wide: number
  draw(fighter: Pick<StagedFighter, 'hp' | 'maxHp' | 'trailHp' | 'shield' | 'marks'>): void
}

export function createPlate(input: {
  name: string
  /** Shown before the name, for an enemy whose level the stage announces. */
  level: string | null
  ally: boolean
  glyphs: ReadonlyMap<string, Texture> | null
}): Plate {
  const { ally, glyphs } = input
  const view = new Container()
  const bar = new Graphics()
  // Over the glyphs: the arrow of a stat and the time each effect has left.
  const over = new Graphics()
  const icons = Array.from({ length: MOST_CHIPS }, () => {
    const icon = new Sprite(Texture.EMPTY)
    icon.scale.set(CHIP.glyph / statusSheet.cell)
    icon.visible = false
    return icon
  })
  const name = new Text({ text: input.name, style: NAME_STYLE })
  const level = input.level ? new Text({ text: input.level, style: LEVEL_STYLE }) : null
  const gap = level ? 4 : 0
  const wide = (level?.width ?? 0) + gap + name.width
  const start = -wide / 2
  level?.anchor.set(0, 1)
  level?.position.set(start, -1)
  name.anchor.set(0, 1)
  name.position.set(start + (level?.width ?? 0) + gap, -1)
  view.addChild(bar, ...icons, over, name)
  if (level) view.addChild(level)

  return {
    view,
    wide,
    draw({ hp, maxHp, trailHp, shield, marks }) {
      const ratio = maxHp > 0 ? share(hp / maxHp) : 0
      const trail = maxHp > 0 ? share(trailHp / maxHp) : 0
      const guard = maxHp > 0 ? share(shield / maxHp) : 0
      const left = -BAR.wide / 2
      const round = BAR.tall / 2
      bar.clear()
      over.clear()
      bar
        .roundRect(left - 1, -1, BAR.wide + 2, BAR.tall + 2, round + 1)
        .fill(guard > 0 ? { color: SHIELD.rim } : { color: 0xffffff, alpha: 0.22 })
      bar.roundRect(left, 0, BAR.wide, BAR.tall, round).fill({ color: TRACK })
      if (trail > ratio) {
        bar
          .roundRect(left, 0, BAR.wide * trail, BAR.tall, round)
          .fill({ color: 0xfff1c9, alpha: 0.85 })
      }
      if (ratio > 0) {
        const wide = Math.max(3, BAR.wide * ratio)
        bar
          .roundRect(left, 0, wide, BAR.tall, round)
          .fill({ color: ratio < LOW_HP ? HP.low : ally ? HP.ally : HP.enemy })
        if (wide > 6) {
          bar.roundRect(left + 1.5, 1.5, wide - 3, 2, 1).fill({ color: 0xffffff, alpha: 0.3 })
        }
      }
      // The shield lies striped past the HP it guards, or over the end of a full bar.
      if (guard > 0) {
        const wide = Math.max(4, BAR.wide * guard)
        const from = left + Math.min(BAR.wide * ratio, BAR.wide - wide)
        const hold = (x: number) => Math.min(from + wide - 1, Math.max(from + 1, x))
        bar.roundRect(from, 0, wide, BAR.tall, round).fill({ color: SHIELD.fill })
        for (let x = from - 2; x < from + wide; x += 4) {
          if (hold(x + 5) - hold(x) < 1) continue
          bar
            .poly([
              hold(x),
              BAR.tall - 1,
              hold(x + 2),
              BAR.tall - 1,
              hold(x + 5),
              1,
              hold(x + 3),
              1,
            ])
            .fill({ color: SHIELD.stripe })
        }
      }
      for (const quarter of [0.25, 0.5, 0.75]) {
        bar.rect(left + BAR.wide * quarter - 0.5, 0, 1, BAR.tall).fill({ color: INK, alpha: 0.55 })
      }

      const shown = marks.slice(0, MOST_CHIPS)
      const row = shown.length * CHIP.size + (shown.length - 1) * CHIP.gap
      const top = BAR.tall + CHIP.under
      const inner = CHIP.size - CHIP.rim * 2
      icons.forEach((icon, index) => {
        const mark = shown[index]
        icon.visible = false
        if (!mark) return
        const x = -row / 2 + index * (CHIP.size + CHIP.gap)
        const color = toneOf(mark.kind)
        bar.roundRect(x, top, CHIP.size, CHIP.size, 4).fill({ color })
        bar.roundRect(x + CHIP.rim, top + CHIP.rim, inner, inner, 2.5).fill({ color: INK })
        const glyph = glyphs?.get(glyphOf(mark))
        if (glyph) {
          icon.texture = glyph
          icon.position.set(x + CHIP.rim + 1, top + CHIP.rim + 0.5)
          icon.visible = true
        }
        over
          .rect(x + CHIP.rim, top + CHIP.size - CHIP.rim - 2, inner * share(mark.left), 2)
          .fill({ color })
        if (mark.kind !== 'buff' && mark.kind !== 'debuff') return
        // A stat going up or down, in the chip's corner.
        const right = x + CHIP.size - CHIP.rim - 1
        const high = top + CHIP.rim + 1
        const [base, tip] = mark.kind === 'buff' ? [high + 4, high] : [high, high + 4]
        over
          .poly([right - 5, base, right, base, right - 2.5, tip])
          .fill({ color })
          .stroke({ color: INK, width: 1 })
      })
    },
  }
}
