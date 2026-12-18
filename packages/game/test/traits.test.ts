import { expect, test } from 'vitest'
import {
  type BattleEvent,
  type BattleLog,
  type Combatant,
  type Sheet,
  simulateBattle,
  type Trait,
} from '../src'
import { createRandom } from '../src/random'
import {
  agumon,
  fighter,
  gabumon,
  guilmon,
  inLine,
  patamon,
  quiet,
  salamon,
  terriermon,
  traits,
  virusTarget,
  vmon,
  withTrait,
  wormmon,
} from './fixtures'

// The passives of the starter Rookies and their Champions (GDD 5.1.2, 5.3.1, formulas 4.1 and
// 4.2).

const ally = (slot: 1 | 2 | 3) => ({ side: 'ally', slot }) as const
const enemy = (slot: 1 | 2 | 3) => ({ side: 'enemy', slot }) as const

const hits = (log: BattleLog, side: 'ally' | 'enemy', cause: 'basic' | 'skill' | 'dot' = 'basic') =>
  log.events.flatMap((event) =>
    event.kind === 'hit' && event.cause === cause && event.source.side === side ? [event] : [],
  )

const firstDamage = (log: BattleLog, side: 'ally' | 'enemy', cause?: 'basic' | 'skill' | 'dot') =>
  hits(log, side, cause)[0]?.damage

const heals = (log: BattleLog) =>
  log.events.filter(
    (event): event is Extract<BattleEvent, { kind: 'heal' }> => event.kind === 'heal',
  )

// An enemy that hurts with its basics but never fills its bar.
const brute: Sheet = { ...agumon, basic: { ...agumon.basic, energy: 0 } }

// An enemy whose first basic, at 2 s, fills its bar: at 3 s every ally takes a 50% anticure for
// a minute.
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

const duel = (attacker: Combatant, target: Combatant = fighter(virusTarget)) =>
  simulateBattle({ mode: 'farm', allies: [attacker], enemies: [target] })

test('Fighting Spirit: Agumon basics deal 10% more from 70% of its own HP up', () => {
  // 65 × 0.5 (DEF 50) × 1.2 (Vaccine on Virus) = 39, and × 1.1 = 42.9 → 43. HP 130.
  const spirited = withTrait(agumon, traits.agumon)
  expect(firstDamage(duel(fighter(spirited)), 'ally')).toBe(43)
  expect(firstDamage(duel(fighter(spirited, { hp: 91 })), 'ally')).toBe(43)
  expect(firstDamage(duel(fighter(spirited, { hp: 90 })), 'ally')).toBe(39)
  expect(firstDamage(duel(fighter(agumon)), 'ally')).toBe(39)
})

test('Bloodlust: Guilmon basics deal 15% more at 50% of its own HP or less', () => {
  // 85 × 0.5 = 42.5 → 43, and × 1.15 = 48.9 → 49. HP 110.
  const bloodthirsty = withTrait(guilmon, traits.guilmon)
  expect(firstDamage(duel(fighter(bloodthirsty)), 'ally')).toBe(43)
  expect(firstDamage(duel(fighter(bloodthirsty, { hp: 56 })), 'ally')).toBe(43)
  expect(firstDamage(duel(fighter(bloodthirsty, { hp: 55 })), 'ally')).toBe(49)
})

