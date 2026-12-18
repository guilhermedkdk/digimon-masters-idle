import { expect, test } from 'vitest'
import {
  type BattleEvent,
  type BattleLog,
  type Combatant,
  type Effect,
  type Sheet,
  simulateBattle,
  type Trait,
} from '../src'
import { agumon, fighter, quiet, salamon, virusTarget, withTrait } from './fixtures'

// The Alpha passives and skills of the Ultimate starters (GDD 5.5.2) and of Map 1 (5.2.1, 5.4.1,
// 5.6.1), with PAS14, PAS22, Poison and TK1 on D64 (formulas 4.3 to 4.6).

type Cause = Extract<BattleEvent, { kind: 'hit' }>['cause']

const hits = (log: BattleLog, side: 'ally' | 'enemy', cause: Cause = 'basic') =>
  log.events.flatMap((event) =>
    event.kind === 'hit' && event.cause === cause && event.source.side === side ? [event] : [],
  )

const damages = (log: BattleLog, side: 'ally' | 'enemy', cause: Cause = 'basic', count = 6) =>
  hits(log, side, cause)
    .slice(0, count)
    .map(({ damage }) => damage)

const heals = (log: BattleLog) =>
  log.events.filter(
    (event): event is Extract<BattleEvent, { kind: 'heal' }> => event.kind === 'heal',
  )

// An enemy that hurts with its basics but never fills its bar.
const brute: Sheet = { ...agumon, basic: { ...agumon.basic, energy: 0 } }

// A brute that takes a long time to fall.
const tank: Sheet = { ...brute, distribution: { vit: 0.7, atk: 0.2, ski: 0.05, def: 0.05 } }

// A tough target that never hurts and never fills its bar: 1,000 HP points of VIT share.
const dummy: Sheet = {
  ...virusTarget,
  distribution: { vit: 0.95, atk: 0, ski: 0, def: 0.05 },
}

const caster = (effect: Effect, energy = 1000): Sheet => ({
  ...quiet(agumon),
  basic: { intervalMs: 2000, energy, coefficient: 0 },
  skill: { executionMs: 1000, applicationMs: 500, effects: [effect] },
})

const farm = (allies: Combatant[], enemies: Combatant[]) =>
  simulateBattle({
    mode: 'farm',
    allies: allies as [Combatant],
    enemies: enemies as [Combatant],
  })

const boss = (allies: Combatant[], enemies: Combatant[], startEnergy = 0) =>
  simulateBattle({
    mode: 'boss',
    allies: allies as [Combatant],
    enemies: enemies as [Combatant],
    startEnergy,
  })

const linearDebuff = (property: 'atk' | 'basicRate' | 'energyGain', intensity: number) =>
  ({
    kind: 'debuff',
    target: 'firstEnemy',
    property,
    magnitude: {
      scales: 'linear',
      intensity: { base: intensity, perSki: 0, cap: intensity },
      durationMs: 60_000,
    },
  }) as const

test('PAS14: a guard counts a status of any origin, even one the attacker put on itself', () => {
  // The brute trades DEF for ATK at 0.5 s (PAS22): its own DEF↓ arms a guard that reads DEF↓.
  const hazard: Sheet = {
    ...brute,
    basic: { ...brute.basic, energy: 1000 },
    skill: {
      executionMs: 1000,
      applicationMs: 500,
      effects: [
        { kind: 'conversion', fraction: { base: 0.3, perSki: 0, cap: 0.3 }, durationMs: 60_000 },
      ],
    },
  }
  const run = (trait?: Trait) =>
    damages(
      boss([fighter(trait ? withTrait(quiet(agumon), trait) : quiet(agumon))], [fighter(hazard)]),
      'enemy',
      'basic',
      2,
    )[1] ?? 0
  // Its second basic, at 4 s, comes after the trade.
  expect(run({ kind: 'debuffedAttackerGuard', debuffs: ['def'], factor: 0.92 })).toBe(
    Math.round(run() * 0.92),
  )
})

