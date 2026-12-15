import type { MapArt } from '@dmi/content'
import { type Container, Sprite, Texture } from 'pixi.js'
import type { Field } from './field'

type Air = MapArt['air']

// What each kind of air leaves on the stage: the dust a step or a blow raises, and the tint of the
// cloud shadows crossing the ground (none under a cave's roof).
const TONES: Record<Air, { dust: number; shade: number | null }> = {
  leaves: { dust: 0xe4ecc0, shade: 0x08180a },
  mist: { dust: 0xeadcc0, shade: 0x1e1a28 },
  snow: { dust: 0xffffff, shade: 0x0e2046 },
  motes: { dust: 0xb9a58a, shade: null },
}
const LEAF_TONES = [0x8fbf3a, 0xc9d24a, 0x6aa62e, 0xe3c24b]

const DUST_SPRITES = 32
const AIR_SPRITES = 56
const SHADES = 3
const SHADE_ALPHA = 0.25
// A blow's dust and a step's dust, from birth to gone.
const IMPACT_DUST_MS = 480
const STEP_DUST_MS = 520
const STEP_EVERY_MS = 210
// One battle's walk on the stage, in art pixels: what the ground carries a step's dust back by.
const WALK_STEP = { x: 150, y: 75 }
// The cloud shadows' field, far wider than the stage, in art pixels.
const SHADE_SPAN = { x: 2100, y: 1500 }

type Mote =
  | { kind: 'leaf'; tone: number }
  | { kind: 'mote' }
  | { kind: 'mist' }
  | { kind: 'streak' }
  | { kind: 'snow' }
  | { kind: 'glint' }

type Drift = Mote & {
  // Where it starts, as a share of the stage, and its own wind in pixels a second.
  x: number
  y: number
  vx: number
  vy: number
  size: number
  phase: number
}

// A number in [0, 1) from a seed, the same sequence every time.
function sequence(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = state
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

function driftsOf(air: Air): Drift[] {
  const draw = sequence(air.length * 97 + 5)
  const many = (count: number, make: () => Drift) => Array.from({ length: count }, make)
  if (air === 'leaves') {
    return [
      ...many(12, () => ({
        kind: 'leaf' as const,
        x: draw(),
        y: draw(),
        vx: -10 - draw() * 16,
        vy: 16 + draw() * 18,
        size: 3.2 + draw() * 2.6,
        tone: LEAF_TONES[Math.floor(draw() * LEAF_TONES.length)] ?? 0x8fbf3a,
        phase: draw() * 6,
      })),
      ...many(9, () => ({
        kind: 'mote' as const,
        x: draw(),
        y: draw(),
        vx: 3 - draw() * 6,
        vy: -4 - draw() * 6,
        size: 1.4 + draw() * 1.6,
        phase: draw() * 6,
      })),
    ]
  }
  if (air === 'mist') {
    return [
      ...many(5, () => ({
        kind: 'mist' as const,
        x: draw(),
        y: draw(),
        vx: 26 + draw() * 30,
        vy: 3 + draw() * 5,
        size: 110 + draw() * 110,
        phase: draw() * 6,
      })),
      ...many(10, () => ({
        kind: 'streak' as const,
        x: draw(),
        y: draw(),
        vx: 150 + draw() * 110,
        vy: 16 + draw() * 12,
        size: 7 + draw() * 9,
        phase: draw() * 6,
      })),
    ]
  }
  if (air === 'snow') {
    return [
      ...many(46, () => ({
        kind: 'snow' as const,
        x: draw(),
        y: draw(),
        vx: -12 - draw() * 22,
        vy: 26 + draw() * 44,
        size: 0.9 + draw() * 1.7,
        phase: draw() * 6,
      })),
      ...many(4, () => ({
        kind: 'glint' as const,
        x: draw(),
        y: 0.35 + draw() * 0.6,
        vx: 0,
        vy: 0,
        size: 5 + draw() * 4,
        phase: draw() * 4000,
      })),
    ]
  }
  return many(14, () => ({
    kind: 'mote' as const,
    x: draw(),
    y: draw(),
    vx: 4 - draw() * 8,
    vy: -2 - draw() * 5,
    size: 1.2 + draw() * 1.4,
    phase: draw() * 6,
  }))
}

function drawn(size: number, paint: (context: CanvasRenderingContext2D) => void): Texture {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    context.fillStyle = '#ffffff'
    paint(context)
  }
  return Texture.from(canvas)
}