test('First Impact: V-mon direct damage is 10% higher on a target at 70% of its HP or more', () => {
  // Basic: 55 × 0.5 × 1.1 (Free) = 30.25 → 30, and × 1.1 = 33.3 → 33. The target has 300 HP.
  const impact = withTrait(vmon, traits.vmon)
  expect(firstDamage(duel(fighter(impact), fighter(virusTarget, { hp: 210 })), 'ally')).toBe(33)
  expect(firstDamage(duel(fighter(impact), fighter(virusTarget, { hp: 209 })), 'ally')).toBe(30)

  // Veemon Headbutt lands at 2.7 s: 1.8 × 50 = 90 raw → 49.5, and × 1.1 = 54.5 → 54.
  const headbutt = simulateBattle({
    mode: 'boss',
    allies: [fighter(withTrait(quiet(vmon), traits.vmon))],
    enemies: [fighter(virusTarget)],
    startEnergy: 900,
  })
  expect(hits(headbutt, 'ally', 'skill')[0]).toMatchObject({ atMs: 2700, damage: 54 })

  // Damage over time keeps its 2% of 300 HP = 6 raw → 3.3 → 3.
  const poisoner: Sheet = {
    ...withTrait(quiet(vmon), traits.vmon),
    skill: {
      ...vmon.skill,
      effects: [
        {
          kind: 'dot',
          target: 'firstEnemy',
          fractionOfMaxHp: 0.02,
          tickMs: 1000,
          durationMs: { reference: 4000, k0: 50 },
        },
      ],
    },
  }
  const dot = simulateBattle({
    mode: 'boss',
    allies: [fighter(poisoner)],
    enemies: [fighter(virusTarget)],
    startEnergy: 900,
  })
  expect(firstDamage(dot, 'ally', 'dot')).toBe(3)
})

test('Piercing Instinct: one 40% draw per basic that hits, DEF −10% for 4 s on a survivor', () => {
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(withTrait(quiet(gabumon), traits.gabumon))],
    enemies: [fighter(virusTarget)],
    seed: 'pierce',
  })
  const random = createRandom('pierce')
  const expected = hits(log, 'ally')
    .filter(() => random.next() < 0.4)
    .map(({ atMs }) => ({
      kind: 'modifier',
      atMs,
      source: ally(1),
      target: enemy(1),
      property: 'def',
      direction: 'debuff',
      intensity: 0.1,
      untilMs: atMs + 4000,
    }))

  expect(expected.length).toBeGreaterThan(20)
  expect(log.events.filter((event) => event.kind === 'modifier')).toEqual(expected)
})

test('Piercing Instinct never changes the basic that set it off (PAS20)', () => {
  // 45 × 0.5 / 1.2 (Data on Virus) = 18.75 → 19; with DEF 45 the next one deals 19.6 → 20.
  const log = duel(fighter(withTrait(gabumon, traits.gabumon)))
  const debuff = log.events.find((event) => event.kind === 'modifier')
  if (!debuff) throw new Error('no debuff')
  const basics = hits(log, 'ally')
  const index = basics.findIndex(({ atMs }) => atMs === debuff.atMs)

  expect(basics[index]?.damage).toBe(19)
  expect(basics[index + 1]).toMatchObject({ atMs: debuff.atMs + 1500, damage: 20 })
})

test('Piercing Instinct shares DEF↓ with Blue Blaster: the weaker one never replaces it (PAS19)', () => {
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(withTrait(quiet(gabumon), traits.gabumon))],
    enemies: [fighter(virusTarget)],
    seed: 'blaster',
  })
  const blaster = log.events.find((event) => event.kind === 'modifier' && event.intensity > 0.1)
  if (blaster?.kind !== 'modifier') throw new Error('Blue Blaster never landed')
  const random = createRandom('blaster')
  const drawn = hits(log, 'ally').filter(() => random.next() < 0.4)
  const inside = ({ atMs }: { atMs: number }) => atMs > blaster.atMs && atMs < blaster.untilMs

  expect(drawn.filter(inside).length).toBeGreaterThan(0)
  expect(
    log.events.filter(
      (event) => event.kind === 'modifier' && event.intensity === 0.1 && inside(event),
    ),
  ).toEqual([])
})

test('Entangling Threads: while Wormmon lives, an attacker its side slowed deals 8% less with basics', () => {
  // Sticky Net lands at 2.2 s. Agumon on Wormmon: 65 × 0.58 (DEF 35) = 37.7 → 38, slowed
  // 38 × 0.92 = 34.7 → 35.
  const run = (sheet: Sheet) =>
    hits(
      simulateBattle({
        mode: 'boss',
        allies: [fighter(sheet)],
        enemies: [fighter(brute)],
        startEnergy: 900,
      }),
      'enemy',
    )
      .slice(0, 2)
      .map(({ damage }) => damage)

  expect(run(withTrait(quiet(wormmon), traits.wormmon))).toEqual([38, 35])
  expect(run(quiet(wormmon))).toEqual([38, 38])
})

