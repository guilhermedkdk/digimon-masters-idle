import { expect, test } from 'vitest'
import { type BattleLog, type Effect, type Sheet, simulateBattle } from '../src'
import { agumon, fighter, quiet, terriermon, virusTarget, wormmon } from './fixtures'

function basicTimes(log: BattleLog, side: 'ally' | 'enemy', slot: 1 | 2 | 3) {
  return log.events.flatMap((event) =>
    event.kind === 'hit' &&
    event.cause === 'basic' &&
    event.source.side === side &&
    event.source.slot === slot
      ? [event.atMs]
      : [],
  )
}

/**
 * A quiet Agumon whose first basic fills the bar, so its skill starts at 2 s, lands at 3 s
 * and the sequence ends at 3.5 s.
 */
function caster(effect: Effect): Sheet {
  return {
    ...quiet(agumon),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 0 },
    skill: { ...agumon.skill, effects: [effect] },
  }
}

test('a slow stretches the basic clock without losing its progress', () => {
  // Wormmon fills the bar at 12 s; Sticky Net lands at 12.7 s on every enemy for 4 s, at SKI 75
  // 18.698 + 0.062988 × 75 = 23.42% (GC02). Each enemy had charged 700 of its 2000 ms: the rest
  // takes 1300 / 0.7658 = 1697.6 ms, so the next whole millisecond, 14.398 s. From there, 2302 ms
  // at 0.7658 charge 1762.8 ms by 16.7 s, and the last 237.2 ms come at full rate, at 16.938 s.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(wormmon))],
    enemies: [fighter(virusTarget), fighter(virusTarget)],
  })

  for (const slot of [1, 2] as const) {
    expect(basicTimes(log, 'enemy', slot).filter((atMs) => atMs > 12_000 && atMs < 18_000)).toEqual(
      [14_398, 16_938],
    )
  }
  expect(
    log.events.filter((event) => event.kind === 'modifier' && event.atMs === 12_700),
  ).toHaveLength(2)
  const slow = log.events.find((event) => event.kind === 'modifier')
  expect(slow).toMatchObject({ atMs: 12_700, property: 'basicRate', untilMs: 16_700 })
  expect(slow?.kind === 'modifier' && slow.intensity).toBeCloseTo(0.234221, 9)
})

test('a stun pauses the basic clock and resumes it where it stopped', () => {
  // Terriermon fills the bar at 10.8 s; Terrier Tornado lands at 11.5 s for a fixed 1.2 s (TT-A).
  // The enemy had charged 1500 ms; it resumes at 12.7 s and fires 500 ms later.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(terriermon))],
    enemies: [fighter(virusTarget)],
  })

  expect(
    basicTimes(log, 'enemy', 1)
      .filter((atMs) => atMs > 10_000)
      .slice(0, 2),
  ).toEqual([13_200, 15_200])
  expect(log.events.find((event) => event.kind === 'control')).toMatchObject({
    atMs: 11_500,
    untilMs: 12_700,
  })
})

test('damage over time ticks each second through DEF and affinity, the last tick at expiry', () => {
  // 2% of 300 HP (VIT1) = 6 raw, × 0.5 for DEF 50, × 1.2 for Vaccine on Virus = 3.6 → 4. With SKI 35
  // and k = 35 the curve gives 4 s, so ticks land at 4, 5, 6 and 7 s (formulas 3.1.2).
  const log = simulateBattle({
    mode: 'boss',
    allies: [
      fighter(
        caster({
          kind: 'dot',
          target: 'firstEnemy',
          fractionOfMaxHp: 0.02,
          tickMs: 1000,
          durationMs: { reference: 4000, k0: 35 },
        }),
      ),
    ],
    enemies: [fighter(virusTarget)],
  })

  // The caster recasts at 6.5 s, whose ticks fall on the half seconds until 10.5 s.
  const ticks = log.events.flatMap((event) =>
    event.kind === 'hit' && event.cause === 'dot' ? [[event.atMs, event.damage]] : [],
  )
  expect(ticks.filter(([atMs = 0]) => atMs <= 8000 && atMs % 1000 === 0)).toEqual([
    [4000, 4],
    [5000, 4],
    [6000, 4],
    [7000, 4],
  ])
})

test('a shield absorbs damage after DEF and affinity', () => {
  // The shield holds 0.6 × 35 SKI = 21. The enemy hits at 4 s for
  // 100 ATK × (1 − 0.9·35/75) / 1.2 (Virus on Vaccine) = 48.3 → 48: 21 absorbed, 27 lost.
  const bruiser: Sheet = {
    ...virusTarget,
    distribution: { vit: 0.3, atk: 0.5, ski: 0, def: 0.2 },
    basic: { ...virusTarget.basic, intervalMs: 4000 },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [
      fighter(caster({ kind: 'shield', target: 'self', coefficient: 0.6, durationMs: 5000 })),
    ],
    enemies: [fighter(bruiser)],
  })

  expect(log.events.find((event) => event.kind === 'shield')).toMatchObject({
    atMs: 3000,
    amount: 21,
    untilMs: 8000,
  })
  expect(log.events.find((event) => event.kind === 'hit' && event.atMs === 4000)).toMatchObject({
    damage: 48,
    absorbed: 21,
    hp: 130 - 27,
  })
})

