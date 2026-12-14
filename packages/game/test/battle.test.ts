import { expect, test } from 'vitest'
import { type Sheet, simulateBattle } from '../src'
import { agumon, fighter, gabumon, quiet, terriermon, virusTarget } from './fixtures'

test('a farm duel trades basic attacks until one side falls', () => {
  // By hand, level 1 and size 100:
  // Agumon hits Gabumon: 65 ATK × (1 − 0.9·30/70) × 1/1.2 (Vaccine on Data) = 33.27 → 33.
  // Gabumon hits Agumon: 45 ATK × (1 − 0.9·35/75) × 1.2 (Data on Vaccine) = 31.32 → 31.
  // Gabumon swings every 1.5 s, Agumon every 2 s, both after a full interval. Both enter at half
  // of their max HP, twice the VIT (VIT1), so the duel stays short.
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon, { hp: 65 })],
    enemies: [fighter(gabumon, { hp: 60 })],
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
  expect(log.start).toEqual({ allies: [{ maxHp: 130, hp: 65 }], enemies: [{ maxHp: 120, hp: 60 }] })
  expect(log.end).toEqual({ allies: [3], enemies: [0] })
})

test('enemies hit slot 1 first, then the next living slot; on a tie both basics land', () => {
  // Gabumon on Gabumon: 45 × (1 − 0.9·30/70) = 27.64 → 28. Agumon enters with 1 HP.
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon, { hp: 1 }), fighter(gabumon, { hp: 60 })],
    enemies: [fighter(gabumon, { hp: 60 })],
  })

  const front = { side: 'ally', slot: 1 } as const
  const back = { side: 'ally', slot: 2 } as const
  const enemy = { side: 'enemy', slot: 1 } as const
  expect(log.start.allies).toEqual([
    { maxHp: 130, hp: 1 },
    { maxHp: 120, hp: 60 },
  ])
  expect(log.events).toEqual([
    { kind: 'hit', atMs: 1500, source: back, target: enemy, cause: 'basic', damage: 28, hp: 32 },
    { kind: 'hit', atMs: 1500, source: enemy, target: front, cause: 'basic', damage: 31, hp: 0 },
    { kind: 'defeat', atMs: 1500, fighter: front },
    { kind: 'hit', atMs: 3000, source: back, target: enemy, cause: 'basic', damage: 28, hp: 4 },
    { kind: 'hit', atMs: 3000, source: enemy, target: back, cause: 'basic', damage: 28, hp: 32 },
    { kind: 'hit', atMs: 4500, source: back, target: enemy, cause: 'basic', damage: 28, hp: 0 },
    { kind: 'defeat', atMs: 4500, fighter: enemy },
    // C14: the enemy's basic was ready at the same instant, so it lands although it fell.
    { kind: 'hit', atMs: 4500, source: enemy, target: back, cause: 'basic', damage: 28, hp: 4 },
  ])
  expect(log.outcome).toBe('victory')
  expect(log.end).toEqual({ allies: [0, 4], enemies: [0] })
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

// The Adventure pair with no basic damage, so only energy and skills move the battle.
const quietGabumon = quiet(gabumon)
const quietAgumon = quiet(agumon)