test('Gentle Breeze: every third basic heals the ally with the lowest share of HP by 5% of its max', () => {
  // Basics at 1.2, 2.4 and 3.6 s: 5% of Agumon's 130 = 6.5 → 7, again at 7.2 s.
  const breeze = withTrait(quiet(terriermon), traits.terriermon)
  const run = (hp: number, tamer?: { kind: 'heal'; bonus: number }) =>
    heals(
      simulateBattle({
        mode: 'farm',
        allies: [fighter(breeze), fighter(quiet(agumon), { hp })],
        enemies: [fighter(virusTarget)],
        ...(tamer ? { tamer } : {}),
      }),
    ).filter(({ atMs }) => atMs < 8000)

  expect(run(60)).toEqual([
    { kind: 'heal', atMs: 3600, source: ally(1), target: ally(2), amount: 7, hp: 67 },
    { kind: 'heal', atMs: 7200, source: ally(1), target: ally(2), amount: 7, hp: 74 },
  ])
  // T.K. raises passive heals in combat too (TK1): 6.5 × 1.2 = 7.8 → 8.
  expect(run(60, { kind: 'heal', bonus: 0.2 }).map(({ amount }) => amount)).toEqual([8, 8])
  // Never past the missing HP; nothing to heal, nothing happens.
  expect(run(128)).toEqual([
    { kind: 'heal', atMs: 3600, source: ally(1), target: ally(2), amount: 2, hp: 130 },
  ])
})

test('Gentle Breeze is cut by an anticure (PAS16)', () => {
  // The anticure lands at 3 s: 6.5 × 0.5 = 3.25 → 3.
  const log = simulateBattle({
    mode: 'boss',
    allies: [
      fighter(withTrait(quiet(terriermon), traits.terriermon)),
      fighter(quiet(agumon), { hp: 60 }),
    ],
    enemies: [fighter(anticurer)],
  })

  expect(heals(log)[0]).toMatchObject({ atMs: 3600, target: ally(2), amount: 3, hp: 63 })
})

test('Call of Hope: Patamon basics give 19 energy while another living ally is at 50% or less', () => {
  const firstEnergy = (allies: [Combatant, Combatant]) =>
    simulateBattle({ mode: 'boss', allies, enemies: [fighter(virusTarget)] }).events.find(
      (event) => event.kind === 'energy' && event.side === 'ally',
    )
  const hope = withTrait(quiet(patamon), traits.patamon)

  // Agumon has 130 HP.
  expect(firstEnergy([fighter(hope), fighter(quiet(agumon), { hp: 65 })])).toMatchObject({
    atMs: 1400,
    energy: 190,
  })
  expect(firstEnergy([fighter(hope), fighter(quiet(agumon), { hp: 66 })])).toMatchObject({
    energy: 160,
  })
  // Patamon's own HP does not count.
  expect(firstEnergy([fighter(hope, { hp: 1 }), fighter(quiet(agumon))])).toMatchObject({
    energy: 160,
  })
})

test('Sacred Barrier: while Salamon lives, a shielded ally takes 10% less direct damage, before the shield', () => {
  // Sacred Protection lands at 2.5 s, 105% of SKI 50 = 53 until 7.5 s. Agumon on Salamon:
  // 65 × 0.524 (DEF 45) = 34.0 → 34; shielded, 34.0 × 0.9 = 30.6 → 31.
  const run = (sheet: Sheet) =>
    hits(
      simulateBattle({
        mode: 'boss',
        allies: [fighter(sheet)],
        enemies: [fighter(brute)],
        startEnergy: 900,
      }),
      'enemy',
    )
      .slice(0, 4)
      .map(({ atMs, damage, absorbed }) => [atMs, damage, absorbed ?? 0])

  expect(run(withTrait(quiet(salamon), traits.salamon))).toEqual([
    [2000, 34, 0],
    [4000, 31, 31],
    [6000, 31, 22],
    [8000, 34, 0],
  ])
  expect(run(quiet(salamon)).map(([, damage]) => damage)).toEqual([34, 34, 34, 34])
})

