import { expect, test } from 'vitest'
import {
  type BattleEvent,
  type BattleLog,
  type Combatant,
  type Effect,
  type Sheet,
  simulateBattle,
} from '../src'
import { agumon, fighter, quiet, virusTarget } from './fixtures'

// The combat rules of GDD 0.48 to 0.51 (H18 to H28) and the unique mechanics of D63 to D71.

/**
 * A quiet Agumon (SKI 35) whose first basic fills the bar, so its skill starts at 2 s, lands at
 * 3 s and ends at 3.5 s; it casts again every 3.5 s.
 */
function caster(...effects: [Effect, ...Effect[]]): Sheet {
  return {
    ...quiet(agumon),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 0 },
    skill: { ...agumon.skill, effects },
  }
}

function boss(allies: Combatant[], enemies: Combatant[], extra: object = {}): BattleLog {
  return simulateBattle({
    mode: 'boss',
    allies: allies as [Combatant],
    enemies: enemies as [Combatant],
    ...extra,
  })
}

type Hit = Extract<BattleEvent, { kind: 'hit' }>

const hits = (log: BattleLog, cause: Hit['cause'], side: 'ally' | 'enemy' = 'ally'): Hit[] =>
  log.events.filter(
    (event): event is Hit =>
      event.kind === 'hit' && event.cause === cause && event.source.side === side,
  )

function eventsOf<K extends BattleEvent['kind']>(log: BattleLog, kind: K) {
  return log.events.filter(
    (event): event is Extract<BattleEvent, { kind: K }> => event.kind === kind,
  )
}

test('penetration ignores part of the target DEF for that damage only (H18)', () => {
  // 3 × 35 SKI = 105 raw. Half of DEF 50 leaves 25: 0.9·25/65 mitigated, × 1.2 Vaccine on Virus
  // = 82.4 → 82, against 63 through the whole DEF. The caster's own basics still meet DEF 50.
  const sheet = (penetration?: number): Sheet => ({
    ...caster({
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 3,
      ...(penetration === undefined ? {} : { penetration }),
    }),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
  })
  const piercing = boss([fighter(sheet(0.5))], [fighter(virusTarget)])
  const plain = boss([fighter(sheet())], [fighter(virusTarget)])

  expect(hits(piercing, 'skill')[0]?.damage).toBe(82)
  expect(hits(plain, 'skill')[0]?.damage).toBe(63)
  expect(hits(piercing, 'basic').map((hit) => hit.damage)).toEqual(
    hits(plain, 'basic').map((hit) => hit.damage),
  )
  expect(eventsOf(piercing, 'modifier')).toEqual([])
})

test('a shield bonus spends more shield per point it stops, the rest reaching HP (H19)', () => {
  // Each tick is 10% of 130 = 13 raw, × 0.58 for DEF 35 = 7.5 → 8. The shield holds 21. With
  // m = 1.5 the first tick takes 12 of it and nothing of HP; the second takes the last 9, which
  // stop 6, so 2 reach HP.
  const log = boss(
    [
      fighter(
        caster({
          kind: 'dot',
          target: 'firstEnemy',
          fractionOfMaxHp: 0.1,
          tickMs: 1000,
          durationMs: { reference: 4000, k0: 35 },
          shieldBonus: 1.5,
        }),
      ),
    ],
    [fighter(caster({ kind: 'shield', target: 'self', coefficient: 0.6, durationMs: 60_000 }))],
  )

  expect(
    hits(log, 'dot')
      .slice(0, 2)
      .map(({ atMs, damage, absorbed, hp }) => ({ atMs, damage, absorbed, hp })),
  ).toEqual([
    { atMs: 4000, damage: 8, absorbed: 12, hp: 130 },
    { atMs: 5000, damage: 8, absorbed: 9, hp: 128 },
  ])
})

// An enemy that pecks every second for little and never fills its bar.
const pecker: Sheet = { ...agumon, basic: { intervalMs: 1000, energy: 0, coefficient: 0.1 } }
const taunt = caster({ kind: 'taunt', target: 'allEnemies', durationMs: 3000 })
const pecked = (log: BattleLog) =>
  hits(log, 'basic', 'enemy').map(({ atMs, target }) => [atMs, target.slot])

