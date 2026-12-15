// Static shader sync in place of new Function, so the site's CSP can forbid eval.
import 'pixi.js/unsafe-eval'
import {
  type HubPoint,
  type HubPointId,
  type HubWalkerArt,
  hub,
  hubArt,
  type SpriteStrip,
  texts,
} from '@dmi/content'
import {
  Application,
  Assets,
  Container,
  type FederatedPointerEvent,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  Texture,
} from 'pixi.js'
import { useEffect, useRef } from 'react'
import { createSpriteCache } from '../battle/sprites'
import type { HubView } from './view'
import { createGrid, facingOf, groundDistance, route, type Spot, step, type Walker } from './walk'

const MAX_FPS = 30
// How close, on the ground, the Tamer has to be to talk to a point.
const REACH = 150
// The farm's zoom: the city at its own size on a PC, a little smaller on a phone.
const PHONE_BELOW_PX = 600
const PHONE_ZOOM = 0.75
// The Tamer stands under the middle: the plates over heads need room below the stage head,
// which takes more of a phone's short stage.
const CAMERA_Y = { pc: 0.62, phone: 0.72 }
const CAMERA_EASE = 8
// A ring on the ground has no body to measure: its plate floats this high over it.
const RING_PLATE_PX = 150
const EGG_PX = 38
const HEAL_MS = 1700
const MARK_MS = 700
const FONT = 'Saira Condensed'
const GOLD = 0xf2c230
const GOLD_LIGHT = 0xf7d35e
const INK = 0xf4f1e8
const POINT_ICON: Record<HubPointId, string> = {
  shop: 'items',
  eggs: 'eggs',
  hunts: 'hunts',
  maps: 'maps',
}

// Its own counts, apart from the battle's: the Hub and a battle never share a picture.
const cache = createSpriteCache<Texture>({
  load: (url) => Assets.load<Texture>(url),
  unload: (url) => {
    void Assets.unload(url)
  },
})

const eggFile = (line: string) => `/eggs/${line}.webp`
const iconFile = (icon: string) => `/icons/${icon}.webp`
const standOf = (point: HubPoint): Spot => ({
  x: point.x + point.stand.x,
  y: point.y + point.stand.y,
})
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
const touch = () => window.matchMedia?.('(hover: none)').matches ?? false

const KEYS: Record<string, [number, number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
}

/** The Hub in PixiJS: the city, its NPCs and the player's Tamer, walked by keys or pointer. */
export const PixiHub: HubView = ({ tamer, onPoint }) => {
  const host = useRef<HTMLDivElement>(null)
  const callbacks = useRef({ onPoint })
  callbacks.current = { onPoint }

  useEffect(() => {
    const element = host.current
    const art = hubArt.tamers[tamer] ?? Object.values(hubArt.tamers)[0]
    if (!element || !art) return
    let disposed = false
    let detach = () => {}
    const app = new Application()
    const observer = new ResizeObserver(() => app.queueResize?.())
    const wanted = new Map<string, number>()
    for (const { file, bytes } of [
      hubArt.ground,
      ...hubArt.art,
      ...art.facings,
      ...Object.values(hubArt.npcs),
    ]) {
      wanted.set(file, bytes)
    }
    // Eggs and icons are small pictures the rest of the site already shows.
    for (const point of hub.points) {
      for (const { line } of point.eggs ?? []) wanted.set(eggFile(line), 0)
    }
    for (const icon of Object.values(POINT_ICON)) wanted.set(iconFile(icon), 0)
    const urls = [...wanted.keys()]
    const loading = Promise.all(
      urls.map((url) => cache.acquire({ url, bytes: wanted.get(url) ?? 0 })),
    )
    const fonts = document.fonts.load(`700 15px "${FONT}"`).catch(() => [])

    void Promise.all([
      app.init({
        resizeTo: element,
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: window.devicePixelRatio,
      }),
      loading,
      fonts,
    ]).then(([, loaded]) => {
      if (disposed) {
        app.destroy(true)
        return
      }
      element.appendChild(app.canvas)
      app.ticker.maxFPS = MAX_FPS
      observer.observe(element)
      const textures = new Map(urls.map((url, index) => [url, loaded[index] ?? Texture.EMPTY]))
      detach = play(app, element, art, textures, (id) => callbacks.current.onPoint(id))
    })

    return () => {
      disposed = true
      observer.disconnect()
      detach()
      if (app.renderer) app.destroy(true, { children: true })
      // Released once loaded, so a quick remount (StrictMode, a fast return) keeps them.
      void loading
        .catch(() => [])
        .finally(() => {
          for (const url of urls) cache.release(url)
        })
    }
  }, [tamer])

  return <div className="hub-canvas" ref={host} aria-hidden="true" />
}

