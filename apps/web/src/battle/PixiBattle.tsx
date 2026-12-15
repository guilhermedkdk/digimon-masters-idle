// Static shader sync in place of new Function, so the site's CSP can forbid eval.
import 'pixi.js/unsafe-eval'
import {
  type Animation,
  type AttackLook,
  type Direction,
  type EffectStrip,
  type SpriteStrip,
  sprites,
  texts,
  type WalkGround,
  world,
} from '@dmi/content'
import { type Affinity, affinity } from '@dmi/game'
import {
  Application,
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  type TextStyleOptions,
  Texture,
  TilingSprite,
} from 'pixi.js'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { type BattleScene, type BattleView, refKey } from './scene'
import { createSpriteCache } from './sprites'
import {
  type Float,
  frameAt,
  type Mark,
  type Pose,
  type Pulse,
  type Strike,
  walkAt,
  walkDecor,
  walkDetails,
} from './staging'

const MAX_FPS = 30
const FLOATS = 12
const TAGS = 6
const EFFECTS = 16
const GLOWS = 16
// Art pixels the stage's height spans: a rookie of ~80 px stands a little under a quarter of it.
const STAGE_IN_ART_PX = 357
// The widest idle art drawn at full size (Seadramon); longer serpents shrink to it so three allies
// still fit the field.
const MAX_ART_WIDE = 220
const FLASH_MS = 160
// A projectile flies this long before it lands (staging shows strikes 360 ms ahead).
const FLIGHT_MS = 320
const SPARK_MS = 220
// After the fall plays, the deletion burst takes the body away.
const DELETE_DELAY_MS = 150
const DELETE_MS = 700
// The cast shadow: how dark, how flat on the ground and how far it leans from the light.
const SHADOW_ALPHA = 0.5
const SHADOW_FLAT = 0.62
const SHADOW_SKEW = -1.15
// The soft dark patch right under the feet that sets every Digimon on the ground.
const CONTACT_ALPHA = 0.55
// Below the stage head, so no number or name runs into the map's title.
const HEAD_PX = 124
const LABEL_MIN_PX = 64
// The table's dark well, under every bar the canvas draws.
const TRACK = 0x141c26
const FONT = 'Saira Condensed'
const NAME_STYLE: TextStyleOptions = {
  fontFamily: FONT,
  fontSize: 14,
  fontWeight: '700',
  fill: 0xffffff,
  stroke: { color: 0x0b1118, width: 3 },
  letterSpacing: 0.3,
}

const cache = createSpriteCache<Texture>({
  load: (url) => Assets.load<Texture>(url),
  unload: (url) => {
    void Assets.unload(url)
  },
})

if (import.meta.env.DEV) {
  Object.assign(window, { __dmiSpriteBytes: () => cache.bytes() })
}

interface LoadedStrip {
  strip: SpriteStrip
  frames: Texture[]
}

interface LoadedEffect {
  file: string
  frames: Texture[]
  height: number
}

interface Actor {
  key: string
  side: 'ally' | 'enemy'
  slot: number
  size: number
  species: string
  affinity: Affinity
  strips: Partial<Record<Animation | 'walk', LoadedStrip>>
  root: Container
  contact: Sprite
  shadow: Sprite
  body: Sprite
  // An additive copy of the body: the white flash of a hit.
  flash: Sprite
  label: Container
  hp: Graphics
}

// Battle positions as fractions of the stage, slot 1 in front. Allies stand lower right, their
// backs to the camera; enemies upper left, facing it, low enough that the back row's name clears
// the stage head.
// Width over height of the field the spots are laid on: the stage of a closed table.
const FIELD_ASPECT = 1.9
const SPOTS: Record<'ally' | 'enemy', [number, number][]> = {
  ally: [
    [0.6, 0.84],
    [0.77, 0.73],
    [0.83, 0.95],
  ],
  enemy: [
    [0.36, 0.6],
    [0.2, 0.53],
    [0.17, 0.74],
  ],
}

// Numbers stay white; the outline tells damage, heal and shield apart. An effective blow is
// gold, a resisted one dimmer.
type FloatLook = 'damage' | 'effective' | 'resisted' | 'heal' | 'shield'
const FLOAT_STYLE: Record<FloatLook, { fill: number; stroke: number; size: number }> = {
  damage: { fill: 0xffffff, stroke: 0xd7262e, size: 1 },
  effective: { fill: 0xffd23f, stroke: 0xb3261e, size: 1.3 },
  resisted: { fill: 0xd5dde6, stroke: 0x4b5a6b, size: 0.82 },
  heal: { fill: 0xffffff, stroke: 0x2e9e4f, size: 1 },
  shield: { fill: 0xffffff, stroke: 0x1e6fd9, size: 1 },
}
const TAG_STYLE = {
  effective: { fill: 0xffd23f, stroke: 0x6b1410 },
  resisted: { fill: 0xb8c4d0, stroke: 0x1d2630 },
} as const

const MARK_COLOR: Record<Mark, number> = {
  buff: 0x4fd98a,
  debuff: 0xff5f6d,
  shield: 0x3d8bfd,
  hot: 0x5dff8f,
  control: 0xf2c230,
  dot: 0x9a6ad6,
  conversion: 0xf0883e,
  immunity: 0x8fe8ff,
  bleed: 0xc0182a,
  taunt: 0xff7ad9,
}
const PULSE_COLOR: Record<Pulse['kind'], number> = {
  heal: 0x5dff8f,
  shield: 0x5aa8ff,
  buff: 0x8dffb4,
  debuff: 0xff6b7a,
  control: 0xffd84a,
  dot: 0xb57dff,
  conversion: 0xff9a3d,
}