test('a taunt draws the enemy basics to the taunter for a fixed time (H20)', () => {
  // The taunt lands at 3 s and holds until 6 s; the next lands at 8 s.
  const log = boss([fighter(virusTarget), fighter(taunt)], [fighter(pecker)], {
    skillOrder: [2, 1],
  })

  expect(pecked(log).slice(0, 8)).toEqual([
    [1000, 1],
    [2000, 1],
    [3000, 2],
    [4000, 2],
    [5000, 2],
    [6000, 1],
    [7000, 1],
    [8000, 2],
  ])
})

test('a taunt ends with its taunter', () => {
  // 4 per peck: the taunter enters with 6 HP and falls at 4 s.
  const log = boss([fighter(virusTarget), fighter(taunt, { hp: 6 })], [fighter(pecker)], {
    skillOrder: [2, 1],
  })

  expect(pecked(log).slice(0, 5)).toEqual([
    [1000, 1],
    [2000, 1],
    [3000, 2],
    [4000, 2],
    [5000, 1],
  ])
})

test('between two taunters the latest wins (provisional, DEV-35)', () => {
  // Slot 2 taunts at 3 s until 6 s, slot 3 at 4.5 s until 7.5 s.
  const log = boss([fighter(virusTarget), fighter(taunt), fighter(taunt)], [fighter(pecker)], {
    skillOrder: [2, 3, 1],
  })

  expect(pecked(log).slice(0, 7)).toEqual([
    [1000, 1],
    [2000, 1],
    [3000, 2],
    [4000, 2],
    [5000, 3],
    [6000, 3],
    [7000, 3],
  ])
})

test("a mark sends the executor's basics to the last enemy while its DoT runs there (D66)", () => {
  // Basics at 2, 4 and 7.5 s; the bar fills at 4 s and the skill lands at 5 s.
  const mephistomon = (durationMs: number): Sheet => ({
    ...caster(
      {
        kind: 'dot',
        target: 'allEnemies',
        fractionOfMaxHp: 0.001,
        tickMs: 1000,
        durationMs: { reference: durationMs, k0: 35 },
      },
      { kind: 'mark', target: 'lastEnemy' },
    ),
    basic: { intervalMs: 2000, energy: 500, coefficient: 1 },
  })
  const enemies = [fighter(virusTarget), fighter(virusTarget), fighter(virusTarget)]
  const targets = (log: BattleLog) =>
    hits(log, 'basic')
      .slice(0, 3)
      .map(({ atMs, target }) => [atMs, target.slot])

  const running = boss([fighter(mephistomon(4000))], enemies)
  expect(eventsOf(running, 'mark')[0]).toMatchObject({ atMs: 5000, target: { slot: 3 } })
  expect(targets(running)).toEqual([
    [2000, 1],
    [4000, 1],
    [7500, 3],
  ])
  // With a 2 s DoT the mark lapses at 7 s and the basics go back to the first enemy.
  expect(targets(boss([fighter(mephistomon(2000))], enemies))).toEqual([
    [2000, 1],
    [4000, 1],
    [7500, 1],
  ])
})

test('a skill counter raises a fixed buff with each application, up to its cap (H21)', () => {
  const log = boss(
    [
      fighter(
        caster({
          kind: 'buff',
          target: 'self',
          property: 'def',
          magnitude: {
            scales: 'duration',
            intensity: 0.3,
            durationMs: { reference: 5000, k0: 35 },
            perApplication: { step: 0.1, cap: 0.7 },
          },
        }),
      ),
    ],
    [fighter(virusTarget)],
  )

  const intensities = eventsOf(log, 'modifier')
    .slice(0, 6)
    .map((event) => event.intensity)
  ;[0.3, 0.4, 0.5, 0.6, 0.7, 0.7].forEach((expected, index) => {
    expect(intensities[index]).toBeCloseTo(expected)
  })
})

test('other allies leave the executor out', () => {
  const log = boss(
    [
      fighter(
        caster({
          kind: 'buff',
          target: 'otherAllies',
          property: 'atk',
          magnitude: {
            scales: 'duration',
            intensity: 0.2,
            durationMs: { reference: 5000, k0: 35 },
          },
        }),
      ),
      fighter(virusTarget),
      fighter(virusTarget),
    ],
    [fighter(virusTarget)],
  )

  expect(
    eventsOf(log, 'modifier')
      .filter((event) => event.atMs === 3000)
      .map((event) => event.target.slot),
  ).toEqual([2, 3])
})