test('a full bar fires the skills in slot order, pausing allied basics until the end', () => {
  // GDD 12.23: the bar of 100 fills at 7.5 s (3 basics of Agumon, 5 of Gabumon), Gabumon's
  // skill lands at 8.3 s, Agumon's at 9.7 s and the sequence ends at 10.2 s. Basics resume the
  // progress they had at 7.5 s (C13): Agumon's 1.5 s of 2 s, so it swings at 10.7 s; Gabumon
  // had just swung, so it waits its full 1.5 s.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quietGabumon), fighter(quietAgumon)],
    enemies: [fighter(virusTarget)],
  })
  expect(
    log.events.flatMap((event) =>
      event.kind === 'energy' && event.side === 'ally' && event.atMs <= 7500
        ? [[event.atMs, event.energy]]
        : [],
    ),
  ).toEqual([
    [1500, 150],
    [2000, 250],
    [3000, 400],
    [4000, 500],
    [4500, 650],
    [6000, 800],
    [6000, 900],
    [7500, 1050],
    [7500, 0],
  ])
  const alliedSkillStarts = log.events.filter(
    (event) => event.kind === 'skillStart' && event.fighter.side === 'ally',
  )
  expect(alliedSkillStarts.slice(0, 2)).toEqual([
    { kind: 'skillStart', atMs: 7500, fighter: { side: 'ally', slot: 1 }, endsAtMs: 8700 },
    { kind: 'skillStart', atMs: 8700, fighter: { side: 'ally', slot: 2 }, endsAtMs: 10_200 },
  ])

  // Blue Blaster cuts DEF 50 by 22.48% for 4.5 s at SKI 65 (GC01), so mitigation drops to 44.3%
  // and Pepper Breath deals 2.5 × 35 × 0.557 × 1.2 (Vaccine on Virus) = 58.5 → 58.
  const skillEffects = log.events.filter(
    (event) => (event.kind === 'hit' && event.cause === 'skill') || event.kind === 'modifier',
  )
  expect(skillEffects.slice(0, 2)).toEqual([
    {
      kind: 'modifier',
      atMs: 8300,
      source: { side: 'ally', slot: 1 },
      target: { side: 'enemy', slot: 1 },
      property: 'def',
      direction: 'debuff',
      intensity: expect.closeTo(0.2248282, 9),
      untilMs: 12_800,
    },
    {
      kind: 'hit',
      atMs: 9700,
      source: { side: 'ally', slot: 2 },
      target: { side: 'enemy', slot: 1 },
      cause: 'skill',
      damage: 58,
      hp: 300 - 58,
    },
  ])

  const basicTimes = log.events.flatMap((event) =>
    event.kind === 'hit' && event.cause === 'basic' && event.source.side === 'ally'
      ? [event.atMs]
      : [],
  )
  expect(basicTimes.filter((atMs) => atMs > 7500 && atMs < 10_200)).toEqual([])
  expect(basicTimes.filter((atMs) => atMs >= 10_200).slice(0, 2)).toEqual([10_700, 11_700])
})

test('level stretches a fixed-intensity debuff by at most 10% through the ELN', () => {
  // The inherited Blue Blaster (D42), as the forms not migrated to the ALN keep it (DEV-44): at
  // level 100 SKI grew with G(100) = 2.98^1.5 = 5.1443, so r = 1 + 0.1 × (1 − 1/5.1443) and it
  // lasts 4000 × 1.08056 = 4322.2 → 4322 ms.
  const inherited: Sheet = {
    ...quietGabumon,
    skill: {
      ...quietGabumon.skill,
      effects: [
        {
          kind: 'debuff',
          target: 'firstEnemy',
          property: 'def',
          magnitude: {
            scales: 'duration',
            intensity: 0.3,
            durationMs: { reference: 4000, k0: 65 },
          },
        },
      ],
    },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(inherited, { level: 100 }), fighter(quietAgumon)],
    enemies: [fighter(virusTarget)],
  })

  const debuff = log.events.find((event) => event.kind === 'modifier')
  expect(debuff).toMatchObject({ atMs: 8300, intensity: 0.3, untilMs: 8300 + 4322 })
})

