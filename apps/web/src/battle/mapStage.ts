import type { MapObject, MapWalk } from '@dmi/content'
import { Container, Rectangle, Sprite, Texture } from 'pixi.js'
import type { Field } from './field'
import type { SpriteCache } from './sprites'
import { type Box, type Shot, sightOf, touches } from './walk'

// Map pixels past the stage's edge: art comes in before the stage shows it and stays a while
// after, so a step back and forth across a tile's edge loads nothing.
const LOAD_MARGIN = 96
const KEEP_MARGIN = 160

// One texture held from the cache until dropped; a drop while it loads frees it once it lands.
interface Lease {
  texture: Texture | null
  drop(): void
}

function lease(cache: SpriteCache<Texture>, url: string, bytes: number): Lease {
  let live = true
  const loading = cache.acquire({ url, bytes })
  const held: Lease = {
    texture: null,
    drop() {
      if (!live) return
      live = false
      held.texture = null
      // A failed load left nothing in the cache to free.
      void loading.then(
        () => cache.release(url),
        () => {},
      )
    },
  }
  void loading.then(
    (texture) => {
      if (live) held.texture = texture
    },
    () => {},
  )
  return held
}

interface Tile {
  held: Lease
  sprite: Sprite | null
}

interface Drawing {
  held: Lease
  users: number
  // The slices cut from it, by where they start.
  slices: Map<number, Texture>
}

interface Standing {
  drawing: number
  sprite: Sprite | null
}

// One stretch on the stage: only the tiles and objects near what the camera shows.
interface View {
  ground: Container
  tiles: Map<number, Tile>
  drawings: Map<number, Drawing>
  standing: Map<number, Standing>
}

/** The painted map under a battle: the stretches the stage shows, drawn from the walk's art. */
export interface MapStage {
  /**
   * Draws the stretches of `shots`, the last one over the others, and keeps `ahead` loaded without
   * showing it. Objects go to the layer the fighters stand in, sorted with them by `zIndex`: twice
   * their line on the stage, so a fighter on the same line (an odd number) stands in front.
   */
  show(input: {
    map: string
    walk: MapWalk
    shots: readonly Shot[]
    ahead: Shot | null
    field: Field
  }): void
  /** Frees every texture and sprite: nothing of the map stays in memory. */
  clear(): void
}