// Builds the city on `app` and runs it; returns what undoes the listeners it added.
function play(
  app: Application,
  element: HTMLElement,
  art: HubWalkerArt,
  textures: ReadonlyMap<string, Texture>,
  talkTo: (id: HubPointId) => void,
): () => void {
  const texture = (url: string) => textures.get(url) ?? Texture.EMPTY
  const grid = createGrid({
    rows: hubArt.grid.rows,
    cellWidth: hubArt.grid.cell.width,
    cellHeight: hubArt.grid.cell.height,
    spawn: hub.spawn,
    props: hub.points.flatMap((point) =>
      point.npc
        ? [point, ...(point.eggs ?? []).map((egg) => ({ x: point.x + egg.x, y: point.y + egg.y }))]
        : [],
    ),
  })

  const world = new Container()
  const ground = new Sprite(texture(hubArt.ground.file))
  const shadows = new Graphics()
  const floor = new Graphics()
  const actors = new Container()
  actors.sortableChildren = true
  const sparks = new Graphics()
  world.addChild(ground, shadows, floor, actors, sparks)
  const plateLayer = new Container()
  app.stage.addChild(world, plateLayer)

  for (const object of hubArt.objects) {
    const source = hubArt.art[object.art]
    if (!source) continue
    const whole = texture(source.file)
    const sprite = new Sprite(
      object.sliceLeft === undefined
        ? whole
        : new Texture({
            source: whole.source,
            frame: new Rectangle(object.sliceLeft, 0, object.width, source.height),
          }),
    )
    sprite.position.set(object.x, object.y)
    sprite.setSize(object.width, object.height)
    sprite.zIndex = object.depth
    actors.addChild(sprite)
  }

  const npcs: { sprite: Sprite; frames: Texture[]; fps: number }[] = []
  for (const point of hub.points) {
    const strip = point.npc ? hubArt.npcs[point.npc] : undefined
    if (!strip) continue
    const frames = framesOf(texture(strip.file), strip)
    const sprite = new Sprite(frames[0])
    sprite.anchor.set(strip.anchor.x / strip.frameWidth, strip.anchor.y / strip.frameHeight)
    sprite.position.set(point.x, point.y)
    sprite.zIndex = point.y
    sprite.eventMode = 'static'
    sprite.cursor = 'pointer'
    sprite.on('pointerdown', (event) => {
      event.stopPropagation()
      goTo(point)
    })
    actors.addChild(sprite)
    npcs.push({ sprite, frames, fps: strip.fps })
    shadow(shadows, point.x, point.y, Math.min(30, strip.frameWidth * 0.22))
    for (const egg of point.eggs ?? []) {
      const sprite = new Sprite(texture(eggFile(egg.line)))
      sprite.anchor.set(0.5, 0.95)
      sprite.setSize(EGG_PX, EGG_PX)
      sprite.position.set(point.x + egg.x, point.y + egg.y)
      sprite.zIndex = point.y + egg.y
      actors.addChild(sprite)
      shadow(shadows, point.x + egg.x, point.y + egg.y, 13)
    }
  }

  const facings = art.facings.map((strip) => ({
    strip,
    frames: framesOf(texture(strip.file), strip),
  }))
  const body = new Sprite(facings[2]?.frames[0])
  actors.addChild(body)

  const plates = hub.points.map((point) =>
    makePlate(point, texture(iconFile(POINT_ICON[point.id]))),
  )
  for (const plate of plates) {
    plate.root.on('pointerdown', (event) => {
      event.stopPropagation()
      goTo(plate.point)
    })
    plateLayer.addChild(plate.root)
  }

  let me: Walker = { ...hub.spawn, facing: 2, moving: false, path: [] }
  let goal: HubPoint | null = null
  let time = 0
  const arrivedAt = performance.now()
  const mark = { x: 0, y: 0, at: Number.NEGATIVE_INFINITY }
  const camera = { x: Number.NaN, y: 0, zoom: 1 }
  const held = new Set<string>()

  function near(): HubPoint | null {
    let best: HubPoint | null = null
    let bestDistance = REACH
    for (const point of hub.points) {
      const distance = groundDistance(me, point)
      if (distance < bestDistance) {
        bestDistance = distance
        best = point
      }
    }
    return best
  }

  function talk(point: HubPoint) {
    goal = null
    me = {
      ...me,
      moving: false,
      path: [],
      facing: point.npc ? facingOf(point.x - me.x, point.y - me.y) : me.facing,
    }
    talkTo(point.id)
  }

  function goTo(point: HubPoint) {
    if (groundDistance(me, point) < REACH) {
      talk(point)
      return
    }
    me = { ...me, path: route(grid, me, standOf(point)) }
    goal = point
  }

  app.stage.eventMode = 'static'
  app.stage.hitArea = app.screen
  app.stage.on('pointerdown', (event: FederatedPointerEvent) => {
    const at = world.toLocal(event.global)
    const path = route(grid, me, at)
    me = { ...me, path }
    goal = null
    const end = path.at(-1)
    if (end) Object.assign(mark, { x: end.x, y: end.y, at: performance.now() })
  })

  // Keys belong to the Hub only while nothing else has the focus, so a window's own controls
  // keep their arrows and letters.
  const ours = (event: KeyboardEvent) =>
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    (event.target === document.body ||
      (event.target instanceof Node && element.contains(event.target)))
  const onKeyDown = (event: KeyboardEvent) => {
    if (!ours(event)) return
    if (KEYS[event.code]) {
      held.add(event.code)
      event.preventDefault()
      return
    }
    if (event.code === 'KeyE' && !event.repeat) {
      const point = near()
      if (point) talk(point)
    }
  }
  const onKeyUp = (event: KeyboardEvent) => held.delete(event.code)
  const onBlur = () => held.clear()
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') app.ticker.stop()
    else app.ticker.start()
  }
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)
  document.addEventListener('visibilitychange', onVisibility)

  app.ticker.add((ticker) => {
    const seconds = Math.min(0.05, ticker.deltaMS / 1000)
    time += seconds
    let x = 0
    let y = 0
    for (const code of held) {
      x += KEYS[code]?.[0] ?? 0
      y += KEYS[code]?.[1] ?? 0
    }
    if (x || y) goal = null
    me = step(grid, me, seconds, { x: Math.sign(x), y: Math.sign(y) })
    if (goal && !me.path.length) {
      const point = goal
      goal = null
      if (groundDistance(me, point) < REACH) talk(point)
    }

    const facing = facings[me.facing] ?? facings[0]
    if (facing) {
      const run = me.moving ? art.run : art.idle
      const frame = run.first + (Math.floor(time * run.fps) % run.count)
      body.texture = facing.frames[frame] ?? Texture.EMPTY
      body.anchor.set(
        facing.strip.anchor.x / facing.strip.frameWidth,
        facing.strip.anchor.y / facing.strip.frameHeight,
      )
    }
    body.position.set(me.x, me.y)
    body.zIndex = me.y
    for (const npc of npcs) {
      npc.sprite.texture =
        npc.frames[Math.floor(time * npc.fps) % npc.frames.length] ?? Texture.EMPTY
    }

    const now = performance.now()
    const calm = still()
    floor.clear()
    shadow(floor, me.x, me.y, 20)
    const pulse = calm ? 1 : 0.5 + 0.5 * Math.sin(time * 2.4)
    for (const point of hub.points) {
      if (point.npc) continue
      floor
        .ellipse(point.x, point.y, 40 + pulse * 5, 20 + pulse * 2.5)
        .fill({ color: GOLD_LIGHT, alpha: 0.1 + pulse * 0.1 })
        .stroke({ width: 3, color: GOLD_LIGHT, alpha: 0.55 + pulse * 0.4 })
    }
    const markAge = (now - mark.at) / MARK_MS
    if (markAge < 1) {
      floor
        .ellipse(mark.x, mark.y, 8 + markAge * 21, 4 + markAge * 10)
        .stroke({ width: 2, color: 0xffffff, alpha: 0.8 * (1 - markAge) })
    }
    drawHealing(sparks, me, (now - arrivedAt) / HEAL_MS, calm)

    const phone = element.clientWidth < PHONE_BELOW_PX
    const zoom = phone ? PHONE_ZOOM : 1
    const viewWidth = app.screen.width / zoom
    const viewHeight = app.screen.height / zoom
    const wantX = clamp(me.x - viewWidth / 2, 0, hubArt.ground.width - viewWidth)
    const wantY = clamp(
      me.y - viewHeight * (phone ? CAMERA_Y.phone : CAMERA_Y.pc),
      0,
      hubArt.ground.height - viewHeight,
    )
    if (Number.isNaN(camera.x) || calm || zoom !== camera.zoom) {
      Object.assign(camera, { x: wantX, y: wantY, zoom })
    } else {
      const ease = 1 - Math.exp(-seconds * CAMERA_EASE)
      camera.x += (wantX - camera.x) * ease
      camera.y += (wantY - camera.y) * ease
    }
    world.scale.set(zoom)
    world.position.set(Math.round(-camera.x * zoom), Math.round(-camera.y * zoom))

    const active = near()
    const keycap = !touch()
    for (const plate of plates) {
      const on = plate.point === active
      plate.paint(on, on && keycap)
      const tall = plate.tall
      const bob = on && !calm ? 3 + Math.sin(time * 5) * 2 : 0
      plate.root.position.set(
        Math.round((plate.point.x - camera.x) * zoom),
        Math.round((plate.point.y - tall - 12 - camera.y) * zoom - bob),
      )
    }
  })

  return () => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onBlur)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