test('Unleashed Fury: Growlmon basics deal 30% of the missing HP share more, at 50% of its HP or less', () => {
  // 65 × 0.5 (DEF 50) × 1.2 (Vaccine on Virus) = 39 of HP 130: at 65 HP, × 1.15 = 44.85 → 45; at
  // 26 HP, × 1.24 = 48.36 → 48; above half, nothing.
  const fury = withTrait(agumon, traits.growlmon)
  expect(firstDamage(duel(fighter(fury, { hp: 65 })), 'ally')).toBe(45)
  expect(firstDamage(duel(fighter(fury, { hp: 26 })), 'ally')).toBe(48)
  expect(firstDamage(duel(fighter(fury, { hp: 66 })), 'ally')).toBe(39)
})

test('Stingmon guard: an attacker its side slowed or weakened deals 8% less with basics, once', () => {
  // Agumon on Wormmon's sheet: 65 × 0.58 (DEF 35) = 37.7 → 38, slowed 34.7 → 35. The skill at
  // 2.2 s halves its ATK: 18.85 → 19, and × 0.92 = 17.3 → 17, a single cut with Slow on too.
  const halveAtk = {
    kind: 'debuff',
    target: 'firstEnemy',
    property: 'atk',
    magnitude: {
      scales: 'linear',
      intensity: { base: 0.5, perSki: 0, cap: 0.5 },
      durationMs: 60_000,
    },
  } as const
  const weakening: Sheet = { ...quiet(wormmon), skill: { ...wormmon.skill, effects: [halveAtk] } }
  const both: Sheet = {
    ...quiet(wormmon),
    skill: { ...wormmon.skill, effects: [halveAtk, ...wormmon.skill.effects] },
  }
  const run = (sheet: Sheet) =>
    hits(
      simulateBattle({
        mode: 'boss',
        allies: [fighter(sheet)],
        enemies: [fighter(brute)],
        startEnergy: 900,
      }),
      'enemy',
    )
      .slice(0, 2)
      .map(({ damage }) => damage)

  expect(run(withTrait(weakening, traits.stingmon))).toEqual([38, 17])
  expect(run(withTrait(both, traits.stingmon))).toEqual([38, 17])
  expect(run(withTrait(quiet(wormmon), traits.stingmon))).toEqual([38, 35])
  // Wormmon's guard reads Slow only.
  expect(run(withTrait(weakening, traits.wormmon))).toEqual([38, 19])
})

test('PAS21: auras of one line never add up, the strongest eligible one counts', () => {
  // Sacred Protection shields Salamon at 2.5 s; Agumon then deals 34.0 on it. With Salamon and
  // Gatomon of one line, 12% alone: 34.0 × 0.88 = 29.9 → 30, not 31 (Salamon's 10%) nor 27.
  const run = (allies: [Combatant, Combatant]) =>
    hits(
      simulateBattle({ mode: 'boss', allies, enemies: [fighter(brute)], startEnergy: 900 }),
      'enemy',
    )
      .slice(0, 2)
      .map(({ damage }) => damage)
  const barrier = (trait: Trait, line: string) =>
    fighter(inLine(withTrait(quiet(salamon), trait), line))

  expect(run([barrier(traits.salamon, 'salamon'), barrier(traits.gatomon, 'salamon')])).toEqual([
    34, 30,
  ])
  // The weaker one counts while the stronger holder is down.
  expect(
    run([
      barrier(traits.salamon, 'salamon'),
      fighter(inLine(withTrait(quiet(salamon), traits.gatomon), 'salamon'), { hp: 0 }),
    ]),
  ).toEqual([34, 31])
  // Distinct lines both count, multiplied (provisional, DEV-48): 34.0 × 0.9 × 0.88 = 26.9 → 27.
  expect(run([barrier(traits.salamon, 'salamon'), barrier(traits.gatomon, 'other')])).toEqual([
    34, 27,
  ])
})

test('an enemy has the passive of its form too (PAS17)', () => {
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(virusTarget)],
    enemies: [fighter(withTrait(agumon, traits.agumon))],
  })

  expect(firstDamage(log, 'enemy')).toBe(43)
})