export function createMapStage(input: {
  /** Under everything: the ground tiles. */
  ground: Container
  /** The sorted layer the fighters stand in. */
  standing: Container
  cache: SpriteCache<Texture>
}): MapStage {
  const { cache } = input
  input.ground.sortableChildren = true
  const views = new Map<number, View>()
  let shown: string | null = null

  const dropStanding = (view: View, index: number) => {
    const record = view.standing.get(index)
    if (!record) return
    record.sprite?.destroy()
    view.standing.delete(index)
    const drawing = view.drawings.get(record.drawing)
    if (!drawing) return
    drawing.users -= 1
    if (drawing.users > 0) return
    for (const slice of drawing.slices.values()) slice.destroy(false)
    drawing.held.drop()
    view.drawings.delete(record.drawing)
  }

  const dropView = (run: number) => {
    const view = views.get(run)
    if (!view) return
    for (const tile of view.tiles.values()) {
      tile.sprite?.destroy()
      tile.held.drop()
    }
    for (const index of [...view.standing.keys()]) dropStanding(view, index)
    view.ground.destroy()
    views.delete(run)
  }

  const clear = () => {
    for (const run of [...views.keys()]) dropView(run)
    shown = null
  }

  const boxOf = (walk: MapWalk, object: MapObject): Box => {
    const art = walk.art[object.art]
    return {
      left: object.x,
      top: object.y,
      right: object.x + (object.slice?.width ?? art?.width ?? 0),
      bottom: object.y + (art?.height ?? 0),
    }
  }

  // Lays one stretch under the camera of `shot`: `solid` is how much of its ground shows, `stands`
  // how much of its objects.
  const lay = (walk: MapWalk, shot: Shot, field: Field, solid: number, stands: number) => {
    const stretch = walk.stretches[shot.stretch]
    if (!stretch) return
    let view = views.get(shot.run)
    if (!view) {
      const ground = new Container()
      ground.zIndex = shot.run
      input.ground.addChild(ground)
      view = { ground, tiles: new Map(), drawings: new Map(), standing: new Map() }
      views.set(shot.run, view)
    }
    const { zoom } = field
    const near = sightOf(shot, field, LOAD_MARGIN)
    const far = sightOf(shot, field, KEEP_MARGIN)
    // Whole stage pixels at every edge, so neighbours meet without a hairline between them.
    const originX = Math.round(field.centre.x - shot.x * zoom)
    const originY = Math.round(field.centre.y - shot.y * zoom)
    const place = (sprite: Sprite, box: Box) => {
      const left = originX + Math.round(box.left * zoom)
      const top = originY + Math.round(box.top * zoom)
      sprite.position.set(left, top)
      sprite.width = originX + Math.round(box.right * zoom) - left
      sprite.height = originY + Math.round(box.bottom * zoom) - top
    }

    view.ground.visible = solid > 0
    view.ground.alpha = solid
    for (const [index, { column, row }] of stretch.tiles.entries()) {
      const box = {
        left: column * walk.tile,
        top: row * walk.tile,
        right: (column + 1) * walk.tile,
        bottom: (row + 1) * walk.tile,
      }
      let tile = view.tiles.get(index)
      if (!tile && touches(box, near)) {
        const url = `${walk.ground}${column}_${row}.webp`
        tile = { held: lease(cache, url, walk.tile * walk.tile * 4), sprite: null }
        view.tiles.set(index, tile)
      } else if (tile && !touches(box, far)) {
        tile.sprite?.destroy()
        tile.held.drop()
        view.tiles.delete(index)
        continue
      }
      if (!tile) continue
      if (!tile.sprite && tile.held.texture) {
        tile.sprite = new Sprite(tile.held.texture)
        view.ground.addChild(tile.sprite)
      }
      if (tile.sprite) place(tile.sprite, box)
    }

    for (const [index, object] of stretch.objects.entries()) {
      const box = boxOf(walk, object)
      let record = view.standing.get(index)
      if (!record && touches(box, near)) {
        const art = walk.art[object.art]
        if (!art) continue
        let drawing = view.drawings.get(object.art)
        if (!drawing) {
          drawing = { held: lease(cache, art.file, art.bytes), users: 0, slices: new Map() }
          view.drawings.set(object.art, drawing)
        }
        drawing.users += 1
        record = { drawing: object.art, sprite: null }
        view.standing.set(index, record)
      } else if (record && !touches(box, far)) {
        dropStanding(view, index)
        continue
      }
      if (!record) continue
      const drawing = view.drawings.get(record.drawing)
      const whole = drawing?.held.texture
      if (!record.sprite && drawing && whole) {
        let texture = whole
        if (object.slice) {
          const { left, width } = object.slice
          const slice =
            drawing.slices.get(left) ??
            new Texture({
              source: whole.source,
              frame: new Rectangle(left, 0, width, whole.height),
            })
          drawing.slices.set(left, slice)
          texture = slice
        }
        record.sprite = new Sprite(texture)
        input.standing.addChild(record.sprite)
      }
      const { sprite } = record
      if (!sprite) continue
      sprite.visible = stands > 0
      sprite.alpha = stands
      place(sprite, box)
      sprite.zIndex = Math.round(originY + object.depth * zoom) * 2
    }
  }

  return {
    show({ map, walk, shots, ahead, field }) {
      if (shown !== map) clear()
      shown = map
      const wanted = new Set(shots.map(({ run }) => run))
      if (ahead) wanted.add(ahead.run)
      for (const run of [...views.keys()]) if (!wanted.has(run)) dropView(run)
      // Two stretches dissolve: the one ahead comes in over the other's ground, and the objects
      // of each fade the opposite way.
      const over = shots.length > 1 ? (shots.at(-1)?.alpha ?? 1) : 1
      for (const [order, shot] of shots.entries()) {
        const last = order === shots.length - 1
        lay(walk, shot, field, last ? shot.alpha : 1, last ? over : 1 - over)
      }
      if (ahead && !shots.some(({ run }) => run === ahead.run)) lay(walk, ahead, field, 0, 0)
    },
    clear,
  }
}
