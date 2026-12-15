// How anyone walks the Hub: the player's Tamer today, other players' Tamers once they meet there.
// Positions are only staging: no rule reads them, so each client may walk its own way.

/** A place in the city's own pixels. */
export interface Spot {
  x: number
  y: number
}

/** The cells of the city: which can be walked and which can be reached from the arrival. */
export interface WalkGrid {
  cellWidth: number
  cellHeight: number
  cols: number
  rows: number
  blocked: boolean[][]
  reachable: Set<number>
}

/** Someone walking: where they stand, the way they face, and what is left of the path. */
export interface Walker extends Spot {
  /** 0 to 7, clockwise from east. */
  facing: number
  moving: boolean
  path: Spot[]
}

/** Screen pixels walked per second sideways. */
export const WALK_SPEED = 215
// The ground is painted at 2:1, so a step up or down the screen covers half the ground.
const DEPTH = 0.5
// The room a walker takes around its feet.
const BODY = { wide: 12, deep: 6 }

/**
 * Reads the grid of `#` (blocked) and `.` rows and marks what is reachable from `spawn`; `props`
 * are extra things standing on the ground (NPCs, eggs) whose cells nobody can walk through.
 */
export function createGrid(input: {
  rows: readonly string[]
  cellWidth: number
  cellHeight: number
  spawn: Spot
  props?: readonly Spot[]
}): WalkGrid {
  const blocked = input.rows.map((line) => [...line].map((cell) => cell !== '.'))
  const grid: WalkGrid = {
    cellWidth: input.cellWidth,
    cellHeight: input.cellHeight,
    cols: input.rows[0]?.length ?? 0,
    rows: input.rows.length,
    blocked,
    reachable: new Set(),
  }
  for (const prop of input.props ?? []) {
    const [col, row] = cellOf(grid, prop)
    if (inside(grid, col, row)) setBlocked(grid, col, row)
  }
  const [startCol, startRow] = cellOf(grid, input.spawn)
  if (!free(grid, startCol, startRow)) return grid
  const queue: [number, number][] = [[startCol, startRow]]
  grid.reachable.add(key(grid, startCol, startRow))
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [col, row] = next
    for (const [dc, dr] of SIDES) {
      const at = key(grid, col + dc, row + dr)
      if (!free(grid, col + dc, row + dr) || grid.reachable.has(at)) continue
      grid.reachable.add(at)
      queue.push([col + dc, row + dr])
    }
  }
  return grid
}

/** How far apart two spots are on the ground, counting a step up the screen as two. */
export function groundDistance(a: Spot, b: Spot): number {
  return Math.hypot(b.x - a.x, (b.y - a.y) / DEPTH)
}

/** The facing (0 to 7, clockwise from east) of a step by `dx`, `dy` on the screen. */
export function facingOf(dx: number, dy: number): number {
  const turn = Math.round(Math.atan2(dy / DEPTH, dx) / (Math.PI / 4))
  return ((turn % 8) + 8) % 8
}

/** Whether a walker fits with its feet at `spot`. */
export function stands(grid: WalkGrid, spot: Spot): boolean {
  const { x, y } = spot
  return (
    freeAt(grid, x - BODY.wide, y) &&
    freeAt(grid, x + BODY.wide, y) &&
    freeAt(grid, x, y - BODY.deep) &&
    freeAt(grid, x, y + BODY.deep)
  )
}

/** The centre of the reachable cell closest to `spot` on the ground. */
export function nearestReachable(grid: WalkGrid, spot: Spot): Spot | null {
  let best: Spot | null = null
  let bestDistance = Number.POSITIVE_INFINITY
  for (const at of grid.reachable) {
    const centre = centreOf(grid, at % grid.cols, Math.floor(at / grid.cols))
    const distance = groundDistance(spot, centre)
    if (distance < bestDistance) {
      bestDistance = distance
      best = centre
    }
  }
  return best
}

/**
 * The way from `from` to `to`, as the spots to walk through in order, the last one where the walk
 * ends: `to` itself when it can be stood on and reached, else the closest place that can. Empty
 * when there is nowhere to go.
 */
export function route(grid: WalkGrid, from: Spot, to: Spot): Spot[] {
  const [toCol, toRow] = cellOf(grid, to)
  const goal =
    stands(grid, to) && grid.reachable.has(key(grid, toCol, toRow))
      ? to
      : nearestReachable(grid, to)
  if (!goal) return []
  const [goalCol, goalRow] = cellOf(grid, goal)
  let [startCol, startRow] = cellOf(grid, from)
  if (!grid.reachable.has(key(grid, startCol, startRow))) {
    const start = nearestReachable(grid, from)
    if (!start) return []
    ;[startCol, startRow] = cellOf(grid, start)
  }
  const cells = search(grid, [startCol, startRow], [goalCol, goalRow])
  if (!cells) return []
  const spots = [
    { x: from.x, y: from.y },
    ...cells.slice(1, -1).map(([col, row]) => centreOf(grid, col, row)),
    goal,
  ]
  // Corners the walk does not need are dropped: from each spot, straight to the farthest in sight.
  const path: Spot[] = []
  let at = 0
  while (at < spots.length - 1) {
    let far = at + 1
    for (let index = spots.length - 1; index > at + 1; index--) {
      if (inSight(grid, spots[at] as Spot, spots[index] as Spot)) {
        far = index
        break
      }
    }
    path.push(spots[far] as Spot)
    at = far
  }
  return path
}

