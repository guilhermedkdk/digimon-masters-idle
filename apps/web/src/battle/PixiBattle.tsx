// Static shader sync in place of new Function, so the site's CSP can forbid eval.
import 'pixi.js/unsafe-eval'
import {
  type Animation,
  type AttackLook,
  type Direction,
  type EffectStrip,
  mapArt,
  type SpriteStrip,
  sprites,
  texts,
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
} from 'pixi.js'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { BossShow } from './BossShow'
import { fieldOf, speciesLook, standAt } from './field'
import { createLife, type Life } from './life'
import { createMapStage, type MapStage } from './mapStage'
import { type BattleScene, type BattleView, refKey, type StageEffects } from './scene'
import { outroAt, showAt, walkWindow } from './show'
import { createSpriteCache } from './sprites'
import { type Float, frameAt, type Mark, type Pose, type Pulse, type Strike } from './staging'
import { placeOf, shotAhead, shotsAt, spotOf, walkAt, walkMsTo } from './walk'

const MAX_FPS = 30
const FLOATS = 12
const TAGS = 6
const EFFECTS = 16
const GLOWS = 16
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
// Under a boss HUD the numbers start this far below the names' line.
const FLOOR_TO_FLOATS_PX = 30
// The VS cut takes the fighters away and gives them back over this long.
const VEIL_MS = 180
// A won boss fight: each ally hops twice, one slot after the other.
const HOP_LEAD_MS = 500
const HOP_STAGGER_MS = 110
const HOP_MS = 380
const HOP_ART_PX = 16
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
// A blow that lands shakes the stage for an instant: harder when the team's own blow lands.
const SHAKE_MS = 150
const SHAKE_ART_PX = { dealt: 3.2, taken: 1.4, most: 4 }
// The next stretch's art comes in this long before the battle ends: early enough to be there for
// the walk into it, late enough that a whole battle does not hold two stretches.
const AHEAD_MS = 2500
// The enemies notice the team as it arrives: a mark over the one in front.
const ALERT_MS = 620

const ALL_EFFECTS: StageEffects = { impact: true, ambient: true }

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
  // How much its species is drawn off its art (`stageScale`).
  look: number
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
  // The painted map: its ground under everything, its objects among the fighters.
  map: MapStage
  life: Life
  alert: Text
  actors: Container
  effects: Sprite[]
  glows: Sprite[]
  overlay: Container
  floats: Text[]
  tags: Text[]
}

interface FrameRefs {
  layers: Layers | null
  scene: BattleScene | null
  actors: Actor[]
  effects: Map<string, LoadedEffect>
  ended: { current: string | null }
  // How far the VS cut has taken the fighters away, from 0 to 1.
  veil: { current: number }
  callbacks: {
    serverNow: () => number
    onEnd: (key: string) => void
    floor: { readonly current: number | null } | undefined
    effects: StageEffects
  }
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
  ready.alert.visible = false
  if (!current) {
    // With no battle on, nothing of the map stays in memory (docs/SPEC.md, Arte e leveza).
    ready.map.clear()
    ready.life.hide()
    app.stage.position.set(0, 0)
    return
  }

  const now = refs.callbacks.serverNow()
  const battleTime = Math.max(0, now - current.startsAt)
  const frame = frameAt({ log: current.log, atMs: battleTime })
  // Between battles the team walks along the map's path to the stop where the next enemies wait.
  const phase = current.staging ? showAt(current, now) : null
  const route = sprites.walks[current.map]
  const pace = { in: walkMsTo(route, current.index), out: walkMsTo(route, current.index + 1) }
  const walk = walkAt(current.staging ? { ...current, ...walkWindow(current) } : current, now, pace)
  const field = fieldOf(width, height)
  const { zoom, labelScale } = field
  // The stretches under the team, and the enemies' own stop on theirs: still up the way while
  // the team walks there, left behind once it walks on.
  const shots = route ? shotsAt(route, walk.stop) : []
  const place = route ? placeOf(route, current.index) : null
  const own = place ? shots.find(({ run }) => run === place.run) : undefined
  const spot = route && place ? spotOf(route, place) : null
  const lead =
    own && spot ? { x: (spot.x - own.x) * zoom, y: (spot.y - own.y) * zoom } : { x: 0, y: 0 }
  // While two stretches dissolve the enemies fade with the one they stand on.
  const over = shots.length > 1 ? (shots.at(-1)?.alpha ?? 1) : 1
  const ownSolid =
    route && !own ? 0 : shots.length > 1 ? (own === shots.at(-1) ? over : 1 - over) : 1
  if (route) {
    ready.map.show({
      map: current.map,
      walk: route,
      shots,
      ahead: battleTime > current.log.endMs - AHEAD_MS ? shotAhead(route, current.index) : null,
      field,
    })
  } else ready.map.clear()
  // For checking the walk from the console.
  if (import.meta.env.DEV) {
    Object.assign(window, {
      __dmiWalk: {
        stop: walk.stop,
        shots,
        key: current.key,
        battleMs: now - current.startsAt,
      },
    })
  }
  if (frame.over && refs.ended.current !== current.key) {
    refs.ended.current = current.key
    refs.callbacks.onEnd(current.key)
  }