const multihit = (target: 'firstEnemy' | 'randomEnemy', coefficient: number, count: number) =>
  caster({ kind: 'damage', target, coefficient, hits: count })

test('a fixed multihit lands every hit on the same target, dropping the rest if it falls (H22)', () => {
  // 0.85 × 35 × 0.6 = 17.85 → 18 per hit.
  const full = boss([fighter(multihit('firstEnemy', 0.85, 2))], [fighter(virusTarget)])
  expect(
    hits(full, 'skill')
      .filter((hit) => hit.atMs === 3000)
      .map((hit) => [hit.target.slot, hit.damage]),
  ).toEqual([
    [1, 18],
    [1, 18],
  ])

  const felled = boss(
    [fighter(multihit('firstEnemy', 0.85, 2))],
    [fighter(virusTarget, { hp: 10 }), fighter(virusTarget)],
  )
  expect(
    hits(felled, 'skill')
      .filter((hit) => hit.atMs === 3000)
      .map((hit) => hit.target.slot),
  ).toEqual([1])
})

test('a random multihit draws a living enemy per hit from the battle seed (H22)', () => {
  const enemies = [fighter(virusTarget), fighter(virusTarget), fighter(virusTarget)]
  const run = (seed: string) => boss([fighter(multihit('randomEnemy', 0.5, 4))], enemies, { seed })
  const targets = (log: BattleLog) =>
    hits(log, 'skill')
      .filter((hit) => hit.atMs === 3000)
      .map((hit) => hit.target.slot)

  expect(targets(run('a'))).toHaveLength(4)
  expect(run('a')).toEqual(run('a'))
  const sequences = ['a', 'b', 'c', 'd', 'e', 'f'].map((seed) => targets(run(seed)).join())
  expect(new Set(sequences).size).toBeGreaterThan(1)
})

test('a random multihit never picks a fallen enemy', () => {
  const enemies = [fighter(virusTarget, { hp: 1 }), fighter(virusTarget), fighter(virusTarget)]
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
    const log = boss([fighter(multihit('randomEnemy', 0.5, 4))], enemies, { seed })
    const volley = hits(log, 'skill').filter((hit) => hit.atMs === 3000)
    const fell = volley.findIndex((hit) => hit.target.slot === 1)
    expect(volley).toHaveLength(4)
    if (fell >= 0) expect(volley.slice(fell + 1).some((hit) => hit.target.slot === 1)).toBe(false)
  }
})

const fragmenting = (coefficient: number, reference: number, cumulativeCap?: number) =>
  caster({
    kind: 'damage',
    target: 'firstEnemy',
    coefficient,
    fragmentation: {
      intensity: { reference, k0: 35 },
      ...(cumulativeCap === undefined ? {} : { cumulativeCap }),
    },
  })

test('Fragmentation cuts the max HP of a survivor; conventional ones do not add up (H23)', () => {
  // 1.2 × 35 × 0.6 = 25.2 → 25 a cast; at SKI 35 the ELN gives f = 10%, so 300 becomes 270.
  const log = boss([fighter(fragmenting(1.2, 0.1))], [fighter(virusTarget)])

  expect(
    eventsOf(log, 'fragment')
      .slice(0, 2)
      .map(({ atMs, maxHp, hp }) => ({ atMs, maxHp, hp })),
  ).toEqual([
    { atMs: 3000, maxHp: 270, hp: 270 },
    { atMs: 6500, maxHp: 270, hp: 245 },
  ])
  expect(log.start.enemies).toEqual([{ maxHp: 300, hp: 300 }])
})

test('healing stops at the max HP Fragmentation left (H23)', () => {
  // 1.2 × 35 × 0.58 = 24.4 → 24 leaves 106 of 130; 10% off leaves a max of 117, so a heal of
  // 350 restores only 11.
  const log = boss(
    [fighter(fragmenting(1.2, 0.1))],
    [fighter(caster({ kind: 'heal', target: 'self', coefficient: 10 }))],
  )

  expect(eventsOf(log, 'heal')[0]).toMatchObject({ atMs: 3000, amount: 11, hp: 117 })
})

test('a cumulative Fragmentation adds up to its cap (H28)', () => {
  // 2 × 35 × 0.6 = 42 a cast; 20% each time, capped at 75%.
  const log = boss([fighter(fragmenting(2, 0.2, 0.75))], [fighter(virusTarget)])

  expect(
    eventsOf(log, 'fragment')
      .slice(0, 4)
      .map(({ maxHp, hp }) => [maxHp, hp]),
  ).toEqual([
    [240, 240],
    [180, 180],
    [120, 120],
    [75, 75],
  ])
})

