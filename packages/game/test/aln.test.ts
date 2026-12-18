import { expect, test } from 'vitest'
import {
  type BattleEvent,
  type BattleLog,
  linearIntensity,
  type Sheet,
  simulateBattle,
} from '../src'
import { agumon, fighter, gabumon, guilmon, quiet, terriermon, virusTarget } from './fixtures'

// The Alpha sheets of the starter Rookies: TT-A (H14-A) and the candidates GC01 to GC03 (DEV-44).

const ally = (slot: 1 | 2 | 3) => ({ side: 'ally', slot }) as const
const enemy = (slot: 1 | 2 | 3) => ({ side: 'enemy', slot }) as const

const heals = (log: BattleLog, beforeMs = Number.POSITIVE_INFINITY) =>
  log.events.filter(
    (event): event is Extract<BattleEvent, { kind: 'heal' }> =>
      event.kind === 'heal' && event.atMs < beforeMs,
  )

// An enemy whose first basic fills its bar: at 3 s every ally takes a 50% anticure for a minute.
const anticurer: Sheet = {
  ...quiet(agumon),
  basic: { intervalMs: 2000, energy: 1000, coefficient: 0 },
  skill: {
    ...agumon.skill,
    effects: [
      {
        kind: 'debuff',
        target: 'allEnemies',
        property: 'healReceived',
        magnitude: {
          scales: 'linear',
          intensity: { base: 0.5, perSki: 0, cap: 0.5 },
          durationMs: 60_000,
        },
      },
    ],
  },
}

// Terriermon's first basic, at 1.2 s, fills the bar: Terrier Tornado lands at 1.9 s.
const tornado = (enemies: Sheet = virusTarget, tamer?: { kind: 'heal'; bonus: number }) =>
  simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(terriermon)), fighter(quiet(agumon), { hp: 50 })],
    enemies: [fighter(enemies)],
    startEnergy: 900,
    ...(tamer ? { tamer } : {}),
  })

test('Terrier Tornado TT-A stuns the first enemy for a fixed 1.2 s and heals the most wounded ally over 3 s', () => {
  // Each tick heals 15% of SKI 55 = 8.25 → 8, at 1, 2 and 3 s after the application.
  const log = tornado()

  expect(log.events.filter((event) => event.atMs === 1900 && event.kind !== 'energy')).toEqual([
    { kind: 'hot', atMs: 1900, source: ally(1), target: ally(2), untilMs: 4900 },
    { kind: 'control', atMs: 1900, source: ally(1), target: enemy(1), untilMs: 3100 },
  ])
  expect(heals(log, 6000)).toEqual([
    { kind: 'heal', atMs: 2900, source: ally(1), target: ally(2), amount: 8, hp: 58 },
    { kind: 'heal', atMs: 3900, source: ally(1), target: ally(2), amount: 8, hp: 66 },
    { kind: 'heal', atMs: 4900, source: ally(1), target: ally(2), amount: 8, hp: 74 },
  ])
})

test("TT-A ticks take T.K.'s skill heal bonus and the anticure (T26, H17)", () => {
  // 8.25 × 1.2 = 9.9 → 10. The stun holds the anticure back until 4.2 s, so only the last tick
  // takes it: 8.25 × 0.5 = 4.1 → 4.
  expect(
    heals(tornado(virusTarget, { kind: 'heal', bonus: 0.2 }), 6000).map(({ amount }) => amount),
  ).toEqual([10, 10, 10])
  expect(heals(tornado(anticurer), 6000).map(({ amount }) => amount)).toEqual([8, 8, 4])
})

test('a new TT-A from the same Terriermon replaces its running heal over time with fresh ticks', () => {
  // A lone, wounded Terriermon casts at each basic: the casts land at 1.7 s and 3.9 s, so the first
  // heal over time ticks at 2.7 and 3.7 s and the new one at 4.9 s and on.
  const caster: Sheet = {
    ...quiet(terriermon),
    basic: { intervalMs: 1000, energy: 1000, coefficient: 0 },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(caster, { hp: 1 })],
    enemies: [fighter(virusTarget)],
  })

  expect(
    heals(log)
      .slice(0, 4)
      .map(({ atMs }) => atMs),
  ).toEqual([2700, 3700, 4900, 5900])
})

test('Blue Blaster GC01 cuts DEF by 18.256 + 0.065028 × SKI points for a fixed 4.5 s', () => {
  // Gabumon's first basic, at 1.5 s, fills the bar; at SKI 65 the cut is 22.48%.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(gabumon))],
    enemies: [fighter(virusTarget)],
    startEnergy: 900,
  })
  const blaster = log.events.find((event) => event.kind === 'modifier')

  expect(blaster).toMatchObject({ atMs: 2300, property: 'def', untilMs: 6800 })
  expect(blaster?.kind === 'modifier' && blaster.intensity).toBeCloseTo(0.2248282, 9)
})

test('Digital Hazard GC03 puts DEF↓ of 29.419 + 0.165759 × SKI percent and an equal ATK↑ on Guilmon for 6 s (PAS22)', () => {
  // At SKI 30, DEF↓ 34.39% of DEF 30 and ATK↑ of the same 10.3 points, 12.14% of ATK 85: basics
  // on the Virus target go from 85 × 0.5 = 42.5 → 43 to 95.3 × 0.5 = 47.7 → 48. The second
  // basic, at 4.4 s, fills the bar.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(guilmon)],
    enemies: [fighter(virusTarget)],
    startEnergy: 900,
  })
  const basics = log.events.flatMap((event) =>
    event.kind === 'hit' && event.cause === 'basic' && event.source.side === 'ally'
      ? [[event.atMs, event.damage]]
      : [],
  )

  const statuses = log.events.filter((event) => event.kind === 'modifier')
  expect(statuses).toMatchObject([
    { atMs: 5300, source: ally(1), target: ally(1), property: 'def', direction: 'debuff' },
    { atMs: 5300, source: ally(1), target: ally(1), property: 'atk', direction: 'buff' },
  ])
  expect(statuses.map((event) => event.kind === 'modifier' && event.untilMs)).toEqual([
    11_300, 11_300,
  ])
  const [defDown, atkUp] = statuses.map((event) =>
    event.kind === 'modifier' ? event.intensity : 0,
  )
  expect(defDown).toBeCloseTo(0.3439177, 6)
  expect(atkUp).toBeCloseTo((0.3439177 * 30) / 85, 6)
  expect(basics.slice(0, 5)).toEqual([
    [2200, 43],
    [4400, 43],
    [7900, 48],
    [10_100, 48],
    [12_300, 43],
  ])
})

test('an Alpha intensity grows linearly with SKI and stops at its cap (ALN3, ALN5)', () => {
  const hazard = { base: 0.29419, perSki: 0.00165759, cap: 0.85 }
  expect(linearIntensity(hazard, 30)).toBeCloseTo(0.3439177, 9)
  expect(linearIntensity(hazard, 400)).toBe(0.85)
  expect(linearIntensity(hazard, -5)).toBe(0.29419)
})
