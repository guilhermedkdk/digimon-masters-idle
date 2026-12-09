import { expect, test } from 'vitest'
import {
  type BattleEvent,
  type BattleLog,
  type Combatant,
  type Effect,
  type EnemyTarget,
  type Sheet,
  simulateBattle,
} from '../src'
import { agumon, fighter, quiet, virusTarget } from './fixtures'

// The combat rules of GDD 0.48 to 0.51 (H18 to H28) and the unique mechanics of D63 to D71.

// A quiet Agumon (SKI 35) whose first basic fills the bar, so its skill starts at 2 s, lands at
// 3 s and ends at 3.5 s; it casts again every 3.5 s.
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

test('every basic of the instant lands before a full bar starts the skills, and the excess goes (D13)', () => {
  // Both allies swing at 2 s; the caster's basic alone fills the bar, yet Agumon's lands too and
  // adds its energy before the sequence starts and empties the bar.
  const striker: Sheet = {
    ...quiet(agumon),
    basic: { intervalMs: 2000, energy: 100, coefficient: 1 },
  }
  const log = boss(
    [fighter(caster({ kind: 'damage', target: 'firstEnemy', coefficient: 1 })), fighter(striker)],
    [fighter(virusTarget)],
  )

  expect(
    log.events
      .filter(
        (event) =>
          event.atMs === 2000 &&
          (event.kind === 'skillStart' || (event.kind === 'energy' && event.side === 'ally')),
      )
      .map((event) => (event.kind === 'energy' ? `energy ${event.energy}` : event.kind)),
  ).toEqual(['energy 1000', 'energy 1100', 'energy 0', 'skillStart'])
  expect(hits(log, 'basic').filter((hit) => hit.atMs === 2000)).toHaveLength(2)
})

test('a heal of the same instant lands before the damage, whatever the side (C14)', () => {
  // Both skills land at 3 s: the enemy heals itself and the allied caster strikes it.
  const log = boss(
    [fighter(caster({ kind: 'damage', target: 'firstEnemy', coefficient: 3 }))],
    [fighter(caster({ kind: 'heal', target: 'self', coefficient: 1 }), { hp: 50 })],
  )

  expect(
    log.events
      .filter((event) => event.atMs === 3000 && (event.kind === 'heal' || event.kind === 'hit'))
      .map((event) => event.kind),
  ).toEqual(['heal', 'hit'])
})

test('a debuff applied at the instant of a hit leaves that hit alone and counts after (C14)', () => {
  // The skill cuts the enemy DEF by half and strikes at once: the strike meets full DEF, the basic
  // of 5.5 s the halved one.
  const halve = (property: 'def' | 'healReceived'): Effect => ({
    kind: 'debuff',
    target: 'firstEnemy',
    property,
    magnitude: { scales: 'intensity', intensity: { reference: 0.5, k0: 35 }, durationMs: 8000 },
  })
  const run = (property: 'def' | 'healReceived') => {
    const sheet: Sheet = {
      ...caster(halve(property), { kind: 'damage', target: 'firstEnemy', coefficient: 3 }),
      basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
    }
    const log = boss([fighter(sheet)], [fighter(virusTarget)])
    return {
      skill: hits(log, 'skill')[0]?.damage,
      basic: hits(log, 'basic').find((hit) => hit.atMs === 5500)?.damage,
    }
  }

  const cut = run('def')
  const plain = run('healReceived')
  expect(cut.skill).toBe(plain.skill)
  expect(cut.basic).toBeGreaterThan(plain.basic ?? 0)
})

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

// An enemy that heals itself at 3.5 s, after the caster's skill of 3 s.
const lateHealer = (coefficient: number): Sheet => ({
  ...caster({ kind: 'heal', target: 'self', coefficient }),
  basic: { intervalMs: 2500, energy: 1000, coefficient: 0 },
})