test("damage grows with the executor's missing HP (H26)", () => {
  // 35 × (1.6 + 1.6 × 0.5) × 0.6 = 50.4 → 50 at half HP; 35 × 1.6 × 0.6 = 33.6 → 34 at full.
  const sheet = caster({
    kind: 'damage',
    target: 'firstEnemy',
    coefficient: 1.6,
    missingHpBonus: 1.6,
  })

  expect(hits(boss([fighter(sheet, { hp: 65 })], [fighter(virusTarget)]), 'skill')[0]?.damage).toBe(
    50,
  )
  expect(hits(boss([fighter(sheet)], [fighter(virusTarget)]), 'skill')[0]?.damage).toBe(34)
})

test('bonded partners take less damage from basics while both stand (H27)', () => {
  // Agumon's basic on a Virus with DEF 50: 65 × 0.5 × 1.2 = 39; × 0.85 = 33.2 → 33.
  const bonded = (partner: string): Sheet => ({
    ...virusTarget,
    bond: { partner, basicDamageTaken: 0.85 },
  })
  const farm = (partner: Combatant) =>
    simulateBattle({
      mode: 'farm',
      allies: [fighter(bonded('b'), { species: 'a' }), partner],
      enemies: [fighter(agumon)],
    })
  const firstBasic = (log: BattleLog) => hits(log, 'basic', 'enemy')[0]?.damage

  expect(firstBasic(farm(fighter(bonded('a'), { species: 'b' })))).toBe(33)
  expect(firstBasic(farm(fighter(bonded('a'), { species: 'c' })))).toBe(39)
  expect(firstBasic(farm(fighter(bonded('a'), { species: 'b', hp: 0 })))).toBe(39)
})

test('a damage bonus counts while another living ally of the species stands (D71)', () => {
  // 1.8 × 35 × 0.6 = 37.8 → 38; × 1.3 = 49.1 → 49.
  const dracomon = caster({
    kind: 'damage',
    target: 'firstEnemy',
    coefficient: 1.8,
    withAlly: { species: 'dracomon', factor: 1.3 },
  })
  const firstSkill = (allies: Combatant[]) =>
    hits(boss(allies, [fighter(virusTarget)]), 'skill')[0]?.damage

  expect(firstSkill([fighter(dracomon, { species: 'dracomon' })])).toBe(38)
  expect(
    firstSkill([
      fighter(dracomon, { species: 'dracomon' }),
      fighter(virusTarget, { species: 'dracomon' }),
    ]),
  ).toBe(49)
  expect(
    firstSkill([
      fighter(dracomon, { species: 'dracomon' }),
      fighter(virusTarget, { species: 'coredramonblue' }),
    ]),
  ).toBe(38)
})

test('an energy drain empties part of the enemy bar, never below zero (D63)', () => {
  const drain = caster({ kind: 'energyDrain', amount: 200 })
  const enemyBar = (startEnergy: number) =>
    eventsOf(boss([fighter(drain)], [fighter(virusTarget)], { startEnergy }), 'energy').find(
      (event) => event.atMs === 3000 && event.side === 'enemy',
    )?.energy

  expect(enemyBar(600)).toBe(400)
  expect(enemyBar(100)).toBe(0)
})

test('an anticure hands half of the healing it prevents to its most wounded ally (D64)', () => {
  // The enemy heals 140 with 100 missing: 50% anticure lets 70 through and prevents 30, of
  // which 15 go to Lillymon.
  const lillymon = caster({
    kind: 'debuff',
    target: 'firstEnemy',
    property: 'healReceived',
    magnitude: { scales: 'duration', intensity: 0.5, durationMs: { reference: 5000, k0: 35 } },
    appropriation: 0.5,
  })
  const log = boss(
    [fighter(lillymon, { hp: 100 })],
    [fighter(caster({ kind: 'heal', target: 'self', coefficient: 4 }), { hp: 30 })],
  )

  expect(
    eventsOf(log, 'heal')
      .filter((event) => event.atMs === 3000)
      .map(({ source, target, amount, hp }) => [source.side, target.side, amount, hp]),
  ).toEqual([
    ['enemy', 'enemy', 70, 100],
    ['ally', 'ally', 15, 115],
  ])
})