// A 6px glyph per running effect, so each reads by shape as well as by color.
function drawMark(graphics: Graphics, mark: Mark, x: number, y: number) {
  const color = MARK_COLOR[mark]
  if (mark === 'buff' || mark === 'conversion') graphics.poly([x, y + 6, x + 3, y, x + 6, y + 6])
  else if (mark === 'debuff') graphics.poly([x, y, x + 6, y, x + 3, y + 6])
  else if (mark === 'shield') graphics.poly([x + 3, y, x + 6, y + 3, x + 3, y + 6, x, y + 3])
  else if (mark === 'hot') {
    graphics
      .circle(x + 1.5, y + 2, 1.5)
      .circle(x + 4.5, y + 2, 1.5)
      .poly([x, y + 2.5, x + 6, y + 2.5, x + 3, y + 6])
  } else if (mark === 'dot') graphics.circle(x + 3, y + 3, 3)
  else if (mark === 'bleed') graphics.poly([x + 3, y, x + 6, y + 4, x + 3, y + 6, x, y + 4])
  else if (mark === 'immunity') graphics.rect(x + 2, y, 2, 6).rect(x, y + 2, 6, 2)
  else if (mark === 'taunt') graphics.rect(x + 2, y, 2, 4).rect(x + 2, y + 5, 2, 1)
  else graphics.rect(x, y, 6, 6)
  graphics.fill({ color })
}

// The energy bar's rhythm: 7px of fill, then a 1px gap.
function segment(graphics: Graphics, x: number, y: number, width: number, height: number) {
  for (let gap = x + 7; gap < x + width; gap += 8) graphics.rect(gap, y, 1, height)
  graphics.fill({ color: TRACK })
}

// A soft white disc, tinted and scaled for sparks, auras and pulses.
function glowTexture(): Texture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.35, 'rgba(255,255,255,0.55)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
  }
  return Texture.from(canvas)
}

async function loadStrip(strip: SpriteStrip): Promise<LoadedStrip> {
  const base = await cache.acquire({ url: strip.file, bytes: strip.bytes })
  const orig = new Rectangle(0, 0, strip.frameWidth, strip.frameHeight)
  const frames = Array.from({ length: strip.frames }, (_, index) => {
    const trim = strip.trim?.[index]
    // A trimmed frame keeps its place inside the full frame, so the anchor still finds the feet.
    if (trim) {
      return new Texture({
        source: base.source,
        frame: new Rectangle(trim.x, 0, trim.width, trim.height),
        orig,
        trim: new Rectangle(trim.left, trim.top, trim.width, trim.height),
      })
    }
    return new Texture({
      source: base.source,
      frame: new Rectangle(index * strip.frameWidth, 0, strip.frameWidth, strip.frameHeight),
    })
  })
  return { strip, frames }
}

function freeStrip(loaded: LoadedStrip) {
  for (const frame of loaded.frames) frame.destroy(false)
  cache.release(loaded.strip.file)
}

async function loadEffect(effect: EffectStrip): Promise<LoadedEffect> {
  const base = await cache.acquire({ url: effect.file, bytes: effect.bytes })
  const frames = Array.from(
    { length: effect.frames },
    (_, index) =>
      new Texture({
        source: base.source,
        frame: new Rectangle(index * effect.frameWidth, 0, effect.frameWidth, effect.frameHeight),
      }),
  )
  return { file: effect.file, frames, height: effect.frameHeight }
}

function freeEffect(loaded: LoadedEffect) {
  for (const frame of loaded.frames) frame.destroy(false)
  cache.release(loaded.file)
}

function freeActor(actor: Actor) {
  for (const loaded of Object.values(actor.strips)) freeStrip(loaded)
}

interface Layers {
  // The map's endless ground under everything, and the objects lining the walk on it.
  ground: TilingSprite
  // The small things lying flat on it, under everything else.
  details: Sprite[]
  // The objects stand among the fighters, nearer ones in front; their shadows lie on the ground.
  decor: Sprite[]
  decorShadows: Sprite[]
  actors: Container
  effects: Sprite[]
  glows: Sprite[]
  overlay: Container
  floats: Text[]
  tags: Text[]
  energy: Graphics
}

interface LoadedGround {
  walk: WalkGround
  tile: Texture
  decor: Texture[]
  details: Texture[]
}

interface FrameRefs {
  layers: Layers | null
  ground: LoadedGround | null
  scene: BattleScene | null
  actors: Actor[]
  effects: Map<string, LoadedEffect>
  ended: { current: string | null }
  callbacks: { serverNow: () => number; onEnd: (key: string) => void }
}

// Hands out pooled display objects for one frame; the rest stay hidden.
function pool<T extends { visible: boolean }>(items: T[]) {
  for (const item of items) item.visible = false
  let next = 0
  return () => {
    const item = items[next]
    next += 1
    if (item) item.visible = true
    return item
  }
}

function floatLook(float: Float, attackerOf: (key: string) => Actor | undefined, target: Actor) {
  if (float.kind !== 'damage') return float.kind
  if (!float.hit || float.hit.cause === 'dot') return 'damage'
  const attacker = attackerOf(refKey(float.hit.source))
  if (!attacker) return 'damage'
  const factor = affinity({ attacker: attacker.affinity, target: target.affinity })
  return factor > 1 ? 'effective' : factor < 1 ? 'resisted' : 'damage'
}

interface Shown {
  strip: SpriteStrip
  texture: Texture
}

// Pooled sprites for the walk's objects and details; the stretches in reach never need more.
const DECOR_SPRITES = 64
const DETAIL_SPRITES = 64