function framesOf(base: Texture, strip: SpriteStrip): Texture[] {
  return Array.from(
    { length: strip.frames },
    (_, index) =>
      new Texture({
        source: base.source,
        frame: new Rectangle(index * strip.frameWidth, 0, strip.frameWidth, strip.frameHeight),
      }),
  )
}

function shadow(graphics: Graphics, x: number, y: number, wide: number) {
  graphics.ellipse(x, y, wide, wide * 0.42).fill({ color: 0x0a1410, alpha: 0.3 })
}

// Green crosses rise around the Tamer for a moment after it arrives: the team was healed.
function drawHealing(graphics: Graphics, at: Spot, progress: number, calm: boolean) {
  graphics.clear()
  if (progress >= 1 || calm) return
  for (let index = 0; index < 14; index++) {
    const age = (progress * 2.2 + index / 10) % 1
    const x = at.x + Math.sin(index * 2.4) * 30
    const y = at.y - 20 - ((index * 37) % 90) - age * 34
    const arm = 5 * (1 - age * 0.4)
    const alpha = (1 - age) * (1 - progress)
    graphics
      .moveTo(x - arm, y)
      .lineTo(x + arm, y)
      .moveTo(x, y - arm)
      .lineTo(x, y + arm)
      .stroke({ width: 2.5, color: 0x96f5aa, alpha, cap: 'round' })
  }
}

