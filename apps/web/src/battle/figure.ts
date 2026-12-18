import { type ShadowStrip, type SpriteStrip, walkStep } from '@dmi/content'
import type { Sprite, Texture } from 'pixi.js'

// The battle's diagonal on the stage, down for each pixel across: the path the team walks, and the
// line both sides face each other and lunge along.
const DIAGONAL = walkStep[1] / walkStep[0]

// The cast shadow: how dark, how flat on the ground and how far it leans from the light.
const SHADOW_ALPHA = 0.5
const SHADOW_FLAT = 0.62
const SHADOW_SKEW = -1.15
// The soft dark patch right under the feet: how dark, and how flat on the ground.
const CONTACT_ALPHA = 0.55
const CONTACT_FLAT = 0.3
// How dark an artist's shadow lies on the ground. It falls behind the body, so most of it is
// hidden: under a Digimon the patch is lighter and spans this much of the idle art.
const SHADE_ALPHA = 0.6
const SHADE_CONTACT_ALPHA = 0.5
const SHADE_CONTACT_WIDE = 0.6

/** One frame of an artist's shadows, ready to draw. */
export interface Shade {
  strip: ShadowStrip
  texture: Texture
}

/** One frame of a strip, ready to draw, with the artist's shadow of that very frame when it has one. */
export interface Shown {
  strip: SpriteStrip
  texture: Texture
  shade?: Shade
}

/** What stands on the field: the drawing, its cast shadow and the dark patch under its feet. */
export interface Figure {
  body: Sprite
  shadow: Sprite
  contact: Sprite
}

/** Puts a frame on a sprite, its ground point on the sprite's origin, at `artScale` stage pixels per art pixel. */
export function show(sprite: Sprite, shown: Shown | Shade, artScale: number) {
  const { strip, texture } = shown
  sprite.texture = texture
  sprite.anchor.set(strip.anchor.x / strip.frameWidth, strip.anchor.y / strip.frameHeight)
  sprite.scale.set(artScale / strip.scale)
}

/**
 * How far an action's drawing has gone from the pose its strip opens with, in strip pixels. An
 * action's frames are cut to their drawing, and the first is the standing pose the shadow was cast
 * by. A lunge runs along the battle's diagonal, so the drawing's middle `across` says how far
 * `along` the ground it went, up or down the stage; what its lowest pixel rises above that is a
 * leap, `up`.
 */
export function driftOf(
  strip: Pick<SpriteStrip, 'trim'>,
  drawn: { x: number; y: number; width: number; height: number } | null | undefined,
): { across: number; along: number; up: number } {
  const first = strip.trim?.[0]
  if (!first || !drawn) return { across: 0, along: 0, up: 0 }
  const across = drawn.x + drawn.width / 2 - (first.left + first.width / 2)
  const along = across * DIAGONAL
  const sunk = drawn.y + drawn.height - (first.top + first.height)
  return { across, along, up: Math.max(0, along - sunk) }
}

/**
 * Lays a Digimon's shadow on the ground: the artist's own for a frame that stands or walks, and
 * `standing` under an action, whose sheets bring none. That one slides along the ground with the
 * drawing as it lunges or falls; a drawing that leaps leaves it there, lighter. The patch under
 * the feet goes with it. `idle` is the size of the idle art on the stage.
 */
export function layShadow(
  figure: Pick<Figure, 'shadow' | 'contact'>,
  shown: Shown,
  standing: Shade | undefined,
  artScale: number,
  idle: { tall: number; wide: number },
  presence: number,
) {
  const { shadow, contact } = figure
  const shade = shown.shade ?? standing
  shadow.visible = shade !== undefined
  contact.visible = shade !== undefined
  if (!shade) return
  show(shadow, shade, artScale)
  const drift = driftOf(shown.shade ? {} : shown.strip, shown.texture.trim)
  const scale = artScale / shown.strip.scale
  shadow.position.set(drift.across * scale, drift.along * scale)
  const high = Math.min(1, (drift.up * scale) / Math.max(1, idle.tall * 0.9))
  shadow.alpha = SHADE_ALPHA * (1 - high * 0.6) * presence

  const wide = idle.wide * SHADE_CONTACT_WIDE * (1 - high * 0.4)
  contact.position.copyFrom(shadow.position)
  contact.scale.set(wide / 64, (wide * CONTACT_FLAT) / 64)
  contact.alpha = SHADE_CONTACT_ALPHA * (1 - high * 0.7) * presence
}

/**
 * Sets a figure without shadows of its own on the ground: the Tamer. The shadow is the frame
 * itself, flattened and leaning away from the light. When the drawing leaves the ground the
 * shadow stays on it, thinner, and the dark patch under the feet shrinks.
 */
export function ground(
  figure: Figure,
  shown: Shown,
  artScale: number,
  idleTall: number,
  presence: number,
) {
  const { strip, texture } = shown
  const scale = artScale / strip.scale
  const trim = texture.trim
  const left = trim ? trim.x : 0
  const drawn = trim ? trim.width : strip.frameWidth
  const bottom = trim ? trim.y + trim.height : strip.frameHeight
  const lift = Math.max(0, strip.anchor.y - bottom)
  const high = Math.min(1, (lift * scale) / Math.max(1, idleTall * 0.9))

  const { shadow, contact } = figure
  shadow.texture = texture
  shadow.anchor.copyFrom(figure.body.anchor)
  shadow.scale.set(scale, scale * SHADOW_FLAT)
  shadow.skew.x = SHADOW_SKEW
  const squash = scale * SHADOW_FLAT * lift
  shadow.position.set(Math.sin(SHADOW_SKEW) * squash, Math.cos(SHADOW_SKEW) * squash)
  shadow.alpha = SHADOW_ALPHA * (1 - high * 0.6) * presence

  const centre = (left + drawn / 2 - strip.anchor.x) * scale
  const wide = drawn * scale * 0.7 * (1 - high * 0.4)
  contact.position.set(centre, 0)
  contact.scale.set(wide / 64, (wide * CONTACT_FLAT) / 64)
  contact.alpha = CONTACT_ALPHA * (1 - high * 0.7) * presence
}

/** A hop of joy takes this long; a win is two of them. */
export const HOP_MS = 380
const HOP_ART_PX = 16

/** How high the feet are `since` ms into the two hops of a win, in art pixels; 0 outside them. */
export function hopAt(since: number): number {
  return since > 0 && since < HOP_MS * 2
    ? Math.abs(Math.sin((since / HOP_MS) * Math.PI)) * HOP_ART_PX
    : 0
}