test('healing stops at the max HP Fragmentation left (H23)', () => {
  // 1.2 × 35 × 0.58 = 24.4 → 24 leaves 106 of 130; 10% off leaves a max of 117, so a heal of
  // 350 at 3.5 s restores only 11.
  const log = boss([fighter(fragmenting(1.2, 0.1))], [fighter(lateHealer(10))])

  expect(eventsOf(log, 'heal')[0]).toMatchObject({ atMs: 3500, amount: 11, hp: 117 })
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
  const log = boss([fighter(lillymon, { hp: 100 })], [fighter(lateHealer(4), { hp: 30 })])

  expect(
    eventsOf(log, 'heal')
      .filter((event) => event.atMs === 3500)
      .map(({ source, target, amount, hp }) => [source.side, target.side, amount, hp]),
  ).toEqual([
    ['enemy', 'enemy', 70, 100],
    ['ally', 'ally', 15, 115],
  ])
})

test('an appropriation with no room to heal emits nothing (D64)', () => {
  const lillymon = caster({
    kind: 'debuff',
    target: 'firstEnemy',
    property: 'healReceived',
    magnitude: { scales: 'duration', intensity: 0.5, durationMs: { reference: 5000, k0: 35 } },
    appropriation: 0.5,
  })
  const log = boss(
    [fighter(lillymon)],
    [fighter(caster({ kind: 'heal', target: 'self', coefficient: 4 }), { hp: 30 })],
  )

  expect(
    eventsOf(log, 'heal')
      .filter((event) => event.atMs === 3000)
      .map(({ target }) => target.side),
  ).toEqual(['enemy'])
})

// H29 to H36 and the unique mechanics of the Map 2 and 3 sheets (D85 to D93, GG1, IC1, GB-C1).

const weaken = (target: EnemyTarget): Effect => ({
  kind: 'debuff',
  target,
  property: 'atk',
  magnitude: { scales: 'duration', intensity: 0.3, durationMs: { reference: 5000, k0: 35 } },
})

test('a follow-up lands on the target of the damage, for every single-target selector (DEV-36)', () => {
  // The damage fells the last enemy: the debuff that follows lands on nobody, not on the new last.
  const strike = (coefficient: number) =>
    caster({ kind: 'damage', target: 'lastEnemy', coefficient }, weaken('lastEnemy'))
  const weakened = (coefficient: number) =>
    eventsOf(
      boss([fighter(strike(coefficient))], [fighter(virusTarget), fighter(virusTarget)]),
      'modifier',
    )
      .filter((event) => event.atMs === 3000)
      .map((event) => event.target.slot)

  expect(weakened(100)).toEqual([])
  expect(weakened(0.01)).toEqual([2])
})

// An enemy whose basics come every `intervalMs` and do nothing.
const ticking = (intervalMs: number): Sheet => ({
  ...virusTarget,
  basic: { ...virusTarget.basic, intervalMs },
})

test('a tie on the selector goes to the higher level, size and grade, then field order (H4)', () => {
  // A heal on the ally with the fewest HP points; slots 2 and 3 tie at 50.
  const healTo = (second: Partial<Combatant>, third: Partial<Combatant>) =>
    eventsOf(
      boss(
        [
          fighter(caster({ kind: 'heal', target: 'lowestAbsoluteHpAlly', coefficient: 1 }), {
            hp: 200,
          }),
          fighter(virusTarget, { hp: 50, ...second }),
          fighter(virusTarget, { hp: 50, ...third }),
        ],
        [fighter(virusTarget)],
      ),
      'heal',
    )[0]?.target.slot

  expect(healTo({}, {})).toBe(2)
  expect(healTo({ level: 1 }, { level: 2 })).toBe(3)
  expect(healTo({ size: 100 }, { size: 120 })).toBe(3)
  expect(healTo({ grade: 'B' }, { grade: 'A' })).toBe(3)
  // No grade on one side skips that step (DEV-42).
  expect(healTo({}, { grade: 'A' })).toBe(2)
})

test('the fastest enemy has the highest effective basic rate, ties to the lower slot (IC1)', () => {
  // Slots 2 and 3 tie at one basic a second; the Slow follows the damage onto slot 2.
  const icemon = caster(
    { kind: 'damage', target: 'fastestEnemy', coefficient: 0.01 },
    {
      kind: 'debuff',
      target: 'fastestEnemy',
      property: 'basicRate',
      magnitude: { scales: 'duration', intensity: 0.35, durationMs: { reference: 5000, k0: 35 } },
    },
  )
  const log = boss(
    [fighter(icemon)],
    [fighter(ticking(2000)), fighter(ticking(1000)), fighter(ticking(1000))],
  )

  expect(
    log.events
      .filter(
        (event) =>
          event.atMs === 3000 &&
          (event.kind === 'modifier' || (event.kind === 'hit' && event.cause === 'skill')),
      )
      .map((event) => (event.kind === 'hit' || event.kind === 'modifier' ? event.target.slot : 0)),
  ).toEqual([2, 2])
})