test('a linear DoT reads the applicator SKI at each tick and lasts its fixed time (ALN3, H15)', () => {
  const ivy: Effect = {
    kind: 'dot',
    target: 'firstEnemy',
    intensity: { base: 0.05, perSki: 0, cap: 0.1 },
    tickMs: 1000,
    durationMs: 5000,
    poison: true,
  }
  const log = boss([fighter(caster(ivy, 0))], [fighter(dummy)], 1000)
  const ticks = hits(log, 'ally', 'dot').filter(({ atMs }) => atMs <= 8000)
  // The full bar starts the skill with the first basic, at 2 s: it lands at 2.5 s and ticks
  // each second, the last one at the expiry, 7.5 s.
  expect(ticks.map(({ atMs }) => atMs)).toEqual([3500, 4500, 5500, 6500, 7500])
  expect(new Set(ticks.map(({ damage }) => damage)).size).toBe(1)
})

test('Parasitic Vines: a basic on a poisoned enemy heals the most wounded ally (PAL-A, M1R02-R)', () => {
  const vines = (dot: Partial<Extract<Effect, { kind: 'dot' }>>): Sheet =>
    withTrait(
      {
        ...caster({
          kind: 'dot',
          target: 'firstEnemy',
          intensity: { base: 0.01, perSki: 0, cap: 0.01 },
          tickMs: 1000,
          durationMs: 60_000,
          ...dot,
        } as Effect),
        basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
      },
      { kind: 'poisonFeed', share: 0.02 },
    )
  const run = (sheet: Sheet) =>
    heals(boss([fighter(sheet, { hp: 50 })], [fighter(dummy)], 1000)).filter(
      ({ source }) => source.side === 'ally',
    )

  // The Poison lands at 2.5 s, after the first basic; the basics after it, at 5 and 8 s (each one
  // fills the bar again), heal 2% of 130 = 2.6 → 3.
  expect(run(vines({ poison: true })).slice(0, 2)).toMatchObject([
    { atMs: 5000, amount: 3 },
    { atMs: 8000, amount: 3 },
  ])
  // Another DoT is no Poison.
  expect(run(vines({ poison: false }))).toEqual([])
})

test('Electric Rhythm: every third basic deals 30% more (BET-B)', () => {
  const rhythm = withTrait(agumon, { kind: 'rhythm', every: 3, factor: 1.3 })
  const [first, , third, , , sixth] = damages(farm([fighter(rhythm)], [fighter(dummy)]), 'ally')
  expect(third).toBe(Math.round(((first ?? 0) * 1.3 * 10) / 10))
  expect(sixth).toBe(third)
})

test('Cruel Intent: basics deal 20% more on a target at half of its HP or less (IMP-B)', () => {
  const cruel = withTrait(agumon, { kind: 'basicDamageVsWounded', share: 0.5, factor: 1.2 })
  const plain = damages(farm([fighter(agumon)], [fighter(dummy, { hp: 150 })]), 'ally', 'basic', 1)
  const wounded = damages(farm([fighter(cruel)], [fighter(dummy, { hp: 150 })]), 'ally', 'basic', 1)
  const healthy = damages(farm([fighter(cruel)], [fighter(dummy)]), 'ally', 'basic', 1)
  expect(wounded[0]).toBe(Math.round((plain[0] ?? 0) * 1.2))
  expect(healthy).toEqual(plain)
})

test('Grudge: three basics taken arm a charge that makes the next own basic 30% stronger (GOB-B)', () => {
  // The brute hits every 2 s; the holder, slower, every 7 s: by then three basics armed a charge.
  const plain: Sheet = { ...agumon, basic: { ...agumon.basic, intervalMs: 7000, energy: 0 } }
  const holder = withTrait(plain, { kind: 'grudge', every: 3, factor: 1.3 })
  const run = (sheet: Sheet) =>
    damages(
      farm([fighter(sheet, { level: 30 })], [fighter(brute), fighter(dummy)]),
      'ally',
      'basic',
      3,
    )
  const [charged, second] = run(holder)
  const [base] = run(plain)
  expect(charged).toBe(Math.round((base ?? 0) * 1.3))
  // Spent: counting starts over, and three more basics by 14 s arm it again.
  expect(second).toBe(charged)
})

