import { expect, test } from 'vitest'
import { type BattleEvent, type Effect, type Sheet, simulateBattle } from '../src'
import { agumon, fighter, quiet, virusTarget } from './fixtures'

// A quiet Agumon (SKI 35) whose first basic fills the bar: its skill starts at 2 s, lands at
// 3 s and the sequence ends at 3.5 s. One raw point of skill damage on the Virus target deals
// 0.5 (DEF 50) × 1.2 (Vaccine on Virus) = 0.6.
function caster(...effects: [Effect, ...Effect[]]): Sheet {
  return {
    ...quiet(agumon),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 0 },
    skill: { ...agumon.skill, effects },
  }
}

const at = (atMs: number) => (event: BattleEvent) => event.atMs === atMs && event.kind !== 'energy'
const ally = (slot: 1 | 2 | 3) => ({ side: 'ally', slot }) as const
const enemy = (slot: 1 | 2 | 3) => ({ side: 'enemy', slot }) as const

test('a hybrid skill applies every effect at once, its heal before its damage (C14)', () => {
  // The heal of 0.5 × 35 = 17.5 → 18 lands on every living ally first; then 1.0 × 35 = 35 raw →
  // 21 fells the last enemy (20 HP).
  const log = simulateBattle({
    mode: 'boss',
    allies: [
      fighter(
        caster(
          { kind: 'damage', target: 'firstEnemy', coefficient: 1 },
          { kind: 'heal', target: 'allAllies', coefficient: 0.5 },
        ),
        { hp: 40 },
      ),
      fighter(quiet(agumon), { hp: 125 }),
    ],
    enemies: [fighter(virusTarget, { hp: 20 })],
  })

  expect(log.events.filter(at(3000))).toEqual([
    { kind: 'heal', atMs: 3000, source: ally(1), target: ally(1), amount: 18, hp: 58 },
    { kind: 'heal', atMs: 3000, source: ally(1), target: ally(2), amount: 5, hp: 130 },
    {
      kind: 'hit',
      atMs: 3000,
      source: ally(1),
      target: enemy(1),
      cause: 'skill',
      damage: 21,
      hp: 0,
    },
    { kind: 'defeat', atMs: 3000, fighter: enemy(1) },
  ])
  expect(log.outcome).toBe('victory')
})

test('the field priority picks slot 2, then 1, then 3, after the area damage resolves', () => {
  // MetalGreymon's pattern (GDD 12.44): 21 on every enemy, then 21 more on the priority target.
  // Slot 2 enters with 1 HP and falls to the area damage, so the extra hit goes to slot 1.
  const log = simulateBattle({
    mode: 'boss',
    allies: [
      fighter(
        caster(
          { kind: 'damage', target: 'allEnemies', coefficient: 1 },
          { kind: 'damage', target: 'priorityEnemy', coefficient: 1 },
        ),
      ),
    ],
    enemies: [fighter(virusTarget), fighter(virusTarget, { hp: 1 }), fighter(virusTarget)],
  })

  expect(
    log.events
      .filter(at(3000))
      .flatMap((event) => (event.kind === 'hit' ? [[event.target.slot, event.hp]] : [])),
  ).toEqual([
    [1, 279],
    [2, 0],
    [3, 279],
    [1, 258],
  ])
})

test('a chain hits the lowest EHP and repeats 20% weaker on each kill until a hit leaves one up', () => {
  // EHP in raw skill damage is HP / 0.6: slot 2 (15 HP) 25, slot 3 (30 HP) 50, slot 1 250.
  // 35 raw fells slot 2; 28 raw → 16.8 → 17 leaves slot 3 at 13 and ends the chain.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(caster({ kind: 'damage', target: 'lowestEhp', coefficient: 1, chain: 0.8 }))],
    enemies: [
      fighter(virusTarget),
      fighter(virusTarget, { hp: 15 }),
      fighter(virusTarget, { hp: 30 }),
    ],
  })

  expect(log.events.filter(at(3000))).toEqual([
    {
      kind: 'hit',
      atMs: 3000,
      source: ally(1),
      target: enemy(2),
      cause: 'skill',
      damage: 21,
      hp: 0,
    },
    { kind: 'defeat', atMs: 3000, fighter: enemy(2) },
    {
      kind: 'hit',
      atMs: 3000,
      source: ally(1),
      target: enemy(3),
      cause: 'skill',
      damage: 17,
      hp: 13,
    },
  ])
})

test('the lowest EHP counts the direct resistance a skill hit meets (H32)', () => {
  // From 2 s slot 1 resists half: its 20 HP take 70 raw, more than the 50 of slot 2 (30 HP).
  const resisting: Sheet = {
    ...virusTarget,
    basic: { intervalMs: 1000, energy: 1000, coefficient: 0 },
    skill: {
      ...virusTarget.skill,
      effects: [
        {
          kind: 'buff',
          target: 'self',
          property: 'directResistance',
          magnitude: {
            scales: 'duration',
            intensity: 0.5,
            durationMs: { reference: 20_000, k0: 35, minimum: 20_000 },
          },
        },
      ],
    },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(caster({ kind: 'damage', target: 'lowestEhp', coefficient: 1, chain: 0.8 }))],
    enemies: [fighter(resisting, { hp: 20 }), fighter(virusTarget, { hp: 30 })],
  })

  expect(log.events.find((event) => event.kind === 'hit' && event.cause === 'skill')).toMatchObject(
    { atMs: 3000, target: enemy(2), damage: 21, hp: 9 },
  )
})

