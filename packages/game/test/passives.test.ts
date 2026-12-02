import { expect, test } from 'vitest'
import { type BattleLog, type Effect, type Passive, type Sheet, simulateBattle } from '../src'
import { agumon, fighter, gabumon, quiet, terriermon, virusTarget, vmon, wormmon } from './fixtures'

const adventure = (tamer?: Passive) =>
  simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(gabumon)), fighter(quiet(agumon))],
    enemies: [fighter(virusTarget)],
    ...(tamer ? { tamer } : {}),
  })

function firstOf<K extends BattleLog['events'][number]['kind']>(log: BattleLog, kind: K) {
  return log.events.find((event) => event.kind === kind)
}

function caster(effect: Effect): Sheet {
  return {
    ...quiet(agumon),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 0 },
    skill: { ...agumon.skill, effects: [effect] },
  }
}

test('Tai raises the team ATK by 10% before any other modifier', () => {
  // GDD T15. Agumon's basic on the Virus target: 65 × 1.1 × 0.5 × 1.2 = 42.9 → 43.
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon)],
    enemies: [fighter(virusTarget)],
    tamer: { kind: 'atk', bonus: 0.1 },
  })

  expect(firstOf(log, 'hit')).toMatchObject({ atMs: 2000, damage: 43 })
})

test('Matt stretches the debuffs of the team by 10%, after the SKI curve', () => {
  // GDD 12.24: Blue Blaster's 4 s become 4.4 s, so it expires at 12.7 s instead of 12.3 s.
  expect(firstOf(adventure(), 'modifier')).toMatchObject({ untilMs: 12_300 })
  expect(firstOf(adventure({ kind: 'debuffDuration', bonus: 0.1 }), 'modifier')).toMatchObject({
    untilMs: 12_700,
  })
})

test('Davis adds 5% to the damage of the team', () => {
  // Pepper Breath after Blue Blaster's −30% DEF: 2.5 × 35 × 0.58 × 1.2 = 60.9, × 1.05 = 63.9 → 64.
  const log = adventure({ kind: 'damage', bonus: 0.05 })

  expect(log.events.find((event) => event.kind === 'hit' && event.cause === 'skill')).toMatchObject(
    { atMs: 9700, damage: 64 },
  )
})

test('Ken fills the bar 10% faster, moving the Adventure 02 charge from 7.2 s to 6 s', () => {
  // GDD 12.24: with 13.2 and 15.4 per basic, E(6) = 101.2; without Ken, E(7.2) = 104.
  const run = (tamer?: Passive) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(quiet(vmon)), fighter(quiet(wormmon))],
      enemies: [fighter(virusTarget)],
      ...(tamer ? { tamer } : {}),
    })

  expect(firstOf(run(), 'skillStart')).toMatchObject({ atMs: 7200 })
  expect(firstOf(run({ kind: 'energy', bonus: 0.1 }), 'skillStart')).toMatchObject({ atMs: 6000 })
})

test('Takato makes the team basics 10% more frequent', () => {
  // The interval is divided by 1.1, not cut by 10%: 2000 / 1.1 = 1818.2 → 1819 ms.
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon)],
    enemies: [fighter(virusTarget)],
    tamer: { kind: 'basicRate', bonus: 0.1 },
  })

  const times = log.events.flatMap((event) =>
    event.kind === 'hit' && event.source.side === 'ally' ? [event.atMs] : [],
  )
  expect(times.slice(0, 2)).toEqual([1819, 3638])
})

test('Henry stretches the controls of the team by 10%', () => {
  // Terrier Tornado lasts 1 s at SKI 55, so 1.1 s with Henry, from 11.5 s.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(terriermon))],
    enemies: [fighter(virusTarget)],
    tamer: { kind: 'controlDuration', bonus: 0.1 },
  })

  expect(firstOf(log, 'control')).toMatchObject({ atMs: 11_500, untilMs: 12_600 })
})

test('the provisional passives of T.K., Kari and Ai scale heal, shield and DoT duration', () => {
  const run = (sheet: Sheet, tamer: Passive, hp?: number) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(sheet, hp === undefined ? {} : { hp })],
      enemies: [fighter(virusTarget)],
      tamer,
    })

  // T.K.: 35 SKI × 1.1 = 38.5 → 39, from 20 HP up to 59.
  const heal = run(
    caster({ kind: 'heal', target: 'self', coefficient: 1 }),
    { kind: 'heal', bonus: 0.1 },
    20,
  )
  expect(firstOf(heal, 'heal')).toMatchObject({ amount: 39, hp: 59 })

  // Kari: 0.6 × 35 = 21, × 1.1 = 23.1 → 23.
  const shield = run(
    caster({ kind: 'shield', target: 'self', coefficient: 0.6, durationMs: 5000 }),
    { kind: 'shield', bonus: 0.1 },
  )
  expect(firstOf(shield, 'shield')).toMatchObject({ amount: 23 })

  // Ai: a 4 s DoT lasts 4.4 s, from 3 s to 7.4 s.
  const dot = run(
    caster({
      kind: 'dot',
      target: 'firstEnemy',
      fractionOfMaxHp: 0.02,
      tickMs: 1000,
      durationMs: { reference: 4000, k0: 35 },
    }),
    { kind: 'dotDuration', bonus: 0.1 },
  )
  expect(firstOf(dot, 'dot')).toMatchObject({ atMs: 3000, untilMs: 7400 })
})

test('Mako raises ATK by 10% only against targets under a DoT', () => {
  // Two basics fill the bar at 4 s and the DoT lands at 5 s for 4 s. Agumon's basic deals 39
  // before it and 42.9 → 43 at 7.5 s, under it.
  const dotter: Sheet = {
    ...caster({
      kind: 'dot',
      target: 'firstEnemy',
      fractionOfMaxHp: 0,
      tickMs: 1000,
      durationMs: { reference: 4000, k0: 35 },
    }),
    basic: { intervalMs: 2000, energy: 500, coefficient: 1 },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(dotter)],
    enemies: [fighter(virusTarget)],
    tamer: { kind: 'atkVsDot', bonus: 0.1 },
  })

  const damages = log.events.flatMap((event) =>
    event.kind === 'hit' && event.cause === 'basic' && event.source.side === 'ally'
      ? [[event.atMs, event.damage]]
      : [],
  )
  expect(damages.slice(0, 3)).toEqual([
    [2000, 39],
    [4000, 39],
    [7500, 43],
  ])
})