test('the fastest enemy ignores a stun (IC1)', () => {
  // Slot 1 is stunned from 3 s to 8 s; the strike at 4.5 s still picks it.
  const stunner = caster({
    kind: 'control',
    target: 'firstEnemy',
    durationMs: { reference: 5000, k0: 35 },
  })
  const striker = caster({ kind: 'damage', target: 'fastestEnemy', coefficient: 0.01 })
  const log = boss(
    [fighter(stunner), fighter(striker)],
    [fighter(ticking(1000)), fighter(ticking(2000))],
  )

  expect(hits(log, 'skill')[0]).toMatchObject({ atMs: 4500, target: { slot: 1 } })
})

test('the lowest absolute HP ally is the one with the fewest HP points, not the lowest share (D85)', () => {
  // Slot 2 holds 50 of 300 (17%), slot 3 45 of 130 (35%): the share would pick slot 2.
  const gabumonBlack = caster({
    kind: 'buff',
    target: 'lowestAbsoluteHpAlly',
    property: 'def',
    magnitude: { scales: 'duration', intensity: 0.3, durationMs: { reference: 5000, k0: 35 } },
  })
  const log = boss(
    [fighter(gabumonBlack), fighter(virusTarget, { hp: 50 }), fighter(quiet(agumon), { hp: 45 })],
    [fighter(virusTarget)],
  )

  expect(eventsOf(log, 'modifier')[0]).toMatchObject({
    atMs: 3000,
    target: { side: 'ally', slot: 3 },
  })
})

test('each repeated hit on the same enemy grows, counted per target and per execution (H30, D78)', () => {
  // 0.4 × 35 × 0.6 = 8.4 → 8, then × 1.1 → 9.2 → 9 and × 1.2 → 10.1 → 10; the next cast starts over.
  const log = boss(
    [
      fighter(
        caster({ kind: 'damage', target: 'firstEnemy', coefficient: 0.4, hits: 3, growth: 0.1 }),
      ),
    ],
    [fighter(virusTarget)],
  )
  const volley = (atMs: number) =>
    hits(log, 'skill')
      .filter((hit) => hit.atMs === atMs)
      .map((hit) => hit.damage)

  expect(volley(3000)).toEqual([8, 9, 10])
  expect(volley(6500)).toEqual([8, 9, 10])
})

test('a random multihit counts its growth per enemy (H30, D78)', () => {
  const enemies = [fighter(virusTarget), fighter(virusTarget), fighter(virusTarget)]
  const growing = caster({
    kind: 'damage',
    target: 'randomEnemy',
    coefficient: 0.4,
    hits: 6,
    growth: 0.1,
  })
  // 0.4 × 35 × (1 + 0.1(n − 1)) × 0.6 for the n-th hit on the same enemy.
  const nth = [8, 9, 10, 11, 12, 13]
  for (const seed of ['a', 'b', 'c', 'd']) {
    const volley = hits(boss([fighter(growing)], enemies, { seed }), 'skill').filter(
      (hit) => hit.atMs === 3000,
    )
    expect(volley).toHaveLength(6)
    for (const slot of [1, 2, 3]) {
      const onSlot = volley.filter((hit) => hit.target.slot === slot).map((hit) => hit.damage)
      expect(onSlot).toEqual(nth.slice(0, onSlot.length))
    }
  }
})