test('a chain on the first enemy moves on to the next one after each kill', () => {
  // The skill's first enemy stays its target for later effects, but the chain picks again.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(caster({ kind: 'damage', target: 'firstEnemy', coefficient: 1, chain: 0.8 }))],
    enemies: [fighter(virusTarget, { hp: 15 }), fighter(virusTarget, { hp: 15 })],
  })

  expect(
    log.events
      .filter(at(3000))
      .flatMap((event) => (event.kind === 'hit' ? [[event.target.slot, event.hp]] : [])),
  ).toEqual([
    [1, 0],
    [2, 0],
  ])
})

test('a stun aimed at the casting enemy interrupts it, or falls on the first living enemy', () => {
  // Rapidmon's pattern (GDD 12.44). The enemy bar fills at 2.5 s: slot 1 casts until 2.7 s and
  // slot 2 from 2.7 s, landing at 3.7 s, so at 3 s slot 2 is the one casting.
  const briefCaster: Sheet = {
    ...quiet(virusTarget),
    skill: { ...virusTarget.skill, executionMs: 200, applicationMs: 100 },
  }
  const charger = (intervalMs: number): Sheet => ({
    ...quiet(virusTarget),
    basic: { intervalMs, energy: 1000, coefficient: 0 },
  })
  const stunner = caster({
    kind: 'control',
    target: 'castingEnemy',
    durationMs: { reference: 1000, k0: 35 },
  })
  const run = (intervalMs: number) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(stunner)],
      enemies: [fighter(briefCaster), fighter(charger(intervalMs))],
    }).events.filter(at(3000))

  expect(run(2500)).toEqual([
    { kind: 'control', atMs: 3000, source: ally(1), target: enemy(2), untilMs: 4000 },
    { kind: 'interrupt', atMs: 3000, fighter: enemy(2) },
  ])
  expect(run(5000)).toEqual([
    { kind: 'control', atMs: 3000, source: ally(1), target: enemy(1), untilMs: 4000 },
  ])
})

test('a heal aimed at the most hurt ally goes to the lowest share of HP, the executor included', () => {
  // Patamon's Hidden Power (GDD 12.28): slot 2 at 30/65 is lower than slot 3 at 40/65.
  const log = simulateBattle({
    mode: 'boss',
    allies: [
      fighter(caster({ kind: 'heal', target: 'lowestHpAlly', coefficient: 1 })),
      fighter(quiet(agumon), { hp: 30 }),
      fighter(quiet(agumon), { hp: 40 }),
    ],
    enemies: [fighter(virusTarget)],
  })

  expect(log.events.find((event) => event.kind === 'heal')).toEqual({
    kind: 'heal',
    atMs: 3000,
    source: ally(1),
    target: ally(2),
    amount: 35,
    hp: 65,
  })
})

test('Digital Hazard trades half of natural DEF for ATK while it lasts, and renewing it never trades twice', () => {
  // PAS22: DEF↓ 50% and ATK↑ 33.3% turn ATK 60 and DEF 40 into 80 and 20 for 4 s. Basics on the
  // Virus target deal 60 × 0.6 = 36 and, traded, 80 × 0.6 = 48.
  const berserk = (energy: number): Sheet => ({
    ...caster({
      kind: 'conversion',
      fraction: { base: 0.5, perSki: 0, cap: 0.5 },
      durationMs: 4000,
    }),
    distribution: { vit: 0.325, atk: 0.3, ski: 0.175, def: 0.2 },
    basic: { intervalMs: 2000, energy, coefficient: 1 },
  })
  const run = (energy: number) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(berserk(energy))],
      enemies: [fighter(virusTarget)],
    })
  const basics = (energy: number) =>
    run(energy)
      .events.flatMap((event) =>
        event.kind === 'hit' && event.cause === 'basic' && event.source.side === 'ally'
          ? [[event.atMs, event.damage]]
          : [],
      )
      .slice(0, 4)

  // Every second basic fills the bar: the trade lands at 5 s and is over by 9.5 s.
  expect(basics(500)).toEqual([
    [2000, 36],
    [4000, 36],
    [7500, 48],
    [9500, 36],
  ])
  expect(
    run(500)
      .events.filter((event) => event.kind === 'modifier')
      .slice(0, 2),
  ).toMatchObject([
    { atMs: 5000, target: ally(1), property: 'def', direction: 'debuff', untilMs: 9000 },
    { atMs: 5000, target: ally(1), property: 'atk', direction: 'buff', untilMs: 9000 },
  ])
  // Every basic fills the bar: each recast renews the trade, still at 80 ATK.
  expect(basics(1000).slice(0, 3)).toEqual([
    [2000, 36],
    [5500, 48],
    [9000, 48],
  ])
})