test('an executor that falls mid-skill loses its effect, and its window stays reserved', () => {
  // Enemies keep attacking during the allied sequence: the slow enemy's first basic, at 8 s,
  // fells Gabumon (1 HP) between its start at 7.5 s and its application at 8.3 s.
  const slowEnemy = {
    ...virusTarget,
    distribution: { vit: 0.75, atk: 0.05, ski: 0, def: 0.2 },
    basic: { ...virusTarget.basic, intervalMs: 8000 },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quietGabumon, { hp: 1 }), fighter(quietAgumon)],
    enemies: [fighter(slowEnemy)],
  })

  const duringSequence = log.events.filter(
    (event) =>
      event.atMs >= 7500 &&
      event.atMs < 9500 &&
      event.kind !== 'energy' &&
      !(event.kind === 'hit' && event.atMs === 7500),
  )
  expect(duringSequence).toEqual([
    { kind: 'skillStart', atMs: 7500, fighter: { side: 'ally', slot: 1 }, endsAtMs: 8700 },
    expect.objectContaining({
      kind: 'hit',
      atMs: 8000,
      source: { side: 'enemy', slot: 1 },
      target: { side: 'ally', slot: 1 },
      hp: 0,
    }),
    { kind: 'defeat', atMs: 8000, fighter: { side: 'ally', slot: 1 } },
    // Provisional (DEV-06): a fall reserves the window like an interruption (C15), so the next
    // skill starts at 8.7 s, when Gabumon's 1.2 s execution would have ended.
    { kind: 'skillStart', atMs: 8700, fighter: { side: 'ally', slot: 2 }, endsAtMs: 10_200 },
  ])
  expect(log.events).toContainEqual(expect.objectContaining({ atMs: 9700, cause: 'skill' }))
})

test('a stun on the executor cancels its pending effect and keeps its window reserved', () => {
  // C15: the enemy fills its own bar with one basic at 7.4 s and its stun lands at 7.9 s on
  // Gabumon, which started its skill at 7.5 s and would apply it at 8.3 s.
  const stunner = {
    ...terriermon,
    affinity: 'virus' as const,
    distribution: { vit: 0.6, atk: 0, ski: 0.2, def: 0.2 },
    basic: { intervalMs: 7400, energy: 1000, coefficient: 1 },
    skill: { ...terriermon.skill, executionMs: 1000, applicationMs: 500 },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quietGabumon), fighter(quietAgumon)],
    enemies: [fighter(stunner)],
  })

  const front = { side: 'ally', slot: 1 } as const
  expect(log.events).toContainEqual({ kind: 'interrupt', atMs: 7900, fighter: front })
  expect(log.events.some((event) => event.kind === 'modifier' && event.atMs < 8700)).toBe(false)
  expect(log.events).toContainEqual({
    kind: 'skillStart',
    atMs: 8700,
    fighter: { side: 'ally', slot: 2 },
    endsAtMs: 10_200,
  })
})

test('a Digimon stunned when its slot starts loses its skill, and its whole window elapses (C15)', () => {
  // The enemy stuns the last ally at 7.9 s for about 3 s; Agumon's slot comes at 8.7 s, after
  // Gabumon's, so its 1.5 s window runs to 10.2 s with no effect.
  const stunner: Sheet = {
    ...terriermon,
    affinity: 'virus',
    distribution: { vit: 0.6, atk: 0, ski: 0.2, def: 0.2 },
    basic: { intervalMs: 7400, energy: 1000, coefficient: 1 },
    skill: {
      executionMs: 1000,
      applicationMs: 500,
      effects: [{ kind: 'control', target: 'lastEnemy', durationMs: { reference: 3000, k0: 35 } }],
    },
  }
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quietGabumon), fighter(quietAgumon)],
    enemies: [fighter(stunner)],
  })

  const back = { side: 'ally', slot: 2 } as const
  expect(log.events).toContainEqual({
    kind: 'skillStart',
    atMs: 8700,
    fighter: back,
    endsAtMs: 10_200,
  })
  expect(log.events).toContainEqual({ kind: 'interrupt', atMs: 8700, fighter: back })
  expect(
    log.events.some(
      (event) =>
        event.kind === 'hit' &&
        event.cause === 'skill' &&
        event.source.slot === 2 &&
        event.atMs <= 10_200,
    ),
  ).toBe(false)
})

test('basics ready at the same instant on both sides all land, and a mutual fall is a defeat', () => {
  // C14: Agumon and a Gabumon that also swings every 2 s, both on 1 HP, fell each other at 2 s.
  const slowGabumon = { ...gabumon, basic: { ...gabumon.basic, intervalMs: 2000 } }
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon, { hp: 1 })],
    enemies: [fighter(slowGabumon, { hp: 1 })],
  })

  const ally = { side: 'ally', slot: 1 } as const
  const enemy = { side: 'enemy', slot: 1 } as const
  expect(log.events).toEqual([
    { kind: 'hit', atMs: 2000, source: ally, target: enemy, cause: 'basic', damage: 33, hp: 0 },
    { kind: 'defeat', atMs: 2000, fighter: enemy },
    { kind: 'hit', atMs: 2000, source: enemy, target: ally, cause: 'basic', damage: 31, hp: 0 },
    { kind: 'defeat', atMs: 2000, fighter: ally },
  ])
  expect(log.outcome).toBe('defeat')
})