test('Grudge never strengthens a basic of the same instant that armed it (GOB-B)', () => {
  // Both hit every 2 s: the third basic taken, at 6 s, lands with the holder's own third basic.
  const holder = withTrait(
    { ...agumon, basic: { ...agumon.basic, energy: 0 } },
    { kind: 'grudge', every: 3, factor: 1.3 },
  )
  const [a, b, c, d] = damages(
    farm([fighter(holder, { level: 5 })], [fighter(tank, { level: 5 })]),
    'ally',
  )
  expect([a, b, c]).toEqual([a, a, a])
  expect(d).toBe(Math.round((a ?? 0) * 1.3))
})

test('Retribution: every third basic taken strikes back the first enemy with 40% of a raw basic, at most every 3 s (ETE-A)', () => {
  const etemon = withTrait(
    { ...agumon, basic: { ...agumon.basic, energy: 0, intervalMs: 60_000 } },
    { kind: 'counter', every: 3, share: 0.4, cooldownMs: 3000 },
  )
  const fast: Sheet = { ...tank, basic: { ...tank.basic, intervalMs: 500 } }
  const log = farm([fighter(etemon, { level: 40 })], [fighter(fast), fighter(dummy)])
  const counters = hits(log, 'ally', 'counter')
  // Basics at 0.5, 1, 1.5 s: the third sets it off; the count stops at three until 4.5 s.
  expect(counters.map(({ atMs }) => atMs).slice(0, 3)).toEqual([1500, 4500, 7500])
  expect(counters.every(({ target }) => target.slot === 1)).toBe(true)
})

test('Glacial Focus: from the second basic in a row on one enemy, 3 more energy (SEA-B)', () => {
  const focus = withTrait(
    { ...quiet(agumon), basic: { intervalMs: 2000, energy: 200, coefficient: 1 } },
    { kind: 'focusEnergy', energy: 230 },
  )
  const energy = boss([fighter(focus)], [fighter(dummy)])
    .events.flatMap((event) =>
      event.kind === 'energy' && event.side === 'ally' ? [event.energy] : [],
    )
    .slice(0, 3)
  expect(energy).toEqual([200, 430, 660])
})

test('Thunder Focus: two basics in a row on the skill target make the skill 15% stronger (MSEA-A)', () => {
  const javelin: Sheet = {
    ...agumon,
    basic: { intervalMs: 2000, energy: 500, coefficient: 1 },
    skill: {
      executionMs: 1000,
      applicationMs: 500,
      effects: [{ kind: 'damage', target: 'firstEnemy', coefficient: 3 }],
    },
  }
  const focused = withTrait(javelin, { kind: 'focusedSkill', basics: 2, factor: 1.15 })
  const run = (sheet: Sheet) =>
    damages(boss([fighter(sheet)], [fighter(dummy)]), 'ally', 'skill', 2)
  const [plain] = run(javelin)
  const [first, second] = run(focused)
  // Both rounded: within a point of 115%.
  expect(Math.abs((first ?? 0) - (plain ?? 0) * 1.15)).toBeLessThanOrEqual(1)
  expect(first).toBeGreaterThan(plain ?? 0)
  // The count starts over with each skill: two more basics before the next one.
  expect(second).toBe(first)
})

test('Relentless Momentum: a kill by its own basic hastens it by 10% for 4 s (PD-B)', () => {
  const momentum = withTrait(agumon, { kind: 'hasteOnKill', intensity: 0.1, durationMs: 4000 })
  const frail: Sheet = { ...dummy, distribution: { vit: 0.05, atk: 0, ski: 0, def: 0.95 } }
  const log = farm([fighter(momentum, { level: 20 })], [fighter(frail), fighter(dummy)])
  const haste = log.events.find((event) => event.kind === 'modifier')
  expect(haste).toMatchObject({ property: 'basicRate', direction: 'buff', intensity: 0.1 })
  const [kill, next] = hits(log, 'ally').map(({ atMs }) => atMs)
  // 2 s over 1.1 → 1.82 s.
  expect((next ?? 0) - (kill ?? 0)).toBe(1819)
})