// Frees every texture of a walk; the cache ignores one it never handed out.
function releaseWalk(walk: WalkGround) {
  cache.release(walk.tile.file)
  for (const { file } of [...walk.decor, ...walk.details]) cache.release(file)
}

// The ground the stage covers, in its pixels: close enough that the Digimon keep near the art's
// own proportion to the trees and stones around them.
const VIEW = { width: 800, height: 500 }
// One battle's walk, in ground pixels: up-left along the art's 2:1 diagonal.
const STEP = { x: 150, y: 75 }
// The rows of the walk's objects, in screen pixels from the line through the stage's centre: one
// near it, one toward the stage's edge; the fighters crowd its down-left side, so that side keeps a
// wider berth.
const LANES_PX = {
  up: [
    [165, 205],
    [340, 380],
  ],
  down: [
    [265, 305],
    [440, 480],
  ],
} as const
const STEP_LENGTH = Math.hypot(STEP.x, STEP.y)
// Objects as far as this from the stage's centre are laid out, so none pops in at the edge.
const DECOR_REACH = 1100

// Rolls the endless ground to `stop` and stands the walk's objects on it; returns one stop's
// length on screen, for the fighters that stand on a stop of their own.
function drawGround(
  layers: Pick<Layers, 'ground' | 'details' | 'decor' | 'decorShadows'>,
  ground: LoadedGround | null,
  stop: number,
  width: number,
  height: number,
): { x: number; y: number } {
  const { ground: tiling, details, decor, decorShadows } = layers
  if (!ground) {
    tiling.visible = false
    for (const sprite of [...details, ...decor, ...decorShadows]) sprite.visible = false
    return { x: 0, y: 0 }
  }
  const scale = Math.max(width / VIEW.width, height / VIEW.height)
  // The camera's point of the ground, which the stage's centre shows.
  const cameraX = -stop * STEP.x
  const cameraY = -stop * STEP.y
  tiling.visible = true
  tiling.texture = ground.tile
  tiling.width = width
  tiling.height = height
  tiling.tileScale.set(scale)
  tiling.tilePosition.set(width / 2 - cameraX * scale, height / 2 - cameraY * scale)

  const toGround = ([from, to]: readonly [number, number]) => [from / scale, to / scale] as const
  const lanes = { up: LANES_PX.up.map(toGround), down: LANES_PX.down.map(toGround) }
  const items = walkDecor(stop * STEP_LENGTH, DECOR_REACH / scale, ground.walk.decor, lanes)
  // Half the stage's diagonal, in ground pixels, and a little more: the details it can show.
  const seen = Math.hypot(width, height) / 2 / scale + 60
  const objects = items.map((item) => ({
    item,
    size: ground.walk.decor[item.kind] ?? { width: 0, height: 0 },
  }))
  const lying = walkDetails(stop * STEP_LENGTH, seen, seen, ground.details.length, objects)
  details.forEach((sprite, index) => {
    const item = lying[index]
    const texture = item ? ground.details[item.kind] : undefined
    sprite.visible = item !== undefined && texture !== undefined
    if (!item || !texture) return
    sprite.texture = texture
    sprite.anchor.set(0.5, 0.8)
    const size = scale * item.scale
    sprite.scale.set(size * (item.flip ? -1 : 1), size)
    sprite.position.set(
      width / 2 + (item.x - cameraX) * scale,
      height / 2 + (item.y - cameraY) * scale,
    )
  })

  decor.forEach((sprite, index) => {
    const item = items[index]
    const texture = item ? ground.decor[item.kind] : undefined
    const shadow = decorShadows[index]
    sprite.visible = item !== undefined && texture !== undefined
    if (shadow) shadow.visible = sprite.visible
    if (!item || !texture) return
    sprite.texture = texture
    sprite.anchor.set(0.5, 0.92)
    const size = scale * item.scale
    sprite.scale.set(size * (item.flip ? -1 : 1), size)
    const x = width / 2 + (item.x - cameraX) * scale
    const y = height / 2 + (item.y - cameraY) * scale
    sprite.position.set(x, y)
    sprite.zIndex = Math.round(y)
    if (shadow) {
      // The ground the biome painted kept no shadow, so each object casts a soft one of its own.
      const wide = texture.width * size * 0.6
      shadow.position.set(x, y)
      shadow.scale.set(wide / 64, (wide * 0.32) / 64)
    }
  })
  return { x: STEP.x * scale, y: STEP.y * scale }
}

// The frame of `pose` at `atMs`. Idle and the walk loop on the clock; an action plays whole
// inside its window, sped up or slowed to fit; the fall plays at its own pace.
function frameOf(
  actor: Actor,
  pose: Pose | 'walk',
  startedAt: number,
  endsAt: number | null,
  atMs: number,
): Shown | null {
  const own = actor.strips[pose]
  const loaded = own ?? actor.strips.idle
  if (!loaded) return null
  const { strip } = loaded
  const elapsed = atMs - startedAt
  // Idle restarts its loop when an action ends, so the strike gives way to the first idle frame
  // instead of a random point of the cycle.
  const step = !own
    ? Math.floor((atMs / 1000) * strip.fps) % strip.frames
    : pose === 'idle' || pose === 'walk'
      ? Math.floor((elapsed / 1000) * strip.fps) % strip.frames
      : endsAt !== null && endsAt > startedAt
        ? Math.floor((elapsed / (endsAt - startedAt)) * strip.frames)
        : Math.floor((elapsed / 1000) * strip.fps)
  const index = Math.max(0, Math.min(strip.frames - 1, step))
  const texture = loaded.frames[index]
  return texture ? { strip, texture } : null
}

