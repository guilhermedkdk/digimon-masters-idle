import { expect, test } from 'vitest'
import { type BattleLog, type Effect, type Passive, type Sheet, simulateBattle } from '../src'
import { agumon, fighter, gabumon, quiet, virusTarget, vmon, wormmon } from './fixtures'

// The passives of the eight Tamers, closed in GDD 12.35.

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

const skillHit = (log: BattleLog) =>
  log.events.find((event) => event.kind === 'hit' && event.cause === 'skill')

function caster(effect: Effect): Sheet {
  return {
    ...quiet(agumon),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 0 },
    skill: { ...agumon.skill, effects: [effect] },
  }
}

const farmDuel = (tamer: Passive) =>
  simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon)],
    enemies: [fighter(virusTarget)],
    tamer,
  })

test('Tai raises the team ATK by 8% before any other modifier', () => {
  // Agumon's basic on the Virus target: 65 × 1.08 × 0.5 × 1.2 = 42.1 → 42.
  expect(firstOf(farmDuel({ kind: 'atk', bonus: 0.08 }), 'hit')).toMatchObject({
    atMs: 2000,
    damage: 42,
  })
})

test('Matt adds 20% to the damage on a target under a debuff, and nothing otherwise', () => {
  // Pepper Breath after Blue Blaster's −22.48% DEF (GC01): 2.5 × 35 × 0.557 × 1.2 = 58.5, × 1.2 =
  // 70.2 → 70.
  const matt: Passive = { kind: 'damageVsDebuffed', bonus: 0.2 }
  expect(skillHit(adventure(matt))).toMatchObject({ atMs: 9700, damage: 70 })
  expect(firstOf(farmDuel(matt), 'hit')).toMatchObject({ damage: 39 })
})

test('Davis adds 5% to the damage of the team', () => {
  // 58.5 × 1.05 = 61.4 → 61.
  expect(skillHit(adventure({ kind: 'damage', bonus: 0.05 }))).toMatchObject({
    atMs: 9700,
    damage: 61,
  })
})

test('Ken cuts 20% from the execution and the application of the team skills', () => {
  // The Adventure 02 bar fills at 7.2 s. Veemon Headbutt runs 1.4 s and lands at 0.9 s; with Ken,
  // 1.12 s and 0.72 s, so it lands at 7.92 s and Wormmon starts at 8.32 s.
  const run = (tamer?: Passive) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(quiet(vmon)), fighter(quiet(wormmon))],
      enemies: [fighter(virusTarget)],
      ...(tamer ? { tamer } : {}),
    })
  const windows = (log: BattleLog) =>
    log.events
      .flatMap((event) => (event.kind === 'skillStart' ? [[event.atMs, event.endsAtMs]] : []))
      .slice(0, 2)

  expect(windows(run())).toEqual([
    [7200, 8600],
    [8600, 9800],
  ])
  const ken = run({ kind: 'skillSpeed', bonus: 0.2 })
  expect(windows(ken)).toEqual([
    [7200, 8320],
    [8320, 9280],
  ])
  expect(skillHit(ken)).toMatchObject({ atMs: 7920 })
})

test('Takato makes the team basics 5% more frequent, without more energy per basic', () => {
  // The interval is divided by 1.05, not cut by 5%: 2000 / 1.05 = 1904.8 → 1905 ms.
  const log = farmDuel({ kind: 'basicRate', bonus: 0.05 })

  const times = log.events.flatMap((event) =>
    event.kind === 'hit' && event.source.side === 'ally' ? [event.atMs] : [],
  )
  expect(times.slice(0, 2)).toEqual([1905, 3810])
})

test('Henry cuts 10% from the enemy basics the team takes, but not from skills', () => {
  // Gabumon's basic on Agumon: 45 × (1 − 0.9·35/75) × 1.2 = 31.3, × 0.9 = 28.2 → 28.
  const henry: Passive = { kind: 'basicDamageReduction', bonus: 0.1 }
  const basics = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon)],
    enemies: [fighter(gabumon)],
    tamer: henry,
  })
  expect(
    basics.events.find((event) => event.kind === 'hit' && event.source.side === 'enemy'),
  ).toMatchObject({ atMs: 1500, damage: 28 })

  // An enemy skill of 35 raw on Agumon: 35 × 0.58 = 20.3 → 20, with or without Henry.
  const skill = simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(agumon))],
    enemies: [fighter(caster({ kind: 'damage', target: 'firstEnemy', coefficient: 1 }))],
    tamer: henry,
  })
  expect(skillHit(skill)).toMatchObject({ atMs: 3000, damage: 20 })
})

test('T.K. raises skill healing by 20% and Kari the shields by 20%', () => {
  const run = (sheet: Sheet, tamer: Passive, hp?: number) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(sheet, hp === undefined ? {} : { hp })],
      enemies: [fighter(virusTarget)],
      tamer,
    })

  // T.K.: 35 SKI × 1.2 = 42, from 20 HP up to 62.
  const heal = run(
    caster({ kind: 'heal', target: 'self', coefficient: 1 }),
    { kind: 'heal', bonus: 0.2 },
    20,
  )
  expect(firstOf(heal, 'heal')).toMatchObject({ amount: 42, hp: 62 })

  // Kari: 0.6 × 35 = 21, × 1.2 = 25.2 → 25.
  const shield = run(
    caster({ kind: 'shield', target: 'self', coefficient: 0.6, durationMs: 5000 }),
    { kind: 'shield', bonus: 0.2 },
  )
  expect(firstOf(shield, 'shield')).toMatchObject({ amount: 25 })
})