// A point's name over its head: an icon, the name and, while the Tamer is close on a PC, the key.
function makePlate(point: HubPoint, icon: Texture) {
  const root = new Container()
  root.eventMode = 'static'
  root.cursor = 'pointer'
  const back = new Graphics()
  const picture = new Sprite(icon)
  picture.setSize(20, 20)
  const label = new Text({
    text: texts.ui.hub.points[point.id].toUpperCase(),
    style: { fontFamily: FONT, fontSize: 15, fontWeight: '700', fill: INK, letterSpacing: 0.4 },
  })
  label.anchor.set(0, 0.5)
  const key = new Container()
  const keyBack = new Graphics().roundRect(0, 0, 20, 20, 5).fill({ color: GOLD })
  const keyText = new Text({
    text: texts.ui.hub.talkKey,
    style: { fontFamily: FONT, fontSize: 15, fontWeight: '700', fill: 0x1d2430 },
  })
  keyText.anchor.set(0.5)
  keyText.position.set(10, 10)
  key.addChild(keyBack, keyText)
  root.addChild(back, picture, label, key)

  const height = 30
  const strip = point.npc ? hubArt.npcs[point.npc] : undefined
  let painted: string | null = null
  return {
    point,
    root,
    // The plate floats over the NPC's head, or over the ring by a fixed height.
    tall: strip ? strip.anchor.y : RING_PLATE_PX,
    paint(active: boolean, withKey: boolean) {
      const state = `${active}-${withKey}`
      if (state === painted) return
      painted = state
      const width = 12 + 20 + 6 + Math.ceil(label.width) + 12 + (withKey ? 26 : 0)
      const left = -width / 2
      back
        .clear()
        .roundRect(left, -height, width, height, 10)
        .fill({ color: active ? 0x1d2430 : 0x141c26, alpha: active ? 0.96 : 0.8 })
        .stroke({
          width: active ? 2 : 1,
          color: active ? GOLD : 0xffffff,
          alpha: active ? 1 : 0.22,
        })
      picture.position.set(left + 10, -height + 5)
      label.position.set(left + 36, -height / 2 + 1)
      label.style.fill = active ? GOLD_LIGHT : INK
      key.visible = withKey
      key.position.set(left + width - 30, -height + 5)
      root.hitArea = new Rectangle(left - 6, -height - 6, width + 12, height + 12)
    },
  }
}

function clamp(value: number, min: number, max: number): number {
  return max < min ? (min + max) / 2 : Math.min(max, Math.max(min, value))
}