test('a barrage draws among every living fighter, executor included: damage on enemies, shield on allies (H29 to H31, D82)', () => {
  // Enemy: 0.55 × 35 × (1 + 0.1(n − 1)) × 0.6. Ally: 35 × (0.25 + 0.06(n − 1)), each larger than
  // what is left of the last, so each replaces it.
  const silphymon = caster({
    kind: 'barrage',
    hits: 6,
    damage: { coefficient: 0.55, growth: 0.1 },
    shield: { coefficient: 0.25, growth: 0.06, durationMs: 5000 },
  })
  const damages = [12, 13, 14, 15, 16, 17]
  const shields = [9, 11, 13, 15, 17, 19]
  const kinds = new Set<string>()
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const log = boss([fighter(silphymon), fighter(virusTarget)], [fighter(virusTarget)], { seed })
    // The ally in slot 2 runs its own skill after Silphymon's, so the next barrage lands at 8 s.
    for (const atMs of [3000, 8000]) {
      const volley = log.events.filter(
        (event) =>
          event.atMs === atMs &&
          (event.kind === 'shield' || (event.kind === 'hit' && event.cause === 'skill')),
      )
      expect(volley).toHaveLength(6)
      const onEnemy = volley.flatMap((event) => (event.kind === 'hit' ? [event.damage] : []))
      expect(onEnemy).toEqual(damages.slice(0, onEnemy.length))
      for (const slot of [1, 2]) {
        const onAlly = volley.flatMap((event) =>
          event.kind === 'shield' && event.target.slot === slot ? [event.amount] : [],
        )
        expect(onAlly).toEqual(shields.slice(0, onAlly.length))
        if (onAlly.length > 0) kinds.add(`ally${slot}`)
      }
      if (onEnemy.length > 0) kinds.add('enemy')
      for (const event of volley) {
        if (event.kind === 'shield') expect(event.untilMs).toBe(atMs + 5000)
      }
    }
  }
  expect(kinds).toEqual(new Set(['enemy', 'ally1', 'ally2']))
})

test('a barrage shield never replaces an equal or larger one (H31)', () => {
  // A standing shield of 35 outlasts every barrage shield, which tops out at 19.
  const silphymon = caster({
    kind: 'barrage',
    hits: 6,
    damage: { coefficient: 0.55, growth: 0.1 },
    shield: { coefficient: 0.25, growth: 0.06, durationMs: 5000 },
  })
  const guard = caster({ kind: 'shield', target: 'allAllies', coefficient: 1, durationMs: 60_000 })
  for (const seed of ['a', 'b', 'c']) {
    const log = boss([fighter(guard), fighter(silphymon)], [fighter(virusTarget)], { seed })
    expect(eventsOf(log, 'shield').filter((event) => event.atMs === 4500)).toEqual([])
  }
})

test('direct resistance cuts basics and skill damage before the shield, never DoT (H32)', () => {
  // Agumon's basic on Agumon: 65 × 0.58 = 37.7 → 38, and 37.7 × 0.6 = 22.6 → 23 under 40%
  // resistance, which lands at 3 s. The DoT tick, 10% of 130 × 0.58 = 7.5 → 8, stays whole.
  const gomamon = caster({
    kind: 'buff',
    target: 'self',
    property: 'directResistance',
    magnitude: { scales: 'duration', intensity: 0.4, durationMs: { reference: 5000, k0: 35 } },
  })
  const attacker: Sheet = {
    ...caster({
      kind: 'dot',
      target: 'firstEnemy',
      fractionOfMaxHp: 0.1,
      tickMs: 1000,
      durationMs: { reference: 4000, k0: 35 },
    }),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
  }
  const log = boss([fighter(gomamon)], [fighter(attacker)])

  expect(
    hits(log, 'basic', 'enemy')
      .slice(0, 2)
      .map(({ atMs, damage }) => [atMs, damage]),
  ).toEqual([
    [2000, 38],
    [5500, 23],
  ])
  expect(hits(log, 'dot', 'enemy')[0]).toMatchObject({ atMs: 4000, damage: 8 })
})

const bleeding = (durationMs: number, coefficient = 0.95) =>
  caster({ kind: 'bleed', target: 'firstEnemy', coefficient, durationMs })

// An enemy whose basics deal nothing and add a little energy, every 2 s.
const charger: Sheet = { ...virusTarget, basic: { ...virusTarget.basic, energy: 100 } }

test('a Bleed strikes after each basic its target completes, after that basic and its energy (H33)', () => {
  // 0.95 × 35 × 0.6 = 19.95 → 20 an activation. Applications add up: the one of 6.5 s doubles
  // the activations from 8 s on.
  const log = boss([fighter(bleeding(8000))], [fighter(charger)])

  expect(
    hits(log, 'bleed', 'ally')
      .slice(0, 4)
      .map(({ atMs, damage }) => [atMs, damage]),
  ).toEqual([
    [4000, 20],
    [6000, 20],
    [8000, 20],
    [8000, 20],
  ])
  expect(log.events.filter((event) => event.atMs === 4000).map((event) => event.kind)).toEqual([
    'hit',
    'energy',
    'hit',
  ])
  expect(eventsOf(log, 'bleed')[0]).toMatchObject({ atMs: 3000, untilMs: 11_000 })
})