// A value wrapped into a span of `size` with `pad` to spare on both sides.
const wrap = (value: number, size: number, pad: number) =>
  (((value % (size + pad * 2)) + size + pad * 2) % (size + pad * 2)) - pad

/** What a frame's life draws around the fight; every position is in stage pixels. */
export interface LifeFrame {
  air: Air
  field: Field
  /** Server time: everything here is a function of it, so a frame can be drawn again the same. */
  now: number
  /** How far the team has come, in battles: the air and the shadows drift back as it walks. */
  travel: number
  /** The air's own motes and the cloud shadows. */
  ambient: boolean
  /** The dust under a blow. */
  impact: boolean
  /** Blows that landed: the target's feet and how long ago. */
  blows: readonly { x: number; y: number; age: number }[]
  /** While the team walks: each ally's feet, and how long this walk has lasted and lasts in all. */
  steps: {
    feet: readonly { x: number; y: number; slot: number }[]
    walkedMs: number
    walkMs: number
  } | null
}

/** The stage's small life: dust on the ground, cloud shadows over it and the air's own motes. */
export interface Life {
  draw(frame: LifeFrame): void
  hide(): void
}

export function createLife(layers: {
  /** On the ground, under the fighters. */
  dust: Container
  /** Over the fighters, under the blows' effects. */
  shade: Container
  /** Over everything but names and numbers. */
  air: Container
  /** A soft white disc. */
  glow: Texture
}): Life {
  const disc = drawn(16, (context) => {
    context.beginPath()
    context.arc(8, 8, 8, 0, Math.PI * 2)
    context.fill()
  })
  const star = drawn(32, (context) => {
    context.beginPath()
    for (let point = 0; point < 8; point++) {
      const reach = point % 2 === 0 ? 16 : 5
      const angle = (point / 8) * Math.PI * 2
      context.lineTo(16 + Math.sin(angle) * reach, 16 - Math.cos(angle) * reach)
    }
    context.fill()
  })
  const sprites = (count: number, layer: Container, texture: Texture) =>
    Array.from({ length: count }, () => {
      const sprite = new Sprite(texture)
      sprite.anchor.set(0.5)
      sprite.visible = false
      layer.addChild(sprite)
      return sprite
    })
  const dust = sprites(DUST_SPRITES, layers.dust, layers.glow)
  const shades = sprites(SHADES, layers.shade, layers.glow)
  const air = sprites(AIR_SPRITES, layers.air, layers.glow)
  const drifts = new Map<Air, Drift[]>()

  const hide = () => {
    for (const sprite of [...dust, ...shades, ...air]) sprite.visible = false
  }

  return {
    hide,
    draw(frame) {
      hide()
      const { field, now } = frame
      const { zoom, width, height } = field
      const tones = TONES[frame.air]
      const seconds = now / 1000

      let used = 0
      const puff = (x: number, y: number, size: number, age: number) => {
        const sprite = dust[used]
        if (!sprite) return
        used += 1
        const radius = size * zoom * (0.5 + age * 0.9)
        sprite.visible = true
        sprite.tint = tones.dust
        sprite.alpha = 0.5 * (1 - age)
        sprite.position.set(x, y - age * 6 * zoom)
        sprite.scale.set((radius * 2) / 64, (radius * 1.1) / 64)
      }
      if (frame.impact) {
        for (const blow of frame.blows) {
          if (blow.age < 0 || blow.age >= IMPACT_DUST_MS) continue
          const age = blow.age / IMPACT_DUST_MS
          for (const side of [-1, 1]) {
            const out = side * (14 + (26 * blow.age) / 1000) * zoom
            puff(blow.x + out, blow.y + (2 - (5 * blow.age) / 1000) * zoom, 13, age)
          }
        }
      }
      if (frame.steps) {
        const { feet, walkedMs, walkMs } = frame.steps
        for (const foot of feet) {
          const every = STEP_EVERY_MS + foot.slot * 23
          // A puff is born under the foot every beat, and the ground carries it back.
          for (let last = 0; last < 3; last++) {
            const age = (now % every) + last * every
            if (age >= STEP_DUST_MS || age > walkedMs) continue
            const back = (age / walkMs) * zoom
            puff(
              foot.x + 10 * zoom + WALK_STEP.x * back,
              foot.y + 3 * zoom + WALK_STEP.y * back,
              9,
              age / STEP_DUST_MS,
            )
          }
        }
      }

      if (!frame.ambient) return
      // The walk moves them too, so they belong to the place, not to the glass.
      const gone = { x: frame.travel * WALK_STEP.x * zoom, y: frame.travel * WALK_STEP.y * zoom }
      if (tones.shade !== null) {
        for (const [index, sprite] of shades.entries()) {
          const x =
            wrap(index * 730 + 180 + seconds * 16 + gone.x / zoom, SHADE_SPAN.x, 0) -
            SHADE_SPAN.x / 2
          const y =
            wrap(index * 520 + 90 + seconds * 8 + gone.y / zoom, SHADE_SPAN.y, 0) - SHADE_SPAN.y / 2
          const radius = (300 + index * 70) * zoom
          sprite.visible = true
          sprite.tint = tones.shade
          sprite.alpha = SHADE_ALPHA
          sprite.position.set(field.centre.x + x * zoom, field.centre.y + y * zoom)
          sprite.scale.set((radius * 2) / 64, (radius * 1.04) / 64)
        }
      }

      let items = drifts.get(frame.air)
      if (!items) {
        items = driftsOf(frame.air)
        drifts.set(frame.air, items)
      }
      for (const [index, item] of items.entries()) {
        const sprite = air[index]
        if (!sprite) break
        const pad = item.kind === 'mist' ? item.size : 20
        const x = wrap(item.x * width + item.vx * seconds + gone.x * 0.85, width, pad)
        const y = wrap(item.y * height + item.vy * seconds + gone.y * 0.85, height, pad)
        sprite.visible = true
        sprite.rotation = 0
        sprite.blendMode = 'normal'
        sprite.tint = 0xffffff
        sprite.texture = layers.glow
        if (item.kind === 'leaf') {
          const sway = Math.sin(seconds * 2.2 + item.phase)
          sprite.texture = disc
          sprite.tint = item.tone
          sprite.alpha = 0.9
          sprite.rotation = seconds * 1.7 + item.phase
          sprite.position.set(x + sway * 9, y)
          sprite.scale.set(
            (item.size * zoom) / 8,
            (item.size * 0.42 * zoom * (0.4 + 0.6 * Math.abs(sway))) / 8,
          )
        } else if (item.kind === 'mote') {
          sprite.tint = 0xfff4be
          sprite.blendMode = 'add'
          sprite.alpha = 0.5 * (0.5 + 0.5 * Math.sin(seconds * 1.3 + item.phase))
          sprite.position.set(x, y)
          sprite.scale.set((item.size * 6.4) / 64)
        } else if (item.kind === 'mist') {
          sprite.alpha = 0.3 + 0.08 * Math.sin(seconds * 0.6 + item.phase)
          sprite.position.set(x, y)
          sprite.scale.set((item.size * 3) / 64, (item.size * 1.24) / 64)
        } else if (item.kind === 'streak') {
          sprite.texture = Texture.WHITE
          sprite.tint = 0xfff7e6
          sprite.alpha = 0.34
          sprite.rotation = 0.1
          sprite.position.set(x, y)
          sprite.scale.set(item.size / Texture.WHITE.width, 1.2 / Texture.WHITE.height)
        } else if (item.kind === 'snow') {
          sprite.texture = disc
          sprite.alpha = 0.9
          sprite.position.set(x + Math.sin(seconds * 1.5 + item.phase) * 5, y)
          sprite.scale.set(item.size / 8)
        } else {
          // A glint on the ice: it stays on its spot of ground and blinks now and then.
          const beat = ((now + item.phase) % 4200) / 520
          const lit = beat > 1 ? 0 : Math.sin(beat * Math.PI)
          sprite.visible = lit > 0
          sprite.texture = star
          sprite.alpha = lit
          sprite.position.set(
            wrap(item.x * width + gone.x, width, 20),
            wrap(item.y * height + gone.y, height, 20),
          )
          sprite.scale.set((item.size * lit) / 16)
        }
      }
    },
  }
}