/**
 * Moves a walker `seconds` forward: by the held direction (`keys`, each -1, 0 or 1) when there is
 * one, which drops any path, else along its path. Blocked ahead, a held walk slides along
 * whichever way is open.
 */
export function step(
  grid: WalkGrid,
  walker: Walker,
  seconds: number,
  keys: { x: number; y: number } | null,
): Walker {
  const stride = WALK_SPEED * seconds
  if (keys && (keys.x || keys.y)) {
    const length = Math.hypot(keys.x, keys.y)
    const dx = (keys.x / length) * stride
    const dy = (keys.y / length) * stride * DEPTH
    const facing = facingOf(dx, dy)
    for (const [mx, my] of [
      [dx, dy],
      [dx, 0],
      [0, dy],
    ] as const) {
      if ((mx || my) && stands(grid, { x: walker.x + mx, y: walker.y + my })) {
        return { x: walker.x + mx, y: walker.y + my, facing, moving: true, path: [] }
      }
    }
    return { ...walker, facing, moving: false, path: [] }
  }
  if (!walker.path.length) return { ...walker, moving: false }
  let { x, y, facing } = walker
  const path = [...walker.path]
  let left = stride
  while (left > 0 && path.length) {
    const next = path[0] as Spot
    const distance = groundDistance({ x, y }, next)
    if (distance > 0) facing = facingOf(next.x - x, next.y - y)
    if (distance <= left) {
      x = next.x
      y = next.y
      left -= distance
      path.shift()
    } else {
      x += ((next.x - x) / distance) * left
      y += ((next.y - y) / distance) * left
      left = 0
    }
  }
  return { x, y, facing, moving: true, path }
}

const SIDES = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const

const key = (grid: WalkGrid, col: number, row: number) => row * grid.cols + col

const inside = (grid: WalkGrid, col: number, row: number) =>
  col >= 0 && row >= 0 && col < grid.cols && row < grid.rows

const free = (grid: WalkGrid, col: number, row: number) =>
  inside(grid, col, row) && !grid.blocked[row]?.[col]

const freeAt = (grid: WalkGrid, x: number, y: number) => free(grid, ...cellOf(grid, { x, y }))

function setBlocked(grid: WalkGrid, col: number, row: number) {
  const line = grid.blocked[row]
  if (line) line[col] = true
}

function cellOf(grid: WalkGrid, spot: Spot): [number, number] {
  return [Math.floor(spot.x / grid.cellWidth), Math.floor(spot.y / grid.cellHeight)]
}

function centreOf(grid: WalkGrid, col: number, row: number): Spot {
  return { x: (col + 0.5) * grid.cellWidth, y: (row + 0.5) * grid.cellHeight }
}

function inSight(grid: WalkGrid, a: Spot, b: Spot): boolean {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6)
  for (let index = 1; index < steps; index++) {
    const t = index / steps
    if (!stands(grid, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })) return false
  }
  return true
}

// A* over the cells, diagonals included, never cutting a blocked corner.
function search(
  grid: WalkGrid,
  [startCol, startRow]: [number, number],
  [goalCol, goalRow]: [number, number],
): [number, number][] | null {
  const guess = (col: number, row: number) => {
    const dc = Math.abs(col - goalCol)
    const dr = Math.abs(row - goalRow)
    return Math.max(dc, dr) + (Math.SQRT2 - 1) * Math.min(dc, dr)
  }
  const open: [number, number, number][] = [[guess(startCol, startRow), startCol, startRow]]
  const cost = new Map([[key(grid, startCol, startRow), 0]])
  const came = new Map<number, [number, number]>()
  while (open.length) {
    let lowest = 0
    for (let index = 1; index < open.length; index++) {
      if ((open[index]?.[0] ?? 0) < (open[lowest]?.[0] ?? 0)) lowest = index
    }
    const [, col, row] = open.splice(lowest, 1)[0] as [number, number, number]
    if (col === goalCol && row === goalRow) {
      const cells: [number, number][] = [[col, row]]
      for (let back = came.get(key(grid, col, row)); back; back = came.get(key(grid, ...back))) {
        cells.unshift(back)
      }
      return cells
    }
    const here = cost.get(key(grid, col, row)) ?? 0
    for (let dc = -1; dc <= 1; dc++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (!dc && !dr) continue
        const nextCol = col + dc
        const nextRow = row + dr
        if (!free(grid, nextCol, nextRow)) continue
        if (dc && dr && (!free(grid, col + dc, row) || !free(grid, col, row + dr))) continue
        const next = here + (dc && dr ? Math.SQRT2 : 1)
        const at = key(grid, nextCol, nextRow)
        const known = cost.get(at)
        if (known !== undefined && known <= next) continue
        cost.set(at, next)
        came.set(at, [col, row])
        open.push([next + guess(nextCol, nextRow), nextCol, nextRow])
      }
    }
  }
  return null
}