test("each Bleed activation reads the applicator's SKI of that instant (H33)", () => {
  // The skill doubles its own SKI for 2 s right after the Bleed: 0.95 × 70 × 0.6 = 39.9 → 40 at
  // 4 s, back to 20 at 6 s.
  const log = boss(
    [
      fighter(
        caster(
          { kind: 'bleed', target: 'firstEnemy', coefficient: 0.95, durationMs: 8000 },
          {
            kind: 'buff',
            target: 'self',
            property: 'ski',
            magnitude: {
              scales: 'duration',
              intensity: 1,
              durationMs: { reference: 2000, k0: 35 },
            },
          },
        ),
      ),
    ],
    [fighter(charger)],
  )

  expect(
    hits(log, 'bleed', 'ally')
      .slice(0, 2)
      .map(({ atMs, damage }) => [atMs, damage]),
  ).toEqual([
    [4000, 40],
    [6000, 20],
  ])
})

test('a basic exactly at the Bleed expiry does not trigger it (provisional, DEV-35)', () => {
  // Bleeds of 3 s from 3 s and 6.5 s: basics at 4 s and 8 s trigger them, the one at 6 s does not.
  const log = boss([fighter(bleeding(3000))], [fighter(charger)])

  expect(
    hits(log, 'bleed', 'ally')
      .slice(0, 2)
      .map(({ atMs }) => atMs),
  ).toEqual([4000, 8000])
})

test("only a property debuff counts for Matt's bonus, not a Bleed, a Fragmentation or a taunt (T24)", () => {
  // Agumon's basic on the Virus target: 39, or 39 × 1.2 = 46.8 → 47 on a debuffed target. The
  // skill lands at 3 s, between the basics of 2 s and 5.5 s.
  const striking = (effect: Effect): Sheet => ({
    ...caster(effect),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
  })
  const basics = (effect: Effect) =>
    hits(
      boss([fighter(striking(effect))], [fighter(virusTarget)], {
        tamer: { kind: 'damageVsDebuffed', bonus: 0.2 },
      }),
      'basic',
    )
      .slice(0, 2)
      .map((hit) => hit.damage)

  // An anticure cuts a property that leaves the basic itself alone.
  expect(
    basics({
      kind: 'debuff',
      target: 'firstEnemy',
      property: 'healReceived',
      magnitude: { scales: 'intensity', intensity: { reference: 0.5, k0: 35 }, durationMs: 8000 },
    }),
  ).toEqual([39, 47])
  expect(
    basics({ kind: 'bleed', target: 'firstEnemy', coefficient: 0.01, durationMs: 8000 }),
  ).toEqual([39, 39])
  expect(
    basics({
      kind: 'damage',
      target: 'firstEnemy',
      coefficient: 0.01,
      fragmentation: { intensity: { reference: 0.1, k0: 35 } },
    }),
  ).toEqual([39, 39])
  expect(basics({ kind: 'taunt', target: 'allEnemies', durationMs: 3000 })).toEqual([39, 39])
})

const defDown = (intensity: number, target: EnemyTarget = 'allEnemies'): Effect => ({
  kind: 'debuff',
  target,
  property: 'def',
  magnitude: { scales: 'duration', intensity, durationMs: { reference: 20_000, k0: 35 } },
})

const defUp: Effect = {
  kind: 'buff',
  target: 'lowestAbsoluteHpAlly',
  property: 'def',
  magnitude: { scales: 'duration', intensity: 0.3, durationMs: { reference: 5000, k0: 35 } },
}

// A cleanser whose bar fills on its second basic, so its skill lands at 5 s, after the enemy's
// DEF debuffs of 3 s.
const cleanser = (count: number | 'all'): Sheet => ({
  ...caster({ kind: 'cleanse', property: 'def', count, otherwise: defUp }),
  basic: { intervalMs: 2000, energy: 500, coefficient: 0 },
})