  const byKey = new Map(refs.actors.map((actor) => [actor.key, actor]))
  // A boss HUD pushes the names and the numbers down, clear of its plates.
  const floor = refs.callbacks.floor?.current ?? null
  const labelMin = floor ?? LABEL_MIN_PX
  const floatMin = floor === null ? HEAD_PX : floor + FLOOR_TO_FLOATS_PX
  const veilStep = app.ticker.deltaMS / VEIL_MS
  refs.veil.current = Math.min(
    1,
    Math.max(0, refs.veil.current + (phase?.veiled ? veilStep : -veilStep)),
  )
  const unveiled = 1 - refs.veil.current
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const { effects } = refs.callbacks
  let shakeX = 0
  let shakeY = 0
  if (effects.impact && !still) {
    for (const strike of frame.strikes) {
      if (strike.cause === 'dot' || strike.age < 0 || strike.age > SHAKE_MS) continue
      const power =
        (strike.target.side === 'enemy' ? SHAKE_ART_PX.dealt : SHAKE_ART_PX.taken) *
        (1 - strike.age / SHAKE_MS)
      shakeX += Math.sin(strike.age * 0.19) * power
      shakeY += Math.cos(strike.age * 0.23) * power * 0.6
    }
  }
  const hold = (value: number) =>
    Math.round(Math.min(SHAKE_ART_PX.most, Math.max(-SHAKE_ART_PX.most, value)) * zoom)
  app.stage.position.set(hold(shakeX), hold(shakeY))
  const hopping =
    current.staging?.outro && current.log.outcome === 'victory' && !still
      ? now - outroAt(current) + HOP_LEAD_MS
      : -1
  // Where each fighter's chest is this frame, for effects to land on.
  const chest = new Map<
    string,
    { x: number; y: number; tall: number; wide: number; foot: number }
  >()
  const feet: { x: number; y: number; slot: number }[] = []

  for (const actor of refs.actors) {
    const staged = frame.fighters.find(({ ref }) => refKey(ref) === actor.key)
    const idle = actor.strips.idle?.strip
    const stand = standAt(field, {
      side: actor.side,
      slot: actor.slot,
      size: actor.size,
      look: actor.look,
      idle,
    })
    const { y, artScale, tall: idleTall, wide: idleWide } = stand
    if (!staged) {
      actor.root.visible = false
      actor.label.visible = false
      actor.hp.visible = false
      continue
    }
    const enemy = actor.side === 'enemy'
    const coming = enemy ? Math.max(0, current.index - walk.stop) : 0
    const x = stand.x + (enemy ? lead.x : 0)
    const drawnY = y + (enemy ? lead.y : 0)
    actor.root.position.set(x, drawnY)
    // Odd, so on one line with a map object the fighter stands in front.
    actor.root.zIndex = Math.round(drawnY) * 2 + 1
    actor.root.alpha = unveiled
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
    const nearing = Math.min(1, Math.max(0, (1 - coming) * 3)) * (enemy ? ownSolid : 1)
    const presence = (deleting > 0 ? Math.max(0, 1 - deleting / (DELETE_MS * 0.7)) : 1) * nearing
    actor.body.alpha = presence
    actor.flash.alpha =
      staged.hurtAge !== null && staged.hurtAge < FLASH_MS
        ? 0.75 * (1 - staged.hurtAge / FLASH_MS) * presence
        : 0

    if (shown) ground(actor, shown, artScale, idleTall, presence)
    const since = hopping - (actor.slot - 1) * HOP_STAGGER_MS
    const hop =
      actor.side === 'ally' && staged.pose === 'idle' && !walking && since > 0 && since < HOP_MS * 2
        ? Math.abs(Math.sin((since / HOP_MS) * Math.PI)) * HOP_ART_PX * zoom
        : 0
    actor.body.y = -hop
    actor.flash.y = -hop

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
        sprite.scale.set(Math.max(idleTall * 1.3, 70 * zoom) / effect.height)
        sprite.rotation = 0
        sprite.alpha = 1
        sprite.blendMode = 'normal'
      }
    }

    // Name and bar float above the idle height, so they hold still through the actions.
    const top = Math.max(-idleTall - 12, labelMin - y)
    chest.set(actor.key, {
      x,
      y: drawnY - idleTall * 0.5,
      tall: idleTall,
      wide: idleWide,
      foot: drawnY,
    })
    if (walking) feet.push({ x, y: drawnY, slot: actor.slot })
    const barWidth = 64
    const ratio = staged.maxHp > 0 ? staged.hp / staged.maxHp : 0
    const trail = staged.maxHp > 0 ? staged.trailHp / staged.maxHp : 0
    // An enemy on its way in shows its name and bar only as it arrives.
    const shownTag = presence * (1 - coming) ** 3 * unveiled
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
    const size = zoom * 78 * (look?.scale ?? 1) * (strike.cause === 'skill' ? 1.15 : 1)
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

  const part = walk.stop - Math.floor(walk.stop)
  const walkMs = walk.stop < current.index ? pace.in : pace.out
  ready.life.draw({
    air: mapArt[current.map]?.air ?? 'motes',
    field,
    now,
    travel: walk.stop,
    ambient: effects.ambient && !still,
    impact: effects.impact && !still,
    blows: frame.strikes.flatMap((strike) => {
      const target = strike.cause === 'dot' ? undefined : chest.get(refKey(strike.target))
      return target ? [{ x: target.x, y: target.foot, age: strike.age }] : []
    }),
    steps: walk.walking && !still ? { feet, walkedMs: part * walkMs, walkMs } : null,
  })

  // A farm encounter opens with the enemies noticing the team.
  const front = chest.get(refKey({ side: 'enemy', slot: 1 }))
  const noticed = now - current.startsAt
  if (front && current.mode === 'farm' && noticed >= 0 && noticed < ALERT_MS && !still) {
    const t = noticed / ALERT_MS
    const pop = Math.min(1, t / 0.25)
    ready.alert.visible = true
    ready.alert.alpha = t > 0.75 ? (1 - t) / 0.25 : 1
    ready.alert.scale.set(labelScale * (0.6 + 0.4 * pop))
    ready.alert.position.set(
      front.x,
      Math.max(front.foot - front.tall - 34, labelMin + 20) - (1 - pop) * 8,
    )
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
    const top = Math.max(anchor.y, floatMin)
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
}