test('healing never goes past max HP', () => {
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(caster({ kind: 'heal', target: 'self', coefficient: 1 }), { hp: 120 })],
    enemies: [fighter(virusTarget)],
  })

  expect(log.events.find((event) => event.kind === 'heal')).toMatchObject({
    // A heal of 35 SKI on 120 of 130 HP (VIT1) gives only the 10 missing.
    atMs: 3000,
    amount: 10,
    hp: 130,
  })
})

test('a buff raises the stat only while it lasts', () => {
  // Two basics fill the bar at 4 s; +50% ATK lands at 5 s for 4 s and basics restart at 5.5 s,
  // so 7.5 s is buffed and 9.5 s is not. Agumon on the Virus target: 65 × 0.5 × 1.2 = 39, and
  // 97.5 × 0.5 × 1.2 = 58.5 → 59 while buffed.
  const buffer: Sheet = {
    ...caster({
      kind: 'buff',
      target: 'self',
      property: 'atk',
      magnitude: {
        scales: 'duration',
        intensity: 0.5,
        durationMs: { reference: 4000, k0: 35 },
      },
    }),
    basic: { intervalMs: 2000, energy: 500, coefficient: 1 },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(buffer)],
    enemies: [fighter(virusTarget)],
  })

  const damages = log.events.flatMap((event) =>
    event.kind === 'hit' && event.cause === 'basic' && event.source.side === 'ally'
      ? [[event.atMs, event.damage]]
      : [],
  )
  expect(damages.slice(0, 4)).toEqual([
    [2000, 39],
    [4000, 39],
    [7500, 59],
    [9500, 39],
  ])
})

test('suppression halves the energy the target adds, not what the bar holds', () => {
  // H16: Electro Shocker style, 50% for 5 s at the reference SKI, from 3 s on. The enemy adds 100
  // per basic at 2, 4 and 6 s: 100, then 50 and 50.
  const log = simulateBattle({
    mode: 'boss',
    allies: [
      fighter(
        caster({
          kind: 'debuff',
          target: 'firstEnemy',
          property: 'energyGain',
          magnitude: {
            scales: 'duration',
            intensity: 0.5,
            durationMs: { reference: 5000, k0: 35, minimum: 1000 },
          },
        }),
      ),
    ],
    enemies: [fighter({ ...virusTarget, basic: { ...virusTarget.basic, energy: 100 } })],
  })

  const enemyBar = log.events.flatMap((event) =>
    event.kind === 'energy' && event.side === 'enemy' ? [[event.atMs, event.energy]] : [],
  )
  expect(enemyBar.slice(0, 3)).toEqual([
    [2000, 100],
    [4000, 150],
    [6000, 200],
  ])
})

test("a skill's later effects on the first enemy stay on the enemy its first effect chose", () => {
  // D57 and D61: Electro Shocker suppresses "that same target", and Pummel Whack weakens the enemy
  // "if it survives". A follow-up whose target fell lands on nobody, not on the next enemy.
  const strike = (coefficient: number): Sheet => ({
    ...caster({ kind: 'damage', target: 'firstEnemy', coefficient }),
    skill: {
      ...agumon.skill,
      effects: [
        { kind: 'damage', target: 'firstEnemy', coefficient },
        {
          kind: 'debuff',
          target: 'firstEnemy',
          property: 'atk',
          magnitude: {
            scales: 'duration',
            intensity: 0.3,
            durationMs: { reference: 5000, k0: 35 },
          },
        },
      ],
    },
  })
  const weakened = (coefficient: number) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(strike(coefficient))],
      enemies: [fighter(virusTarget), fighter(virusTarget)],
    }).events.flatMap((event) => (event.kind === 'modifier' ? [event.target.slot] : []))

  expect(weakened(100)).toEqual([])
  expect(new Set(weakened(0.01))).toEqual(new Set([1]))
})

test('anticure cuts the heal a skill gives its target', () => {
  // H17: the enemy lands 50% anticure at 3 s for 5 s; the ally heals itself at 5 s for 35 SKI,
  // and gets half, 17.5 → 18.
  const curse: Sheet = caster({
    kind: 'debuff',
    target: 'firstEnemy',
    property: 'healReceived',
    magnitude: { scales: 'duration', intensity: 0.5, durationMs: { reference: 5000, k0: 35 } },
  })
  const healer: Sheet = {
    ...caster({ kind: 'heal', target: 'self', coefficient: 1 }),
    basic: { intervalMs: 2000, energy: 500, coefficient: 0 },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(healer, { hp: 100 })],
    enemies: [fighter(curse)],
  })

  expect(log.events.find((event) => event.kind === 'heal')).toMatchObject({
    atMs: 5000,
    amount: 18,
    hp: 118,
  })
})

test('a precharged boss fight starts both bars full to the setup, and enemies cast in their order', () => {
  // PVE13: 60 of 100 energy on both sides, and the enemy skills run slot 2 → slot 1.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(agumon))],
    enemies: [fighter(quiet(agumon)), fighter(quiet(agumon))],
    startEnergy: 600,
    enemySkillOrder: [2, 1],
  })

  expect(log.events.slice(0, 2)).toEqual([
    { kind: 'energy', atMs: 0, side: 'ally', energy: 600 },
    { kind: 'energy', atMs: 0, side: 'enemy', energy: 600 },
  ])
  const casts = log.events.flatMap((event) =>
    event.kind === 'skillStart' && event.fighter.side === 'enemy' ? [event.fighter.slot] : [],
  )
  expect(casts.slice(0, 2)).toEqual([2, 1])
})