test('a weaker debuff of the same property is dropped, not kept for later (H10)', () => {
  // The enemy's skill at 3 s cuts DEF by 30% for 2 s, then tries 20% for 20 s. Its basic on the
  // Virus target strikes at 2 s and 5.5 s, both at full DEF: 39.
  const fixed = (intensity: number, durationMs: number): Effect => ({
    kind: 'debuff',
    target: 'firstEnemy',
    property: 'def',
    magnitude: { scales: 'intensity', intensity: { reference: intensity, k0: 35 }, durationMs },
  })
  const striker: Sheet = {
    ...caster(fixed(0.3, 2000), fixed(0.2, 20_000)),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
  }
  const log = boss([fighter(virusTarget)], [fighter(striker)])

  expect(
    hits(log, 'basic', 'enemy')
      .slice(0, 2)
      .map((hit) => [hit.atMs, hit.damage]),
  ).toEqual([
    [2000, 39],
    [5500, 39],
  ])
  expect(eventsOf(log, 'modifier').filter((event) => event.atMs === 3000)).toHaveLength(1)
})

test('an equal debuff renews only when it would outlast the current one (H10)', () => {
  // 30% for 4 s at 3 s, then 30% for 2 s: the first keeps running to 7 s, so the basic at 5.5 s
  // meets it.
  const fixed = (durationMs: number): Effect => ({
    kind: 'debuff',
    target: 'firstEnemy',
    property: 'def',
    magnitude: { scales: 'intensity', intensity: { reference: 0.3, k0: 35 }, durationMs },
  })
  const striker: Sheet = {
    ...caster(fixed(4000), fixed(2000)),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
  }
  const log = boss([fighter(virusTarget)], [fighter(striker)])

  expect(eventsOf(log, 'modifier').filter((event) => event.atMs === 3000)).toEqual([
    expect.objectContaining({ untilMs: 7000 }),
  ])
})

test('a cleanse lifts every DEF debuff from the affected allies with the fewest HP points (H34)', () => {
  // HP: slot 1 200, slot 2 130 (the cleanser), slot 3 100.
  const cleansed = (count: number | 'all') => {
    const log = boss(
      [
        fighter(virusTarget, { hp: 200 }),
        fighter(cleanser(count)),
        fighter(virusTarget, { hp: 100 }),
      ],
      [fighter(caster(defDown(0.3), defDown(0.2)))],
      { skillOrder: [2, 1, 3] },
    )
    expect(eventsOf(log, 'modifier').filter((event) => event.atMs === 5000)).toEqual([])
    return eventsOf(log, 'cleanse')
      .filter((event) => event.atMs === 5000)
      .map((event) => event.target.slot)
  }

  expect(cleansed(1)).toEqual([3])
  expect(cleansed(2)).toEqual([3, 2])
  expect(cleansed('all')).toEqual([3, 2, 1])
})

test('a cleansed ally loses its DEF debuff (H34)', () => {
  // The enemy's basic on the Virus target: 39 at full DEF, 45 under −30%. It strikes at 2 s, then
  // at 5.5 s, after the cleanse of 5 s and before the next debuffs of 6.5 s.
  const striker: Sheet = {
    ...caster(defDown(0.3, 'firstEnemy'), defDown(0.2, 'firstEnemy')),
    basic: { intervalMs: 2000, energy: 1000, coefficient: 1 },
  }
  const basics = (cleansing: boolean) =>
    hits(
      boss(
        [fighter(virusTarget), fighter(cleansing ? cleanser(1) : quiet(agumon))],
        [fighter(striker)],
        { skillOrder: [2, 1] },
      ),
      'basic',
      'enemy',
    )
      .slice(0, 2)
      .map((hit) => [hit.atMs, hit.damage])

  expect(basics(false)).toEqual([
    [2000, 39],
    [5500, 45],
  ])
  expect(basics(true)).toEqual([
    [2000, 39],
    [5500, 39],
  ])
})