test('simultaneous allied basics go fastest first and move on once their target falls', () => {
  // C14 candidate order: higher effective frequency, then lower slot. The 1 s Agumon hits the
  // first Gabumon at 1 s (60 → 27) and fells it at 2 s, so the 2 s Agumon hits the second one.
  const quickAgumon = { ...agumon, basic: { ...agumon.basic, intervalMs: 1000 } }
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(agumon), fighter(quickAgumon)],
    enemies: [fighter(gabumon, { hp: 60 }), fighter(gabumon, { hp: 60 })],
  })

  const alliedHitsAt2s = log.events.flatMap((event) =>
    event.kind === 'hit' && event.atMs === 2000 && event.source.side === 'ally'
      ? [[event.source.slot, event.target.slot]]
      : [],
  )
  expect(alliedHitsAt2s).toEqual([
    [2, 1],
    [1, 2],
  ])
})

test('the skill order is its own permutation, apart from the field formation', () => {
  // C16: Gabumon holds the front line but Agumon casts first. Pepper Breath runs 7.5 → 9 s and
  // lands at 8.5 s, before any debuff; Blue Blaster runs 9 → 10.2 s.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quietGabumon), fighter(quietAgumon)],
    enemies: [fighter(virusTarget)],
    skillOrder: [2, 1],
  })

  expect(
    log.events.flatMap((event) =>
      event.kind === 'skillStart' && event.fighter.side === 'ally'
        ? [[event.atMs, event.fighter.slot]]
        : [],
    ),
  ).toEqual(
    expect.arrayContaining([
      [7500, 2],
      [9000, 1],
    ]),
  )
  expect(log.events.find((event) => event.kind === 'hit' && event.cause === 'skill')).toMatchObject(
    { atMs: 8500, source: { side: 'ally', slot: 2 }, damage: 53 },
  )
})

test('a skill order that is not a permutation of the team is refused', () => {
  expect(() =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(quietGabumon), fighter(quietAgumon)],
      enemies: [fighter(virusTarget)],
      skillOrder: [1, 1],
    }),
  ).toThrow()
})

test('farm battles have no energy and no skills', () => {
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(quietGabumon), fighter(quietAgumon)],
    enemies: [fighter(virusTarget)],
  })

  expect(log.events.some((event) => event.kind === 'energy' || event.kind === 'skillStart')).toBe(
    false,
  )
})

test('a battle with no winner after 120 s ends in an impasse, never a defeat', () => {
  // A sheet with no ATK deals no damage, so two of them never finish each other.
  const punchingBag = {
    ...agumon,
    distribution: { vit: 0.5, atk: 0, ski: 0, def: 0.5 },
  }
  const log = simulateBattle({
    mode: 'farm',
    allies: [fighter(punchingBag)],
    enemies: [fighter(punchingBag)],
  })

  // B3: no automatic defeat by time; the 120 s cap is provisional (DEV-05).
  expect(log.outcome).toBe('impasse')
  expect(log.endMs).toBe(120_000)
  expect(log.end).toEqual({ allies: [200], enemies: [200] })
})

test('a stun landing at the instant of a due basic holds that basic until the stun ends', () => {
  // Terrier Tornado lands at 11.5 s for 1.2 s, the very instant the enemy's first basic is due.
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter(quiet(terriermon))],
    enemies: [fighter({ ...virusTarget, basic: { ...virusTarget.basic, intervalMs: 11_500 } })],
  })

  const enemyBasic = log.events.find(
    (event) => event.kind === 'hit' && event.cause === 'basic' && event.source.side === 'enemy',
  )
  expect(enemyBasic?.atMs).toBe(12_700)
})