function show(sprite: Sprite, shown: Shown, artScale: number) {
  const { strip, texture } = shown
  sprite.texture = texture
  sprite.anchor.set(strip.anchor.x / strip.frameWidth, strip.anchor.y / strip.frameHeight)
  sprite.scale.set(artScale / strip.scale)
}

// The shadow is the frame itself, flattened onto the ground and leaning away from the light, so
// it jumps, strikes and falls with the Digimon. When the drawing leaves the ground the shadow
// stays on it, thinner, and the dark patch under the feet shrinks.
function ground(actor: Actor, shown: Shown, artScale: number, idleTall: number, presence: number) {
  const { strip, texture } = shown
  const scale = artScale / strip.scale
  const trim = texture.trim
  const left = trim ? trim.x : 0
  const drawn = trim ? trim.width : strip.frameWidth
  const bottom = trim ? trim.y + trim.height : strip.frameHeight
  const lift = Math.max(0, strip.anchor.y - bottom)
  const high = Math.min(1, (lift * scale) / Math.max(1, idleTall * 0.9))

  const { shadow, contact } = actor
  shadow.texture = texture
  shadow.anchor.copyFrom(actor.body.anchor)
  shadow.scale.set(scale, scale * SHADOW_FLAT)
  shadow.skew.x = SHADOW_SKEW
  const squash = scale * SHADOW_FLAT * lift
  shadow.position.set(Math.sin(SHADOW_SKEW) * squash, Math.cos(SHADOW_SKEW) * squash)
  shadow.alpha = SHADOW_ALPHA * (1 - high * 0.6) * presence

  const centre = (left + drawn / 2 - strip.anchor.x) * scale
  const wide = drawn * scale * 0.7 * (1 - high * 0.4)
  contact.position.set(centre, 0)
  contact.scale.set(wide / 64, (wide * 0.3) / 64)
  contact.alpha = CONTACT_ALPHA * (1 - high * 0.7) * presence
}

