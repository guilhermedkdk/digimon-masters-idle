import { type Animation, type Direction, type SpriteStrip, sprites } from '@dmi/content'
import { Application, Assets, Container, Graphics, Rectangle, Sprite, Text, Texture } from 'pixi.js'
import { useEffect, useRef, useState } from 'react'
import { type BattleScene, type BattleView, refKey } from './scene'
import { createSpriteCache } from './sprites'
import { frameAt, type Mark } from './staging'

const MAX_FPS = 30
const FLOATS = 12

// Floor tint per map, from its biome.
const FLOOR: Record<string, number> = {
  forest: 0x39d98a,
  wind: 0x5ad1ff,
  earth: 0xffb65a,
  cave: 0xb98aff,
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

interface Actor {
  key: string
  side: 'ally' | 'enemy'
  slot: number
  size: number
  strips: Partial<Record<Animation, LoadedStrip>>
  root: Container
  shadow: Graphics
  body: Sprite
  hp: Graphics
}

// Battle positions as fractions of the stage, slot 1 in front. Allies stand lower right, their
// backs to the camera; enemies upper left, facing it.
const SPOTS: Record<'ally' | 'enemy', [number, number][]> = {
  ally: [
    [0.6, 0.82],
    [0.76, 0.7],
    [0.82, 0.93],
  ],
  enemy: [
    [0.36, 0.55],
    [0.2, 0.46],
    [0.18, 0.66],
  ],
}

const FLOAT_COLOR = { damage: 0xff7a88, heal: 0x6dffa8, shield: 0x5ad1ff } as const

const MARK_COLOR: Record<Mark, number> = {
  buff: 0x4fe08a,
  debuff: 0xff5f73,
  shield: 0x5ad1ff,
  control: 0xffd23f,
  dot: 0xb98aff,
  conversion: 0xff8a3d,
}

// A 6px glyph per running effect, so each reads by shape as well as by color.
function drawMark(graphics: Graphics, mark: Mark, x: number, y: number) {
  const color = MARK_COLOR[mark]
  if (mark === 'buff' || mark === 'conversion') graphics.poly([x, y + 6, x + 3, y, x + 6, y + 6])
  else if (mark === 'debuff') graphics.poly([x, y, x + 6, y, x + 3, y + 6])
  else if (mark === 'shield') graphics.poly([x + 3, y, x + 6, y + 3, x + 3, y + 6, x, y + 3])
  else if (mark === 'dot') graphics.circle(x + 3, y + 3, 3)
  else graphics.rect(x, y, 6, 6)
  graphics.fill({ color })
}

function drawFloor(floor: Graphics, width: number, height: number, tint: number) {
  floor.clear()
  const step = Math.max(28, Math.round(width / 18))
  // An isometric grid: two families of diagonal lines across the stage.
  for (let x = -height * 2; x < width + height * 2; x += step) {
    floor.moveTo(x, height).lineTo(x + height * 2, 0)
    floor.moveTo(x, 0).lineTo(x + height * 2, height)
  }
  floor.stroke({ width: 1, color: tint, alpha: 0.12 })
  floor.ellipse(width * 0.5, height * 0.68, width * 0.42, height * 0.26)
  floor.stroke({ width: 2, color: tint, alpha: 0.25 })
}

// The panels' segmented bar rhythm: 7px of fill, then a 1px gap.
function segment(graphics: Graphics, x: number, y: number, width: number, height: number) {
  for (let gap = x + 7; gap < x + width; gap += 8) graphics.rect(gap, y, 1, height)
  graphics.fill({ color: 0x050a1a })
}

async function loadStrip(strip: SpriteStrip): Promise<LoadedStrip> {
  const base = await cache.acquire({ url: strip.file, bytes: strip.bytes })
  const frames = Array.from(
    { length: strip.frames },
    (_, index) =>
      new Texture({
        source: base.source,
        frame: new Rectangle(index * strip.frameWidth, 0, strip.frameWidth, strip.frameHeight),
      }),
  )
  return { strip, frames }
}

function freeStrip(loaded: LoadedStrip) {
  for (const frame of loaded.frames) frame.destroy(false)
  cache.release(loaded.strip.file)
}

interface Layers {
  floor: Graphics
  actors: Container
  floats: Text[]
  energy: Graphics
}

interface FrameRefs {
  layers: Layers | null
  scene: BattleScene | null
  actors: Actor[]
  ended: { current: string | null }
  callbacks: { serverNow: () => number; onEnd: (key: string) => void }
}

function drawFrame(app: Application, refs: FrameRefs) {
  const ready = refs.layers
  const current = refs.scene
  if (!ready) return
  const { width, height } = app.screen
  drawFloor(ready.floor, width, height, FLOOR[current?.map ?? ''] ?? 0x47d4ff)
  for (const text of ready.floats) text.visible = false
  if (!current) {
    ready.energy.clear()
    return
  }

  const battleTime = Math.max(0, refs.callbacks.serverNow() - current.startsAt)
  const frame = frameAt({
    log: current.log,
    atMs: battleTime,
    skillMs: (ref) => current.skillMs[refKey(ref)] ?? 0,
  })
  if (frame.over && refs.ended.current !== current.key) {
    refs.ended.current = current.key
    refs.callbacks.onEnd(current.key)
  }

  const unit = height / 250
  for (const actor of refs.actors) {
    const staged = frame.fighters.find(({ ref }) => refKey(ref) === actor.key)
    const spot = SPOTS[actor.side][actor.slot - 1] ?? [0.5, 0.5]
    const x = spot[0] * width
    const y = spot[1] * height
    actor.root.position.set(x, y)
    actor.root.zIndex = Math.round(y)
    if (!staged) continue

    const loaded = actor.strips[staged.pose] ?? actor.strips.idle
    if (loaded) {
      const elapsed = Math.max(0, battleTime - staged.poseStartedAt)
      const step = Math.floor((elapsed / 1000) * loaded.strip.fps)
      const index =
        staged.pose === 'idle'
          ? step % loaded.strip.frames
          : Math.min(step, loaded.strip.frames - 1)
      actor.body.texture = loaded.frames[index] ?? actor.body.texture
      actor.body.anchor.set(
        loaded.strip.anchor.x / loaded.strip.frameWidth,
        loaded.strip.anchor.y / loaded.strip.frameHeight,
      )
    }
    const scale = unit * (actor.size / 100)
    actor.body.scale.set(scale)
    actor.body.alpha = staged.pose === 'fall' && battleTime - staged.poseStartedAt > 1400 ? 0.35 : 1

    actor.shadow.clear()
    actor.shadow.ellipse(0, 0, 26 * scale, 8 * scale).fill({ color: 0x000000, alpha: 0.35 })

    const top = -(loaded ? loaded.strip.anchor.y : 60) * scale - 10
    const barWidth = 56
    const ratio = staged.maxHp > 0 ? staged.hp / staged.maxHp : 0
    actor.hp.clear()
    actor.hp.rect(-barWidth / 2 - 1, top - 1, barWidth + 2, 7).fill({ color: 0x050a1a })
    actor.hp
      .rect(-barWidth / 2, top, barWidth * ratio, 5)
      .fill({ color: ratio < 0.3 ? 0xff5f73 : actor.side === 'ally' ? 0x4fe08a : 0xffb627 })
    segment(actor.hp, -barWidth / 2, top, barWidth, 5)
    staged.marks.forEach((mark, index) => {
      drawMark(actor.hp, mark, -barWidth / 2 + index * 9, top + 8)
    })

    frame.floats
      .filter(({ target }) => refKey(target) === actor.key)
      .forEach((float, index) => {
        const text = ready.floats.find((each) => !each.visible)
        if (!text) return
        text.visible = true
        text.text = `${float.kind === 'damage' ? '-' : '+'}${float.amount}`
        text.style.fill = FLOAT_COLOR[float.kind]
        text.alpha = 1 - float.age / 900
        text.position.set(x + index * 12, y + top - 6 - float.age / 30)
      })
  }

  const { energy } = ready
  energy.clear()
  if (current.mode === 'boss') {
    const drawBar = (x: number, value: number, color: number) => {
      energy.rect(x, 12, 160, 10).fill({ color: 0x050a1a }).stroke({ width: 1, color: 0x22407a })
      energy.rect(x + 1, 13, 158 * Math.min(1, value / 1000), 8).fill({ color })
      segment(energy, x + 1, 13, 158, 8)
    }
    drawBar(12, frame.energy.enemy, 0xff8a3d)
    drawBar(width - 172, frame.energy.ally, 0xffd23f)
  }
}

/** The battle display, drawn with PixiJS from the scene's log on the server clock. */
export const PixiBattle: BattleView = ({ scene, serverNow, onEnd, compact }) => {
  const host = useRef<HTMLDivElement>(null)
  const appRef = useRef<Application | null>(null)
  const layers = useRef<Layers | null>(null)
  const sceneRef = useRef<BattleScene | null>(scene)
  const actorsRef = useRef<Actor[]>([])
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
    // resizeTo only follows window resizes; opening a screen shrinks the stage without one.
    const observer = new ResizeObserver(() => appRef.current?.queueResize())
    observer.observe(element)

    void app
      .init({
        resizeTo: element,
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: window.devicePixelRatio,
      })
      .then(() => {
        if (disposed) {
          app.destroy(true)
          return
        }
        element.appendChild(app.canvas)
        app.ticker.maxFPS = MAX_FPS
        const floor = new Graphics()
        const actors = new Container()
        actors.sortableChildren = true
        const overlay = new Container()
        const floats = Array.from({ length: FLOATS }, () => {
          const text = new Text({
            text: '',
            style: {
              fontFamily: 'Chakra Petch',
              fontSize: 18,
              fontWeight: '600',
              fill: 0xffffff,
              stroke: { color: 0x050a1a, width: 4 },
            },
          })
          text.anchor.set(0.5, 1)
          text.visible = false
          overlay.addChild(text)
          return text
        })
        const energy = new Graphics()
        overlay.addChild(energy)
        app.stage.addChild(floor, actors, overlay)
        layers.current = { floor, actors, floats, energy }
        appRef.current = app
        setReady(true)
        app.ticker.add(() =>
          drawFrame(app, {
            layers: layers.current,
            scene: sceneRef.current,
            actors: actorsRef.current,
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
      for (const actor of actorsRef.current) {
        for (const loaded of Object.values(actor.strips)) freeStrip(loaded)
      }
      actorsRef.current = []
      if (appRef.current) appRef.current.destroy(true, { children: true })
      appRef.current = null
      layers.current = null
      setReady(false)
    }
  }, [])

  // A new scene swaps the fighters: load what enters, free what leaves.
  const sceneKey = scene?.key
  useEffect(() => {
    let cancelled = false
    const previous = actorsRef.current
    actorsRef.current = []
    ended.current = null

    async function build() {
      const scene = sceneRef.current
      if (!ready || !layers.current || !scene || scene.key !== sceneKey) return
      const fighters = [
        ...scene.allies.map((each, index) => ({ ...each, side: 'ally' as const, slot: index + 1 })),
        ...scene.enemies.map((each, index) => ({
          ...each,
          side: 'enemy' as const,
          slot: index + 1,
        })),
      ]
      const animations: Animation[] =
        scene.mode === 'boss' ? ['idle', 'hit', 'skill', 'fall'] : ['idle', 'hit', 'fall']
      const built = await Promise.all(
        fighters.map(async (fighter): Promise<Actor | null> => {
          const direction: Direction = fighter.side === 'ally' ? 'nw' : 'se'
          const set = sprites.species[fighter.species]?.[direction]
          if (!set) return null
          const strips: Partial<Record<Animation, LoadedStrip>> = {}
          try {
            for (const animation of animations) strips[animation] = await loadStrip(set[animation])
          } catch {
            // One strip failed: free the ones this fighter holds and stage the battle without it.
            for (const loaded of Object.values(strips)) freeStrip(loaded)
            return null
          }
          const root = new Container()
          const shadow = new Graphics()
          const body = new Sprite(strips.idle?.frames[0] ?? Texture.EMPTY)
          const hp = new Graphics()
          root.addChild(shadow, body, hp)
          return {
            key: refKey(fighter),
            side: fighter.side,
            slot: fighter.slot,
            size: fighter.size,
            strips,
            root,
            shadow,
            body,
            hp,
          }
        }),
      )
      const actors = built.flatMap((actor) => (actor ? [actor] : []))
      if (cancelled || !layers.current) {
        for (const actor of actors)
          for (const loaded of Object.values(actor.strips)) freeStrip(loaded)
        return
      }
      for (const actor of actors) layers.current.actors.addChild(actor.root)
      actorsRef.current = actors
    }

    void build().then(() => {
      for (const actor of previous) {
        actor.root.destroy({ children: true })
        for (const loaded of Object.values(actor.strips)) freeStrip(loaded)
      }
    })
    return () => {
      cancelled = true
    }
  }, [sceneKey, ready])

  return <div className={`battle-canvas ${compact ? 'battle-compact' : ''}`} ref={host} />
}
