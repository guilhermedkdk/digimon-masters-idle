/** A rectangle in pixels. */
export interface Box {
  left: number
  top: number
  width: number
  height: number
}

/**
 * The smallest box holding every pixel of `rect` whose alpha passes `threshold`, in sheet
 * coordinates; null when the cell is empty. `pixels` is raw RGBA, `width` pixels per row.
 */
export function alphaBounds(
  pixels: Uint8Array,
  width: number,
  rect: Box,
  threshold = 8,
): Box | null {
  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxX = -1
  let maxY = -1
  for (let y = rect.top; y < rect.top + rect.height; y++) {
    for (let x = rect.left; x < rect.left + rect.width; x++) {
      if ((pixels[(y * width + x) * 4 + 3] ?? 0) < threshold) continue
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }
  if (maxX < 0) return null
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 }
}

/** The box that holds all the given boxes. */
export function unionOf(boxes: readonly Box[]): Box | null {
  const [first, ...rest] = boxes
  if (!first) return null
  let left = first.left
  let top = first.top
  let right = first.left + first.width
  let bottom = first.top + first.height
  for (const box of rest) {
    left = Math.min(left, box.left)
    top = Math.min(top, box.top)
    right = Math.max(right, box.left + box.width)
    bottom = Math.max(bottom, box.top + box.height)
  }
  return { left, top, width: right - left, height: bottom - top }
}

/** `count` indices spread evenly over `total` frames, always starting at the first. */
export function pickFrames(total: number, count: number): number[] {
  if (total <= count) return Array.from({ length: total }, (_, index) => index)
  return Array.from({ length: count }, (_, index) => Math.floor((index * total) / count))
}

/** The fps that plays `kept` of `total` frames in the time `total` take at `fps`, to 0.01. */
export function thinnedFps(fps: number, kept: number, total: number): number {
  return Math.round(((fps * kept) / total) * 100) / 100
}
