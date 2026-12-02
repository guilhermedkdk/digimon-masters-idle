/** How a texture is fetched and freed; PixiJS in the browser, a fake in tests. */
export interface SpriteLoader<T> {
  load(url: string): Promise<T>
  unload(url: string): void
}

/**
 * Keeps each sprite strip in memory only while some fighter on screen shows it: the first
 * `acquire` loads it, the last `release` frees it (docs/SPEC.md, Arte e leveza).
 */
export interface SpriteCache<T> {
  acquire(strip: { url: string; bytes: number }): Promise<T>
  release(url: string): void
  /** Decoded bytes of the strips held right now, from the manifest. */
  bytes(): number
}

export function createSpriteCache<T>(loader: SpriteLoader<T>): SpriteCache<T> {
  const entries = new Map<string, { count: number; bytes: number; texture: Promise<T> }>()

  return {
    acquire({ url, bytes }) {
      const entry = entries.get(url)
      if (entry) {
        entry.count += 1
        return entry.texture
      }
      const texture = loader.load(url)
      const created = { count: 1, bytes, texture }
      entries.set(url, created)
      // A failed load leaves no entry behind, so the next acquire tries the network again.
      texture.catch(() => {
        if (entries.get(url) === created) entries.delete(url)
      })
      return texture
    },
    release(url) {
      const entry = entries.get(url)
      if (!entry) return
      entry.count -= 1
      if (entry.count > 0) return
      entries.delete(url)
      loader.unload(url)
    },
    bytes() {
      let total = 0
      for (const { bytes } of entries.values()) total += bytes
      return total
    },
  }
}