function drawFrame(app: Application, refs: FrameRefs) {
  const ready = refs.layers
  const current = refs.scene
  if (!ready) return
  const { width, height } = app.screen
  const nextFloat = pool(ready.floats)
  const nextTag = pool(ready.tags)
  const nextEffect = pool(ready.effects)
  const nextGlow = pool(ready.glows)
  if (!current) {
    ready.energy.clear()
    drawGround(ready, null, 0, width, height)
    return
  }

  const now = refs.callbacks.serverNow()
  const battleTime = Math.max(0, now - current.startsAt)
  const frame = frameAt({ log: current.log, atMs: battleTime })
  // Between battles the team walks along the map's path to the stop where the next enemies wait.
  const walk = walkAt(current, now)
  const ahead = walk.stop - current.index
  const step = drawGround(ready, refs.ground, walk.stop, width, height)
  if (frame.over && refs.ended.current !== current.key) {
    refs.ended.current = current.key
    refs.callbacks.onEnd(current.key)
  }

  // A short stage (a panel open below) draws its fighters up to a fifth larger: the field's spare
  // rows above the back line absorb it.
  const boost = 1 + 0.2 * Math.min(1, Math.max(0, (320 - height) / 120))
  const unit = (height / STAGE_IN_ART_PX) * boost
  // The fighters stand on a field no wider than the stage's usual shape, centred: on the short
  // stage above an open panel they shrink with the height and must close ranks too.
  const field = Math.min(width, height * FIELD_ASPECT)
  const fieldLeft = (width - field) / 2
  // Names and bars shrink a little on a narrow field, so neighbours do not overlap.
  const labelScale = Math.min(1, Math.max(0.78, field / 560))
  const byKey = new Map(refs.actors.map((actor) => [actor.key, actor]))
  const spotOf = (side: 'ally' | 'enemy', slot: number) => {
    const spot = SPOTS[side][slot - 1] ?? [0.5, 0.5]
    return { x: fieldLeft + spot[0] * field, y: spot[1] * height }
  }
  // Where each fighter's chest is this frame, for effects to land on.
  const chest = new Map<string, { x: number; y: number; tall: number; wide: number }>()

  for (const actor of refs.actors) {
    const staged = frame.fighters.find(({ ref }) => refKey(ref) === actor.key)
    const spot = spotOf(actor.side, actor.slot)
    const { y } = spot
    actor.root.zIndex = Math.round(y)
    if (!staged) {
      actor.root.visible = false
      actor.label.visible = false
      actor.hp.visible = false
      continue
    }
    const idle = actor.strips.idle?.strip
    const artWide = idle ? idle.frameWidth / idle.scale : 70
    const artScale = unit * (actor.size / 100) * Math.min(1, MAX_ART_WIDE / artWide)
    // A wide body near the edge slides in so none of it leaves the stage.
    const half = (artWide * artScale) / 2
    const placed = half * 2 < width ? Math.min(Math.max(spot.x, half), width - half) : width / 2
    // The next enemies come in from up-left, ahead of the team that walks toward them.
    // The enemies stand on their own stop of the path: still up the way while the team walks
    // there, left behind once it walks on.
    const shift = actor.side === 'enemy' ? ahead : 0
    const coming = Math.max(0, -shift)
    const x = placed + shift * step.x
    const drawnY = y + shift * step.y
    actor.root.position.set(x, drawnY)
    const elapsed = Math.max(0, battleTime - staged.poseStartedAt)
    const walking =
      walk.walking && actor.side === 'ally' && staged.pose === 'idle' && actor.strips.walk
    const shown = walking
      ? frameOf(actor, 'walk', 0, null, now)
      : frameOf(actor, staged.pose, staged.poseStartedAt, staged.poseEndsAt, battleTime)
    if (shown) {
      show(actor.body, shown, artScale)
      show(actor.flash, shown, artScale)
    }

    // The fall plays, then the Digimon is deleted in a burst of data.
    const fallMs =
      shown && staged.pose === 'fall' ? (shown.strip.frames / shown.strip.fps) * 1000 : 0
    const deleting = staged.pose === 'fall' ? elapsed - fallMs - DELETE_DELAY_MS : -1
    // Far up the path an enemy is only a shape fading into view.
    const nearing = Math.min(1, Math.max(0, (1 - coming) * 3))
    const presence = (deleting > 0 ? Math.max(0, 1 - deleting / (DELETE_MS * 0.7)) : 1) * nearing
    actor.body.alpha = presence
    actor.flash.alpha =
      staged.hurtAge !== null && staged.hurtAge < FLASH_MS
        ? 0.75 * (1 - staged.hurtAge / FLASH_MS) * presence
        : 0

    const idleTall = (idle ? idle.anchor.y / idle.scale : 70) * artScale
    const idleWide = artWide * artScale
    if (shown) ground(actor, shown, artScale, idleTall, presence)

    if (deleting >= 0 && deleting < DELETE_MS) {
      const effect = refs.effects.get('defeat')
      const sprite = effect ? nextEffect() : undefined
      if (effect && sprite) {
        sprite.texture =
          effect.frames[
            Math.min(
              effect.frames.length - 1,
              Math.floor((deleting / DELETE_MS) * effect.frames.length),
            )
          ] ?? sprite.texture
        // The fall carries the body away from its spot; the burst follows the drawing.
        const bounds = actor.body.getBounds()
        sprite.anchor.set(0.5)
        sprite.position.set(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
        sprite.scale.set(Math.max(idleTall * 1.3, 90) / effect.height)
        sprite.rotation = 0
        sprite.alpha = 1
        sprite.blendMode = 'normal'
      }
    }

    // Name and bar float above the idle height, so they hold still through the actions.
    const top = Math.max(-idleTall - 12, LABEL_MIN_PX - y)
    chest.set(actor.key, { x, y: drawnY - idleTall * 0.5, tall: idleTall, wide: idleWide })
    const barWidth = 64
    const ratio = staged.maxHp > 0 ? staged.hp / staged.maxHp : 0
    const trail = staged.maxHp > 0 ? staged.trailHp / staged.maxHp : 0
    // An enemy on its way in shows its name and bar only as it arrives.
    const shownTag = presence * (1 - coming) ** 3
    actor.hp.visible = shownTag > 0
    actor.label.visible = shownTag > 0
    actor.hp.alpha = shownTag
    actor.label.alpha = shownTag
    actor.hp.position.set(x, drawnY + top)
    actor.hp.scale.set(labelScale)
    actor.label.scale.set(labelScale)
    actor.label.position.set(x, drawnY + top - 3 * labelScale)
    actor.hp.clear()
    actor.hp.roundRect(-barWidth / 2 - 1, -1, barWidth + 2, 9, 4).fill({ color: TRACK })
    if (trail > ratio) {
      actor.hp
        .roundRect(-barWidth / 2, 0, Math.max(6, barWidth * trail), 7, 3)
        .fill({ color: 0xfff1c9, alpha: 0.85 })
    }
    if (ratio > 0) {
      actor.hp
        .roundRect(-barWidth / 2, 0, Math.max(6, barWidth * ratio), 7, 3)
        .fill({ color: ratio < 0.3 ? 0xff5f6d : actor.side === 'ally' ? 0x4fd98a : 0xf2c230 })
      actor.hp.rect(-barWidth / 2 + 2, 1, Math.max(2, barWidth * ratio - 4), 2).fill({
        color: 0xffffff,
        alpha: 0.25,
      })
    }
    staged.marks.forEach((mark, index) => {
      drawMark(actor.hp, mark, -barWidth / 2 + index * 9, 10)
    })

    // A skill gathers light around its user.
    if (staged.pose === 'skill') {
      const glow = nextGlow()
      if (glow) {
        const pulse = 0.85 + 0.15 * Math.sin(elapsed / 90)
        glow.tint = 0xffe08a
        glow.blendMode = 'add'
        glow.position.set(x, drawnY - idleTall * 0.4)
        glow.scale.set(((idleTall * 1.6) / 64) * pulse)
        glow.alpha = 0.55 * Math.min(1, elapsed / 200)
      }
    }
  }

  const attackLook = (strike: Strike): AttackLook | undefined => {
    const attacker = byKey.get(refKey(strike.source))
    if (!attacker) return undefined
    const looks = sprites.attacks[attacker.species]
    return strike.cause === 'skill' ? looks?.skill : looks?.basic
  }

  for (const strike of frame.strikes) {
    const target = chest.get(refKey(strike.target))
    const source = chest.get(refKey(strike.source))
    if (!target) continue
    if (strike.cause === 'dot') {
      if (strike.age < 0 || strike.age > SPARK_MS * 2) continue
      const glow = nextGlow()
      if (!glow) continue
      glow.tint = PULSE_COLOR.dot
      glow.blendMode = 'add'
      glow.position.set(target.x, target.y)
      glow.scale.set((target.tall / 64) * (0.8 + strike.age / 400))
      glow.alpha = 0.7 * (1 - strike.age / (SPARK_MS * 2))
      continue
    }
    const look = attackLook(strike)
    const effect = look ? refs.effects.get(look.effect) : undefined
    // Effects are sized against the stage, not the target, so a blow reads the same on anyone.
    const size = unit * 78 * (look?.scale ?? 1) * (strike.cause === 'skill' ? 1.15 : 1)
    if (effect && look) {
      const flying = look.mode === 'projectile' && source && strike.age < 0
      if (flying && strike.age >= -FLIGHT_MS) {
        const progress = 1 + strike.age / FLIGHT_MS
        const sprite = nextEffect()
        if (sprite) {
          const index = Math.floor(((strike.age + FLIGHT_MS) / 60) % effect.frames.length)
          sprite.texture = effect.frames[index] ?? sprite.texture
          sprite.anchor.set(0.5)
          sprite.position.set(
            source.x + (target.x - source.x) * progress,
            source.y + (target.y - source.y) * progress,
          )
          sprite.rotation = 0
          sprite.scale.set((size * 0.7) / effect.height)
          sprite.alpha = 1
          sprite.blendMode = 'normal'
        }
      } else if (strike.age >= 0 && strike.age < look.durationMs) {
        const sprite = nextEffect()
        if (sprite) {
          const index = Math.min(
            effect.frames.length - 1,
            Math.floor((strike.age / look.durationMs) * effect.frames.length),
          )
          sprite.texture = effect.frames[index] ?? sprite.texture
          sprite.anchor.set(0.5)
          sprite.position.set(target.x, target.y)
          sprite.rotation = 0
          sprite.scale.set(size / effect.height)
          sprite.alpha = 1
          sprite.blendMode = 'normal'
        }
      }
    }
    // Every blow that lands flares white for an instant.
    if (strike.age >= 0 && strike.age < SPARK_MS) {
      const glow = nextGlow()
      if (glow) {
        const t = strike.age / SPARK_MS
        glow.tint = strike.cause === 'skill' ? 0xffe9a8 : 0xffffff
        glow.blendMode = 'add'
        glow.position.set(target.x, target.y)
        glow.scale.set((size / 64) * (0.6 + t * 0.8))
        glow.alpha = 0.9 * (1 - t)
      }
    }
  }

  for (const pulse of frame.pulses) {
    const target = chest.get(refKey(pulse.target))
    const glow = target ? nextGlow() : undefined
    if (!target || !glow) continue
    const t = pulse.age / 900
    glow.tint = PULSE_COLOR[pulse.kind]
    glow.blendMode = 'add'
    // Healing rises, everything else swells in place.
    const rise = pulse.kind === 'heal' || pulse.kind === 'buff' ? t * target.tall * 0.5 : 0
    glow.position.set(target.x, target.y - rise)
    glow.scale.set((target.tall / 64) * (1 + t * 0.9))
    glow.alpha = 0.65 * Math.sin(Math.PI * Math.min(1, t))
  }

  for (const actor of refs.actors) {
    const anchor = chest.get(actor.key)
    if (!anchor) continue
    // Numbers rise beside the body at chest height, towards the open side of the field, so they
    // never land on a name.
    const side = actor.side === 'enemy' ? 1 : -1
    const top = Math.max(anchor.y, HEAD_PX)
    // Newest first: each older number is pushed above the one after it, so hits close together
    // stack instead of overlapping.
    let ceiling = Number.POSITIVE_INFINITY
    frame.floats
      .filter(({ target }) => refKey(target) === actor.key)
      .sort((a, b) => a.age - b.age)
      .forEach((float) => {
        const text = nextFloat()
        if (!text) return
        const look = floatLook(float, (key) => byKey.get(key), actor)
        const tagged = look === 'effective' || look === 'resisted'
        text.text = `${float.kind === 'damage' ? '-' : '+'}${float.amount}`
        // A new style rasterizes the text again, so it only changes with the look.
        if (text.label !== look) {
          text.label = look
          text.style.fill = FLOAT_STYLE[look].fill
          text.style.stroke = { color: FLOAT_STYLE[look].stroke, width: 5 }
        }
        // A quick pop, then a slow rise and fade.
        const pop = 1 + 0.4 * Math.max(0, 1 - float.age / 140)
        text.scale.set(FLOAT_STYLE[look].size * pop)
        text.alpha = Math.min(1, 1.6 - (float.age / 900) * 1.6)
        const fx = anchor.x + side * (anchor.wide * 0.5 + 16)
        const fy = Math.min(top - float.age / 28, ceiling)
        ceiling = fy - 26 * FLOAT_STYLE[look].size - (tagged ? 20 : 2)
        text.position.set(fx, fy)
        if (tagged) {
          const tag = nextTag()
          if (!tag) return
          if (tag.label !== look) {
            tag.label = look
            tag.text = look === 'effective' ? texts.ui.battle.effective : texts.ui.battle.resisted
            tag.style.fill = TAG_STYLE[look].fill
            tag.style.stroke = { color: TAG_STYLE[look].stroke, width: 4 }
          }
          tag.alpha = text.alpha
          tag.scale.set(Math.min(1, 0.7 + float.age / 300))
          tag.position.set(fx, fy - 26 * FLOAT_STYLE[look].size)
        }
      })
  }

  const { energy } = ready
  energy.clear()
  if (current.mode === 'boss') {
    const drawBar = (x: number, value: number, color: number) => {
      energy
        .roundRect(x, 12, 160, 10, 3)
        .fill({ color: TRACK })
        .stroke({ width: 1, color: 0x3a4a5c })
      energy.rect(x + 1, 13, 158 * Math.min(1, value / 1000), 8).fill({ color })
      segment(energy, x + 1, 13, 158, 8)
    }
    drawBar(12, frame.energy.enemy, 0xf0883e)
    drawBar(width - 172, frame.energy.ally, 0xf2c230)
  }
}

/** The battle display, drawn with PixiJS from the scene's log on the server clock. */
export const PixiBattle: BattleView = ({ scene, serverNow, onEnd }) => {
  const host = useRef<HTMLDivElement>(null)
  const appRef = useRef<Application | null>(null)
  const layers = useRef<Layers | null>(null)
  const sceneRef = useRef<BattleScene | null>(scene)
  const actorsRef = useRef<Actor[]>([])
  const effectsRef = useRef<Map<string, LoadedEffect>>(new Map())
  const glowRef = useRef<Texture | null>(null)
  const groundRef = useRef<LoadedGround | null>(null)
  const ended = useRef<string | null>(null)
  // Flips once PixiJS is up, so a scene that arrived during init gets its fighters.
  const [ready, setReady] = useState(false)
  const callbacks = useRef({ serverNow, onEnd })
  callbacks.current = { serverNow, onEnd }
  sceneRef.current = scene

  // One PixiJS application for the life of the component.
  useEffect(() => {
    const element = host.current
    if (!element) return
    let disposed = false
    const app = new Application()
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') app.ticker.stop()
      else app.ticker.start()
    }
    // resizeTo only follows window resizes; opening a screen shrinks the field without one.
    const observer = new ResizeObserver(() => appRef.current?.queueResize())
    observer.observe(element)

    // The canvas text rasterizes once, so its faces have to be loaded before the texts exist.
    const fonts = Promise.all([
      document.fonts.load(`800 24px "${FONT}"`),
      document.fonts.load(`700 14px "${FONT}"`),
    ]).catch(() => [])
    void Promise.all([
      app.init({
        resizeTo: element,
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: window.devicePixelRatio,
      }),
      fonts,
    ]).then(() => {
      if (disposed) {
        app.destroy(true)
        return
      }
      element.appendChild(app.canvas)
      app.ticker.maxFPS = MAX_FPS
      const groundLayer = new Container()
      const ground = new TilingSprite({ texture: Texture.EMPTY })
      ground.visible = false
      groundLayer.addChild(ground)
      const details = Array.from({ length: DETAIL_SPRITES }, () => {
        const sprite = new Sprite(Texture.EMPTY)
        sprite.visible = false
        groundLayer.addChild(sprite)
        return sprite
      })
      const shadowTexture = glowTexture()
      const decorShadows = Array.from({ length: DECOR_SPRITES }, () => {
        const shadow = new Sprite(shadowTexture)
        shadow.anchor.set(0.5)
        shadow.tint = 0x000000
        shadow.alpha = 0.4
        shadow.visible = false
        groundLayer.addChild(shadow)
        return shadow
      })
      const actors = new Container()
      actors.sortableChildren = true
      const decor = Array.from({ length: DECOR_SPRITES }, () => {
        const sprite = new Sprite(Texture.EMPTY)
        sprite.visible = false
        actors.addChild(sprite)
        return sprite
      })
      const glowLayer = new Container()
      const glow = glowTexture()
      glowRef.current = glow
      const glows = Array.from({ length: GLOWS }, () => {
        const sprite = new Sprite(glow)
        sprite.anchor.set(0.5)
        sprite.visible = false
        glowLayer.addChild(sprite)
        return sprite
      })
      const effectLayer = new Container()
      const effects = Array.from({ length: EFFECTS }, () => {
        const sprite = new Sprite(Texture.EMPTY)
        sprite.visible = false
        effectLayer.addChild(sprite)
        return sprite
      })
      const overlay = new Container()
      const textLayer = new Container()
      const floats = Array.from({ length: FLOATS }, () => {
        const text = new Text({
          text: '',
          style: {
            fontFamily: FONT,
            fontSize: 24,
            fontWeight: '800',
            fill: FLOAT_STYLE.damage.fill,
            stroke: { color: FLOAT_STYLE.damage.stroke, width: 5 },
          },
        })
        text.label = 'damage'
        text.anchor.set(0.5, 1)
        text.visible = false
        textLayer.addChild(text)
        return text
      })
      const tags = Array.from({ length: TAGS }, () => {
        const text = new Text({
          text: texts.ui.battle.effective,
          style: {
            fontFamily: FONT,
            fontSize: 15,
            fontWeight: '800',
            fill: TAG_STYLE.effective.fill,
            stroke: { color: TAG_STYLE.effective.stroke, width: 4 },
            letterSpacing: 0.5,
          },
        })
        text.label = 'effective'
        text.anchor.set(0.5, 1)
        text.visible = false
        textLayer.addChild(text)
        return text
      })
      const energy = new Graphics()
      app.stage.addChild(groundLayer, actors, effectLayer, glowLayer, overlay, textLayer, energy)
      layers.current = {
        ground,
        details,
        decor,
        decorShadows,
        actors,
        effects,
        glows,
        overlay,
        floats,
        tags,
        energy,
      }
      appRef.current = app
      setReady(true)
      app.ticker.add(() =>
        drawFrame(app, {
          layers: layers.current,
          ground: groundRef.current,
          scene: sceneRef.current,
          actors: actorsRef.current,
          effects: effectsRef.current,
          ended,
          callbacks: callbacks.current,
        }),
      )
      document.addEventListener('visibilitychange', onVisibility)
    })

    return () => {
      disposed = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      for (const actor of actorsRef.current) freeActor(actor)
      actorsRef.current = []
      for (const effect of effectsRef.current.values()) freeEffect(effect)
      effectsRef.current = new Map()
      if (groundRef.current) releaseWalk(groundRef.current.walk)
      groundRef.current = null
      if (appRef.current) appRef.current.destroy(true, { children: true })
      appRef.current = null
      layers.current = null
      setReady(false)
    }
  }, [])

  // A new scene swaps the fighters and their effects: load what enters, free what leaves.
  const sceneKey = scene?.key
  useEffect(() => {
    let cancelled = false
    const previous = actorsRef.current
    const previousEffects = effectsRef.current
    actorsRef.current = []
    ended.current = null

    async function build() {
      const scene = sceneRef.current
      if (!ready || !layers.current) return
      if (!scene || scene.key !== sceneKey) {
        // With no battle on, nothing stays in memory (docs/SPEC.md, Arte e leveza).
        effectsRef.current = new Map()
        return
      }
      const fighters = [
        ...scene.allies.map((each, index) => ({ ...each, side: 'ally' as const, slot: index + 1 })),
        ...scene.enemies.map((each, index) => ({
          ...each,
          side: 'enemy' as const,
          slot: index + 1,
        })),
      ]
      const boss = scene.mode === 'boss'
      const animations: Animation[] = boss
        ? ['idle', 'hit', 'skill', 'fall']
        : ['idle', 'hit', 'fall']
      const built = await Promise.all(
        fighters.map(async (fighter): Promise<Actor | null> => {
          const direction: Direction = fighter.side === 'ally' ? 'nw' : 'se'
          const set = sprites.species[fighter.species]?.[direction]
          const species = world.species[fighter.species]
          if (!set || !species) return null
          const strips: Actor['strips'] = {}
          try {
            for (const animation of animations) strips[animation] = await loadStrip(set[animation])
            if (fighter.side === 'ally' && set.walk) strips.walk = await loadStrip(set.walk)
          } catch {
            // One strip failed: free the ones this fighter holds and stage the battle without it.
            for (const loaded of Object.values(strips)) freeStrip(loaded)
            return null
          }
          const root = new Container()
          const contact = new Sprite(glowRef.current ?? Texture.EMPTY)
          contact.anchor.set(0.5)
          contact.tint = 0x000000
          const body = new Sprite(strips.idle?.frames[0] ?? Texture.EMPTY)
          const shadow = new Sprite(body.texture)
          shadow.tint = 0x000000
          const flash = new Sprite(body.texture)
          flash.blendMode = 'add'
          flash.alpha = 0
          root.addChild(contact, shadow, body, flash)

          const label = new Container()
          const name = new Text({
            text: texts.species[fighter.species] ?? fighter.species,
            style: NAME_STYLE,
          })
          name.anchor.set(0.5, 1)
          name.position.set(0, 2)
          label.addChild(name)
          const hp = new Graphics()
          return {
            key: refKey(fighter),
            side: fighter.side,
            slot: fighter.slot,
            size: fighter.size,
            species: fighter.species,
            affinity: species.affinity,
            strips,
            root,
            contact,
            shadow,
            body,
            flash,
            label,
            hp,
          }
        }),
      )
      const actors = built.flatMap((actor) => (actor ? [actor] : []))

      // The effects of whoever fights, each loaded once.
      const wanted = new Set(['defeat'])
      for (const fighter of fighters) {
        const looks = sprites.attacks[fighter.species]
        if (looks) wanted.add(looks.basic.effect)
        if (looks && boss) wanted.add(looks.skill.effect)
      }
      const effects = new Map<string, LoadedEffect>()
      await Promise.all(
        [...wanted].map(async (id) => {
          const effect = sprites.effects[id]
          if (!effect) return
          try {
            effects.set(id, await loadEffect(effect))
          } catch {
            // A missing effect only costs its flourish.
          }
        }),
      )

      if (cancelled || !layers.current) {
        for (const actor of actors) freeActor(actor)
        for (const effect of effects.values()) freeEffect(effect)
        return
      }
      for (const actor of actors) {
        layers.current.actors.addChild(actor.root)
        layers.current.overlay.addChild(actor.hp, actor.label)
      }
      actorsRef.current = actors
      effectsRef.current = effects
    }

    void build().then(() => {
      for (const actor of previous) {
        actor.root.destroy({ children: true })
        actor.hp.destroy()
        actor.label.destroy({ children: true })
        freeActor(actor)
      }
      if (effectsRef.current !== previousEffects) {
        for (const effect of previousEffects.values()) freeEffect(effect)
      }
    })
    return () => {
      cancelled = true
    }
  }, [sceneKey, ready])

  // The map's walk, while a battle of that map is staged.
  const map = scene?.map
  useEffect(() => {
    const walk = map ? sprites.walks[map] : undefined
    if (!ready || !walk) return
    let cancelled = false
    const acquire = (file: string, bytes: number) => cache.acquire({ url: file, bytes })
    void Promise.all([
      acquire(walk.tile.file, walk.tile.bytes),
      ...walk.decor.map(({ file, bytes }) => acquire(file, bytes)),
      ...walk.details.map(({ file, bytes }) => acquire(file, bytes)),
    ]).then(
      ([tile, ...rest]) => {
        if (cancelled || !tile) {
          releaseWalk(walk)
          return
        }
        const decor = rest.slice(0, walk.decor.length)
        groundRef.current = { walk, tile, decor, details: rest.slice(walk.decor.length) }
      },
      () => {
        // Without its walk the stage keeps the map's still ground.
        releaseWalk(walk)
      },
    )
    return () => {
      cancelled = true
      if (groundRef.current?.walk === walk) {
        groundRef.current = null
        releaseWalk(walk)
      }
    }
  }, [map, ready])

  // The still ground shows only for a map without a walk.
  const background = scene && !sprites.walks[scene.map] ? sprites.backgrounds[scene.map] : undefined
  const style = background
    ? ({ '--battle-ground': `url("${background}")` } as CSSProperties)
    : undefined
  return (
    <div
      className={`battle-canvas${background ? ' battle-ground' : ''}`}
      style={style}
      ref={host}
    />
  )
}
