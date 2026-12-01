import { expect, test } from 'vitest'
import { simulateBattle } from '../src'
import { agumon, fighter, gabumon } from './fixtures'

test('a farm duel trades basic attacks until one side falls', () => {
  // By hand, level 1 and size 100:
  // Agumon hits Gabumon: 65 ATK × (1 − 0.9·30/70) × 1/1.2 (Vaccine on Data) = 33.27 → 33.
  // Gabumon hits Agumon: 45 ATK × (1 − 0.9·35/75) × 1.2 (Data on Vaccine) = 31.32 → 31.
  // Gabumon swings every 1.5 s, Agumon every 2 s, both after a full interval.
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon)],
    enemies: [fighter(gabumon)],
  })

  const ally = { side: 'ally', slot: 1 } as const
  const enemy = { side: 'enemy', slot: 1 } as const
  expect(log.events).toEqual([
    { kind: 'hit', atMs: 1500, source: enemy, target: ally, cause: 'basic', damage: 31, hp: 34 },
    { kind: 'hit', atMs: 2000, source: ally, target: enemy, cause: 'basic', damage: 33, hp: 27 },
    { kind: 'hit', atMs: 3000, source: enemy, target: ally, cause: 'basic', damage: 31, hp: 3 },
    { kind: 'hit', atMs: 4000, source: ally, target: enemy, cause: 'basic', damage: 33, hp: 0 },
    { kind: 'defeat', atMs: 4000, fighter: enemy },
  ])
  expect(log.outcome).toBe('victory')
  expect(log.endMs).toBe(4000)
  expect(log.start).toEqual({ allies: [{ maxHp: 65, hp: 65 }], enemies: [{ maxHp: 60, hp: 60 }] })
  expect(log.end).toEqual({ allies: [3], enemies: [0] })
})

test('enemies hit slot 1 first, then the next living slot; allies act first on a tie', () => {
  // Gabumon on Gabumon: 45 × (1 − 0.9·30/70) = 27.64 → 28. Agumon enters with 1 HP.
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon, { hp: 1 }), fighter(gabumon)],
    enemies: [fighter(gabumon)],
  })

  const front = { side: 'ally', slot: 1 } as const
  const back = { side: 'ally', slot: 2 } as const
  const enemy = { side: 'enemy', slot: 1 } as const
  expect(log.start.allies).toEqual([
    { maxHp: 65, hp: 1 },
    { maxHp: 60, hp: 60 },
  ])
  expect(log.events).toEqual([
    { kind: 'hit', atMs: 1500, source: back, target: enemy, cause: 'basic', damage: 28, hp: 32 },
    { kind: 'hit', atMs: 1500, source: enemy, target: front, cause: 'basic', damage: 31, hp: 0 },
    { kind: 'defeat', atMs: 1500, fighter: front },
    { kind: 'hit', atMs: 3000, source: back, target: enemy, cause: 'basic', damage: 28, hp: 4 },
    { kind: 'hit', atMs: 3000, source: enemy, target: back, cause: 'basic', damage: 28, hp: 32 },
    { kind: 'hit', atMs: 4500, source: back, target: enemy, cause: 'basic', damage: 28, hp: 0 },
    { kind: 'defeat', atMs: 4500, fighter: enemy },
  ])
  expect(log.outcome).toBe('victory')
  expect(log.end).toEqual({ allies: [0, 32], enemies: [0] })
})

test('allies move to the next living enemy once the first one falls', () => {
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon, { level: 30 })],
    enemies: [fighter(gabumon), fighter(gabumon)],
  })

  const allyHits = log.events.flatMap((event) =>
    event.kind === 'hit' && event.source.side === 'ally' ? [event.target.slot] : [],
  )
  expect(allyHits[0]).toBe(1)
  expect(allyHits.at(-1)).toBe(2)
  expect(allyHits).toEqual([...allyHits].sort())
  expect(log.outcome).toBe('victory')
})

test('a battle with no winner after 120 s counts as a defeat', () => {
  // A sheet with no ATK deals no damage, so two of them never finish each other.
  const punchingBag = {
    ...agumon,
    distribution: { hp: 0.5, atk: 0, ski: 0, def: 0.5 },
  }
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(punchingBag)],
    enemies: [fighter(punchingBag)],
  })

  expect(log.outcome).toBe('defeat')
  expect(log.endMs).toBe(120_000)
  expect(log.end).toEqual({ allies: [100], enemies: [100] })
})