test('with no DEF debuff to lift, a cleanse does what its sheet says instead (D85)', () => {
  const log = boss(
    [fighter(virusTarget, { hp: 200 }), fighter(cleanser(1)), fighter(virusTarget, { hp: 100 })],
    [fighter(virusTarget)],
    { skillOrder: [2, 1, 3] },
  )

  expect(eventsOf(log, 'cleanse')).toEqual([])
  expect(eventsOf(log, 'modifier')[0]).toMatchObject({
    atMs: 5000,
    target: { side: 'ally', slot: 3 },
    property: 'def',
    direction: 'buff',
  })
})

test('an immunity blocks new debuffs of its property only, and none already there (H36)', () => {
  // The immunity lands at 3 s, before the enemy's debuffs of the same instant.
  const weregarurumonBlack = caster({
    kind: 'immunity',
    target: 'allAllies',
    property: 'def',
    durationMs: { reference: 5000, k0: 35 },
  })
  const log = boss(
    [fighter(weregarurumonBlack), fighter(virusTarget)],
    [fighter(caster(defDown(0.3), weaken('allEnemies')))],
  )

  expect(eventsOf(log, 'immunity').filter((event) => event.atMs === 3000)).toHaveLength(2)
  expect(
    eventsOf(log, 'modifier')
      .filter((event) => event.atMs === 3000)
      .map((event) => [event.target.slot, event.property]),
  ).toEqual([
    [1, 'atk'],
    [2, 'atk'],
  ])
})

test('retaliation stores half of the direct damage lost and adds it to the next skill (H35)', () => {
  // Agumon on Agumon keeps 0.58 of the raw damage: 56 raw → 32.5 → 32 with nothing stored. The
  // enemy's basic takes 38 HP at 2 s: 19 stored, 75 raw → 43.5 → 44 at 3 s. Then 38 at 4 s and
  // 6 s: 38 stored, 94 raw → 54.5 → 55 at 6.5 s.
  const zudomon = (share: number, cap: number) =>
    caster({ kind: 'damage', target: 'firstEnemy', coefficient: 1.6, retaliation: { share, cap } })
  const skills = (share: number, cap: number) =>
    hits(boss([fighter(zudomon(share, cap))], [fighter(agumon)]), 'skill')
      .slice(0, 2)
      .map((hit) => hit.damage)

  expect(skills(0, 1.5)).toEqual([32, 32])
  expect(skills(0.5, 1.5)).toEqual([44, 55])
  // A cap of 50% SKI holds the store at 17.5: 73.5 raw → 42.6 → 43.
  expect(skills(1, 0.5)).toEqual([43, 43])
})

test("Meteormon's own acceleration sets the energy of its basics while it lasts (D93.1)", () => {
  // The bar starts at 90; the basic of 3 s fills it and the buff lands at 4 s until 12 s. From
  // 4.5 s basics come every second and add 6, until the expiry; the next one adds 18 again.
  const meteormon: Sheet = {
    ...caster({
      kind: 'buff',
      target: 'self',
      property: 'basicRate',
      magnitude: { scales: 'duration', intensity: 2, durationMs: { reference: 8000, k0: 35 } },
      energyPerBasic: 60,
    }),
    basic: { intervalMs: 3000, energy: 180, coefficient: 0 },
  }
  const log = boss([fighter(meteormon)], [fighter(virusTarget)], { startEnergy: 900 })

  expect(
    eventsOf(log, 'energy')
      .filter((event) => event.side === 'ally' && event.atMs > 4000)
      .slice(0, 8)
      .map(({ atMs, energy }) => [atMs, energy]),
  ).toEqual([
    [5500, 60],
    [6500, 120],
    [7500, 180],
    [8500, 240],
    [9500, 300],
    [10_500, 360],
    [11_500, 420],
    [13_500, 600],
  ])
})

test('a Bleed after damage lands only on the enemy the damage chose, if it survived (D91, GG1)', () => {
  const machgaogamon = (coefficient: number) =>
    caster(
      { kind: 'damage', target: 'fastestEnemy', coefficient },
      { kind: 'bleed', target: 'fastestEnemy', coefficient: 1, durationMs: 8000 },
    )
  const bled = (coefficient: number) =>
    eventsOf(
      boss([fighter(machgaogamon(coefficient))], [fighter(ticking(2000)), fighter(ticking(1000))]),
      'bleed',
    )
      .filter((event) => event.atMs === 3000)
      .map((event) => event.target.slot)

  expect(bled(0.01)).toEqual([2])
  expect(bled(100)).toEqual([])
})
