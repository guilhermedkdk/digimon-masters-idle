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