/** The battle display, drawn with PixiJS from the scene's log on the server clock. */
export const PixiBattle: BattleView = ({
  scene,
  serverNow,
  onEnd,
  bill,
  effects = ALL_EFFECTS,
}) => {
  const host = useRef<HTMLDivElement>(null)
  const appRef = useRef<Application | null>(null)
  const layers = useRef<Layers | null>(null)
  const sceneRef = useRef<BattleScene | null>(scene)
  const actorsRef = useRef<Actor[]>([])
  const effectsRef = useRef<Map<string, LoadedEffect>>(new Map())
  const glowRef = useRef<Texture | null>(null)
  const ended = useRef<string | null>(null)
  const veil = useRef(0)
  // Where the boss HUD ends, which it measures and the frames read.
  const floor = useRef<number | null>(null)
  // Flips once PixiJS is up, so a scene that arrived during init gets its fighters.
  const [ready, setReady] = useState(false)
  const callbacks = useRef({ serverNow, onEnd, floor, effects })
  callbacks.current = { serverNow, onEnd, floor, effects }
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
      const dustLayer = new Container()
      const actors = new Container()
      actors.sortableChildren = true
      const shadeLayer = new Container()
      const airLayer = new Container()
      const glowLayer = new Container()
      const glow = glowTexture()
      glowRef.current = glow
      const map = createMapStage({ ground: groundLayer, standing: actors, cache })
      const life = createLife({ dust: dustLayer, shade: shadeLayer, air: airLayer, glow })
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
      const alert = new Text({
        text: '!',
        style: {
          fontFamily: FONT,
          fontSize: 30,
          fontWeight: '800',
          fill: 0xffd23f,
          stroke: { color: 0x6b1410, width: 5 },
        },
      })
      alert.anchor.set(0.5, 1)
      alert.visible = false
      textLayer.addChild(alert)
      app.stage.addChild(
        groundLayer,
        dustLayer,
        actors,
        shadeLayer,
        effectLayer,
        glowLayer,
        airLayer,
        overlay,
        textLayer,
      )
      layers.current = {
        map,
        life,
        alert,
        actors,
        effects,
        glows,
        overlay,
        floats,
        tags,
      }
      appRef.current = app
      setReady(true)
      app.ticker.add(() =>
        drawFrame(app, {
          layers: layers.current,
          scene: sceneRef.current,
          actors: actorsRef.current,
          effects: effectsRef.current,
          ended,
          veil,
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
      layers.current?.map.clear()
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
            look: speciesLook(fighter.species),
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

  // The still ground shows only for a map without a walk.
  const background = scene && !sprites.walks[scene.map] ? sprites.backgrounds[scene.map] : undefined
  const style = background
    ? ({ '--battle-ground': `url("${background}")` } as CSSProperties)
    : undefined
  return (
    <>
      <div
        className={`battle-canvas${background ? ' battle-ground' : ''}`}
        style={style}
        ref={host}
      />
      {scene?.staging && bill ? (
        <BossShow scene={scene} serverNow={serverNow} floor={floor} bill={bill} />
      ) : null}
    </>
  )
}
