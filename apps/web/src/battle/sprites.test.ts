import { expect, test, vi } from 'vitest'
import { createSpriteCache } from './sprites'

function fakeLoader() {
  return {
    load: vi.fn(async (url: string) => ({ url })),
    unload: vi.fn(),
  }
}

test('a sprite loads once however many fighters show it', async () => {
  const loader = fakeLoader()
  const cache = createSpriteCache(loader)

  const [first, second] = await Promise.all([
    cache.acquire({ url: '/a.webp', bytes: 100 }),
    cache.acquire({ url: '/a.webp', bytes: 100 }),
  ])

  expect(first).toBe(second)
  expect(loader.load).toHaveBeenCalledTimes(1)
  expect(cache.bytes()).toBe(100)
})

test('a sprite leaves memory when the last fighter showing it leaves', async () => {
  const loader = fakeLoader()
  const cache = createSpriteCache(loader)
  await cache.acquire({ url: '/a.webp', bytes: 100 })
  await cache.acquire({ url: '/a.webp', bytes: 100 })
  await cache.acquire({ url: '/b.webp', bytes: 40 })
  expect(cache.bytes()).toBe(140)

  cache.release('/a.webp')
  expect(loader.unload).not.toHaveBeenCalled()
  cache.release('/a.webp')
  expect(loader.unload).toHaveBeenCalledWith('/a.webp')
  expect(cache.bytes()).toBe(40)

  await cache.acquire({ url: '/a.webp', bytes: 100 })
  expect(loader.load).toHaveBeenCalledTimes(3)
})

test('a failed load is forgotten, so the next fighter tries again', async () => {
  const loader = fakeLoader()
  loader.load.mockRejectedValueOnce(new Error('offline'))
  const cache = createSpriteCache(loader)

  await expect(cache.acquire({ url: '/a.webp', bytes: 100 })).rejects.toThrow('offline')
  expect(cache.bytes()).toBe(0)

  await expect(cache.acquire({ url: '/a.webp', bytes: 100 })).resolves.toEqual({ url: '/a.webp' })
  expect(loader.load).toHaveBeenCalledTimes(2)
})

test('a sprite taken again while it is still being freed loads afresh, after the free', async () => {
  // Like PixiJS: a load that starts before the free has ended is handed the picture being freed.
  const held = new Map<string, { url: string; freed: boolean }>()
  const loader = {
    load: vi.fn(async (url: string) => {
      const picture = held.get(url) ?? { url, freed: false }
      held.set(url, picture)
      return picture
    }),
    unload: vi.fn(async (url: string) => {
      await Promise.resolve()
      const picture = held.get(url)
      if (picture) picture.freed = true
      held.delete(url)
    }),
  }
  const cache = createSpriteCache(loader)
  await cache.acquire({ url: '/tamer.webp', bytes: 100 })

  // The battle lets go of the Tamer's strip and the Hub asks for it in the same breath.
  cache.release('/tamer.webp')
  const again = await cache.acquire({ url: '/tamer.webp', bytes: 100 })

  expect(again.freed).toBe(false)
  expect(cache.bytes()).toBe(100)
})