test('Electrostatic Armor: the holder takes 10% less direct damage from a suppressed attacker (MKA-B)', () => {
  const armored = withTrait(caster(linearDebuff('energyGain', 0.5)), {
    kind: 'suppressedAttackerGuard',
    factor: 0.9,
  })
  const [before, after] = damages(boss([fighter(armored)], [fighter(brute)], 900), 'enemy')
  expect(after).toBe(Math.round((before ?? 0) * 0.9))
})

test('Iron Courage: at 70% of its HP or more the holder also takes 10% less from basics (MG-B)', () => {
  const courage: Trait = {
    kind: 'basicDamageWhileHealthy',
    share: 0.7,
    factor: 1.1,
    basicTaken: 0.9,
  }
  const taken = (hp?: number, trait?: Trait) =>
    damages(
      farm(
        [fighter(trait ? withTrait(agumon, trait) : agumon, hp ? { hp } : {})],
        [fighter(brute)],
      ),
      'enemy',
      'basic',
      1,
    )[0] ?? 0
  expect(taken(undefined, courage)).toBe(Math.round(taken() * 0.9))
  expect(taken(80, courage)).toBe(taken(80))
})

test('Last Stand: at 25% of its HP or less the holder also takes 10% less direct damage (WGR-B)', () => {
  const stand: Trait = {
    kind: 'basicDamageWhileWounded',
    share: 0.5,
    factor: 1.2,
    directTaken: { share: 0.25, factor: 0.9 },
  }
  const taken = (hp: number, trait?: Trait) =>
    damages(
      farm([fighter(trait ? withTrait(agumon, trait) : agumon, { hp })], [fighter(brute)]),
      'enemy',
      'basic',
      1,
    )[0] ?? 0
  expect(taken(30, stand)).toBe(Math.round(taken(30) * 0.9))
  expect(taken(60, stand)).toBe(taken(60))
})

test('Emergency Breeze: the third basic heals 10% instead of 6% a recipient at 30% or less (RAP-B)', () => {
  const breeze = withTrait(quiet(agumon), {
    kind: 'basicHeal',
    every: 3,
    share: 0.06,
    low: { share: 0.3, heal: 0.1 },
  })
  const run = (hp: number) => heals(farm([fighter(breeze, { hp })], [fighter(dummy)]))[0]?.amount
  // 10% of 130 = 13; 6% = 7.8 → 8.
  expect(run(30)).toBe(13)
  expect(run(60)).toBe(8)
})

test('TK1 raises the healing Lillymon diverts, once, by the T.K. of her side (D64)', () => {
  // The ally Lillymon cuts the healer by half and diverts half of what she prevents.
  const temptation: Effect = {
    kind: 'debuff',
    target: 'firstEnemy',
    property: 'healReceived',
    magnitude: {
      scales: 'linear',
      intensity: { base: 0.5, perSki: 0, cap: 0.5 },
      durationMs: 60_000,
    },
    appropriation: 0.5,
  }
  const healer: Sheet = {
    ...quiet(salamon),
    basic: { intervalMs: 1000, energy: 0, coefficient: 0 },
    trait: { kind: 'basicHeal', every: 1, share: 0.5 },
  }
  const diverted = (tamer?: { kind: 'heal'; bonus: number }) =>
    heals(
      simulateBattle({
        mode: 'boss',
        allies: [fighter(caster(temptation), { hp: 10 })],
        enemies: [fighter(healer, { hp: 20 })],
        startEnergy: 1000,
        ...(tamer ? { tamer } : {}),
      }),
    ).find(({ source }) => source.side === 'ally')?.amount ?? 0
  expect(diverted({ kind: 'heal', bonus: 0.2 })).toBe(Math.round(diverted() * 1.2))
})

test('Static Interference never draws in a farm battle, which has no energy (TEN-A)', () => {
  const interference = withTrait(agumon, {
    kind: 'basicDebuff',
    chance: 1,
    property: 'energyGain',
    intensity: 0.15,
    durationMs: 3000,
  })
  const statuses = (mode: 'farm' | 'boss') =>
    simulateBattle({
      mode,
      allies: [fighter(interference)],
      enemies: [fighter(dummy)],
    }).events.filter((event) => event.kind === 'modifier').length
  expect(statuses('farm')).toBe(0)
  expect(statuses('boss')).toBeGreaterThan(0)
})
