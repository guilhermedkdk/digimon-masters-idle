import { world } from '@dmi/content'
import { type BattleLog, type Combatant, simulateBattle } from '@dmi/game'
import { expect, test } from 'vitest'
import {
  castOrder,
  DEFEAT_MS,
  deletingAt,
  energyAt,
  energySparks,
  FALL_MS,
  frameAt,
  markedIn,
  orderAt,
  type StagedFighter,
  sequenceAt,
} from './staging'

function fighter(species: string, hp?: number): Combatant {
  const sheet = world.species[species]
  if (!sheet) throw new Error(`unknown species ${species}`)
  return { species, sheet, level: 1, size: 100, ...(hp === undefined ? {} : { hp }) }
}

// The farm duel of the game tests, at half HP (VIT1 doubled it): Gabumon hits Agumon for 31 at
// 1.5 s and 3 s; Agumon hits back for 33 at 2 s and 4 s, felling Gabumon at 4 s.
const duel = simulateBattle({
  mode: 'farm',
  allies: [fighter('agumon', 65)],
  enemies: [fighter('gabumon', 60)],
})
const ally = { side: 'ally', slot: 1 } as const
const enemy = { side: 'enemy', slot: 1 } as const
const kindsOf = (fighter: Pick<StagedFighter, 'marks'>) => fighter.marks.map(({ kind }) => kind)

test('before anything happens every fighter idles at full HP', () => {
  const frame = frameAt({ log: duel, atMs: 500 })

  expect(frame.fighters).toEqual([
    {
      ref: ally,
      hp: 65,
      maxHp: 130,
      pose: 'idle',
      poseStartedAt: 0,
      poseEndsAt: null,
      marks: [],
      shield: 0,
      trailHp: 65,
      hurtAge: null,
    },
    {
      ref: enemy,
      hp: 60,
      maxHp: 120,
      pose: 'idle',
      poseStartedAt: 0,
      poseEndsAt: null,
      marks: [],
      shield: 0,
      trailHp: 60,
      hurtAge: null,
    },
  ])
  expect(frame.energy).toEqual({ ally: 0, enemy: 0 })
  expect(frame.floats).toEqual([])
  expect(frame.strikes).toEqual([])
  expect(frame.over).toBe(false)
})

test('an attacker winds up before its hit lands, and the damage floats for a moment', () => {
  const winding = frameAt({ log: duel, atMs: 1400 })
  expect(winding.fighters[1]).toMatchObject({
    pose: 'hit',
    poseStartedAt: 1120,
    poseEndsAt: 2020,
    hp: 60,
  })
  expect(winding.fighters[0]).toMatchObject({ hp: 65 })

  const landed = frameAt({ log: duel, atMs: 1600 })
  expect(landed.fighters[0]).toMatchObject({ hp: 34, pose: 'idle' })
  expect(landed.floats).toEqual([
    {
      target: ally,
      amount: 31,
      kind: 'damage',
      age: 100,
      hit: { source: enemy, cause: 'basic' },
    },
  ])

  expect(frameAt({ log: duel, atMs: 2600 }).floats).toEqual([
    {
      target: enemy,
      amount: 33,
      kind: 'damage',
      age: 600,
      hit: { source: ally, cause: 'basic' },
    },
  ])
})

test('a basic holds its pose for the whole window, then idles from the start of the loop', () => {
  // Gabumon's hit at 1.5 s: its window runs from 1120 to 2020.
  expect(frameAt({ log: duel, atMs: 2000 }).fighters[1]).toMatchObject({ pose: 'hit' })
  expect(frameAt({ log: duel, atMs: 2100 }).fighters[1]).toMatchObject({
    pose: 'idle',
    poseStartedAt: 2020,
  })
})

test('a hit shows a moment before it lands, flinches its target and leaves a draining trail', () => {
  expect(frameAt({ log: duel, atMs: 1200 }).strikes).toEqual([
    { source: enemy, target: ally, cause: 'basic', age: -300 },
  ])

  const landed = frameAt({ log: duel, atMs: 1600 })
  expect(landed.fighters[0]).toMatchObject({ hp: 34, trailHp: 65, hurtAge: 100 })

  const later = frameAt({ log: duel, atMs: 2200 })
  expect(later.fighters[0]).toMatchObject({ hp: 34, trailHp: 34, hurtAge: null })
})

test('a fallen fighter plays its fall from the moment of defeat, and the battle is over', () => {
  const frame = frameAt({ log: duel, atMs: 4300 })

  expect(frame.fighters[1]).toMatchObject({ hp: 0, pose: 'fall', poseStartedAt: 4000 })
  expect(frame.over).toBe(true)
})

test('every fall takes the same time, and the deletion after it too, whatever the species', () => {
  const frame = frameAt({ log: duel, atMs: 4300 })
  expect(frame.fighters[1]).toMatchObject({ poseEndsAt: 4000 + FALL_MS })

  expect(deletingAt({ log: duel, atMs: 3999 })).toEqual([])
  expect(deletingAt({ log: duel, atMs: 4000 })).toEqual([enemy])
  expect(deletingAt({ log: duel, atMs: 4000 + DEFEAT_MS - 1 })).toEqual([enemy])
  expect(deletingAt({ log: duel, atMs: 4000 + DEFEAT_MS })).toEqual([])
})

// Basics with no damage keep everyone standing, so the bar always fills.
function quiet(species: string): Combatant {
  const base = fighter(species)
  return { ...base, sheet: { ...base.sheet, basic: { ...base.sheet.basic, coefficient: 0 } } }
}

test('in a boss battle the bar fills and a skill holds its pose for its execution', () => {
  const boss = simulateBattle({
    mode: 'boss',
    allies: [quiet('gabumon'), quiet('agumon')],
    enemies: [quiet('greymon')],
  })
  const skillStart = boss.events.find((event) => event.kind === 'skillStart')
  const lastEnergy = boss.events.findLast(
    (event) =>
      event.kind === 'energy' &&
      skillStart?.kind === 'skillStart' &&
      event.side === skillStart.fighter.side &&
      event.atMs < skillStart.atMs,
  )
  if (skillStart?.kind !== 'skillStart' || lastEnergy?.kind !== 'energy')
    throw new Error('no skill')
  const { side, slot } = skillStart.fighter
  const index = side === 'ally' ? slot - 1 : boss.start.allies.length + slot - 1
  const before = frameAt({ log: boss, atMs: skillStart.atMs - 1 })
  expect(before.energy[side]).toBe(lastEnergy.energy)
  const during = frameAt({ log: boss, atMs: skillStart.atMs + 1000 })
  expect(during.fighters[index]).toMatchObject({ pose: 'skill', poseStartedAt: skillStart.atMs })
  expect(during.energy[side]).toBe(0)
})

// A hand-written log, to place each effect exactly.
function logOf(events: BattleLog['events']): BattleLog {
  return {
    outcome: 'victory',
    endMs: 6000,
    start: { allies: [{ maxHp: 100, hp: 100 }], enemies: [{ maxHp: 100, hp: 100 }] },
    events,
    end: { allies: [100], enemies: [0] },
  }
}

test('an interrupted skill drops its pose at the interruption', () => {
  const log = logOf([
    { kind: 'skillStart', atMs: 1000, fighter: ally, endsAtMs: 2500 },
    { kind: 'interrupt', atMs: 1300, fighter: ally },
  ])
  const at = (atMs: number) => frameAt({ log, atMs }).fighters[0]?.pose

  expect(at(1200)).toBe('skill')
  expect(at(1400)).toBe('idle')
})

test('each effect marks its fighter while it lasts, and a shield until it is spent', () => {
  const log = logOf([
    {
      kind: 'modifier',
      atMs: 500,
      source: ally,
      target: ally,
      property: 'atk',
      direction: 'buff',
      intensity: 0.2,
      untilMs: 3000,
    },
    { kind: 'hot', atMs: 500, source: ally, target: ally, untilMs: 4000 },
    {
      kind: 'modifier',
      atMs: 500,
      source: ally,
      target: enemy,
      property: 'def',
      direction: 'debuff',
      intensity: 0.3,
      untilMs: 2000,
    },
    { kind: 'dot', atMs: 500, source: ally, target: enemy, untilMs: 1500 },
    { kind: 'control', atMs: 600, source: ally, target: enemy, untilMs: 900 },
    { kind: 'shield', atMs: 700, source: ally, target: ally, amount: 20, untilMs: 5000 },
    {
      kind: 'hit',
      atMs: 1000,
      source: enemy,
      target: ally,
      cause: 'basic',
      damage: 25,
      absorbed: 20,
      hp: 95,
    },
  ])
  const marks = (atMs: number) => frameAt({ log, atMs }).fighters.map(kindsOf)

  expect(marks(800)).toEqual([
    ['buff', 'shield', 'hot'],
    ['debuff', 'control', 'dot'],
  ])
  expect(marks(1100)).toEqual([
    ['buff', 'hot'],
    ['debuff', 'dot'],
  ])
  expect(marks(2500)).toEqual([['buff', 'hot'], []])
  expect(frameAt({ log, atMs: 800 }).floats).toEqual([
    { target: ally, amount: 20, kind: 'shield', age: 100 },
  ])
  expect(frameAt({ log, atMs: 800 }).pulses).toEqual([
    { target: ally, kind: 'buff', age: 300 },
    { target: ally, kind: 'heal', age: 300 },
    { target: enemy, kind: 'debuff', age: 300 },
    { target: enemy, kind: 'dot', age: 300 },
    { target: enemy, kind: 'control', age: 200 },
    { target: ally, kind: 'shield', age: 100 },
  ])
})

test('a mark tells its property and the share of its time left, and a shield its points', () => {
  const modifier = (atMs: number, direction: 'buff' | 'debuff', property: 'atk' | 'def') =>
    ({
      kind: 'modifier',
      atMs,
      source: ally,
      target: ally,
      property,
      direction,
      intensity: 0.2,
      untilMs: atMs + 2000,
    }) as const
  const log = logOf([
    modifier(1000, 'buff', 'atk'),
    modifier(1000, 'debuff', 'def'),
    { kind: 'immunity', atMs: 1000, source: ally, target: ally, property: 'def', untilMs: 5000 },
    { kind: 'shield', atMs: 1000, source: ally, target: ally, amount: 40, untilMs: 3000 },
    // The same buff again: one mark, on the time of the one that ends last.
    modifier(2000, 'buff', 'atk'),
    {
      kind: 'hit',
      atMs: 2000,
      source: enemy,
      target: ally,
      cause: 'basic',
      damage: 15,
      absorbed: 15,
      hp: 100,
    },
  ])
  const carrier = (atMs: number) => frameAt({ log, atMs }).fighters[0]

  expect(carrier(1500)).toMatchObject({
    shield: 40,
    marks: [
      { kind: 'buff', property: 'atk', left: 0.75 },
      { kind: 'debuff', property: 'def', left: 0.75 },
      { kind: 'shield', left: 0.75 },
      { kind: 'immunity', property: 'def', left: 0.875 },
    ],
  })
  expect(carrier(2500)).toMatchObject({
    shield: 25,
    marks: [
      { kind: 'buff', property: 'atk', left: 0.75 },
      { kind: 'debuff', property: 'def', left: 0.25 },
      { kind: 'shield', left: 0.25 },
      { kind: 'immunity', property: 'def', left: 0.625 },
    ],
  })
  expect(carrier(3500)).toMatchObject({ shield: 0 })
  expect(kindsOf(frameAt({ log, atMs: 3500 }).fighters[0] ?? { marks: [] })).toEqual([
    'buff',
    'immunity',
  ])
})

test('the fighters an effect lands on at any point of the battle are told once each', () => {
  const log = logOf([
    { kind: 'hit', atMs: 500, source: ally, target: enemy, cause: 'basic', damage: 10, hp: 90 },
    { kind: 'dot', atMs: 500, source: ally, target: enemy, untilMs: 1500 },
    { kind: 'control', atMs: 600, source: ally, target: enemy, untilMs: 900 },
  ])

  expect(markedIn(log)).toEqual([enemy])
  expect(markedIn(logOf(log.events.slice(0, 1)))).toEqual([])
})

test('a hit fully absorbed by a shield does not flinch and leaves no trail', () => {
  const log = logOf([
    { kind: 'shield', atMs: 500, source: ally, target: ally, amount: 30, untilMs: 5000 },
    {
      kind: 'hit',
      atMs: 1000,
      source: enemy,
      target: ally,
      cause: 'basic',
      damage: 25,
      absorbed: 25,
      hp: 100,
    },
  ])

  expect(frameAt({ log, atMs: 1100 }).fighters[0]).toMatchObject({ trailHp: 100, hurtAge: null })
})

test('a Fragmentation cuts the HP bar to the new max for the rest of the battle', () => {
  const log = logOf([
    { kind: 'hit', atMs: 1000, source: ally, target: enemy, cause: 'skill', damage: 10, hp: 90 },
    { kind: 'fragment', atMs: 1000, source: ally, target: enemy, maxHp: 80, hp: 80 },
    { kind: 'heal', atMs: 2000, source: enemy, target: enemy, amount: 0, hp: 80 },
  ])
  const foe = (atMs: number) => frameAt({ log, atMs }).fighters[1]

  expect(foe(900)).toMatchObject({ hp: 100, maxHp: 100 })
  expect(foe(1100)).toMatchObject({ hp: 80, maxHp: 80 })
  expect(foe(2500)).toMatchObject({ hp: 80, maxHp: 80 })
})

test('a cleanse lifts the debuff mark of its property and leaves the others', () => {
  const debuff = (atMs: number, property: 'def' | 'atk') =>
    ({
      kind: 'modifier',
      atMs,
      source: enemy,
      target: ally,
      property,
      direction: 'debuff',
      intensity: 0.3,
      untilMs: 5000,
    }) as const
  const defOnly = logOf([
    debuff(500, 'def'),
    { kind: 'cleanse', atMs: 1000, source: ally, target: ally, property: 'def' },
    debuff(2000, 'def'),
  ])
  const marks = (log: BattleLog, atMs: number) => {
    const fighter = frameAt({ log, atMs }).fighters[0]
    return fighter && kindsOf(fighter)
  }

  expect(marks(defOnly, 900)).toEqual(['debuff'])
  expect(marks(defOnly, 1100)).toEqual([])
  expect(marks(defOnly, 2100)).toEqual(['debuff'])

  const both = logOf([
    debuff(500, 'def'),
    debuff(500, 'atk'),
    { kind: 'cleanse', atMs: 1000, source: ally, target: ally, property: 'def' },
  ])
  expect(marks(both, 1100)).toEqual(['debuff'])
})

test('a Bleed, an immunity and a taunt each mark their target while they last', () => {
  const log = logOf([
    { kind: 'bleed', atMs: 500, source: ally, target: enemy, untilMs: 3000 },
    { kind: 'immunity', atMs: 500, source: ally, target: ally, property: 'def', untilMs: 2000 },
    { kind: 'taunt', atMs: 500, source: ally, target: enemy, untilMs: 4000 },
    { kind: 'hit', atMs: 1500, source: ally, target: enemy, cause: 'bleed', damage: 12, hp: 88 },
    { kind: 'defeat', atMs: 3500, fighter: ally },
  ])
  const marks = (atMs: number) => frameAt({ log, atMs }).fighters.map(kindsOf)

  expect(marks(1000)).toEqual([['immunity'], ['bleed', 'taunt']])
  expect(marks(2500)).toEqual([[], ['bleed', 'taunt']])
  // The taunt ends with the fighter who drew the basics.
  expect(marks(3600)).toEqual([[], []])

  // A Bleed hit lands like any hit, without the basic's wind-up on its source.
  const bled = frameAt({ log, atMs: 1600 })
  expect(bled.fighters[1]).toMatchObject({ hp: 88 })
  expect(bled.fighters[0]).toMatchObject({ pose: 'idle' })
  expect(bled.floats).toEqual([
    { target: enemy, amount: 12, kind: 'damage', age: 100, hit: { source: ally, cause: 'dot' } },
  ])
})

test('a heal over time marks its target while it lasts, pulses as a heal and floats each tick', () => {
  const log = logOf([
    { kind: 'hot', atMs: 500, source: ally, target: ally, untilMs: 3500 },
    { kind: 'heal', atMs: 1500, source: ally, target: ally, amount: 8, hp: 108 },
    {
      kind: 'modifier',
      atMs: 1500,
      source: ally,
      target: enemy,
      property: 'def',
      direction: 'debuff',
      intensity: 0.1,
      untilMs: 5500,
    },
  ])
  const at = (atMs: number) => frameAt({ log, atMs })

  expect(at(600).pulses).toEqual([{ target: ally, kind: 'heal', age: 100 }])
  expect(at(1600).fighters.map(kindsOf)).toEqual([['hot'], ['debuff']])
  expect(at(1600).floats).toEqual([{ target: ally, amount: 8, kind: 'heal', age: 100 }])
  expect(at(3600).fighters[0]?.marks).toEqual([])
})

// A boss fight by hand: the allies' bar starts at 60 points, two basics fill it, and the full bar
// sets off the skills of slots 1 and 2, one after the other.
const charged = logOf([
  { kind: 'energy', atMs: 0, side: 'ally', energy: 600 },
  { kind: 'energy', atMs: 0, side: 'enemy', energy: 600 },
  { kind: 'hit', atMs: 1000, source: ally, target: enemy, cause: 'basic', damage: 5, hp: 95 },
  { kind: 'energy', atMs: 1000, side: 'ally', energy: 800 },
  { kind: 'hit', atMs: 2000, source: ally, target: enemy, cause: 'basic', damage: 5, hp: 90 },
  { kind: 'energy', atMs: 2000, side: 'ally', energy: 1000 },
  { kind: 'energy', atMs: 2000, side: 'ally', energy: 0 },
  { kind: 'skillStart', atMs: 2000, fighter: ally, endsAtMs: 3000 },
  { kind: 'skillStart', atMs: 3000, fighter: { side: 'ally', slot: 2 }, endsAtMs: 4200 },
  { kind: 'hit', atMs: 3500, source: ally, target: enemy, cause: 'skill', damage: 9, hp: 81 },
])

test("a bar holds its side's last energy, and what a basic just added settles for a moment", () => {
  expect(energyAt({ log: charged, side: 'ally', atMs: 500 })).toEqual({
    value: 600,
    gain: null,
    burstAge: null,
  })
  expect(energyAt({ log: charged, side: 'ally', atMs: 1100 })).toEqual({
    value: 800,
    gain: { from: 600, age: 100 },
    burstAge: null,
  })
  expect(energyAt({ log: charged, side: 'ally', atMs: 1900 }).gain).toBeNull()
  expect(energyAt({ log: charged, side: 'enemy', atMs: 1100 }).value).toBe(600)
})

test('a full bar is spent at once and flares for a moment', () => {
  expect(energyAt({ log: charged, side: 'ally', atMs: 2100 })).toMatchObject({
    value: 0,
    burstAge: 100,
  })
  expect(energyAt({ log: charged, side: 'ally', atMs: 2600 }).burstAge).toBeNull()
  // The bars a boss fight starts with are no gain to show.
  expect(energyAt({ log: charged, side: 'ally', atMs: 0 }).gain).toBeNull()
})

test('the skills a full bar set off run in a row until the last one ends', () => {
  expect(sequenceAt({ log: charged, side: 'ally', atMs: 1500 })).toBeNull()
  const run = sequenceAt({ log: charged, side: 'ally', atMs: 2500 })
  expect(run?.map(({ fighter, atMs }) => [fighter.slot, atMs])).toEqual([
    [1, 2000],
    [2, 3000],
  ])
  expect(sequenceAt({ log: charged, side: 'ally', atMs: 4100 })).toHaveLength(2)
  expect(sequenceAt({ log: charged, side: 'ally', atMs: 4200 })).toBeNull()
  expect(sequenceAt({ log: charged, side: 'enemy', atMs: 2500 })).toBeNull()
})

test('each basic that feeds a bar sends it a spark, landing as the bar gains', () => {
  expect(energySparks(charged)).toEqual([
    { side: 'ally', source: ally, landsAt: 1000, to: 800 },
    { side: 'ally', source: ally, landsAt: 2000, to: 1000 },
  ])
})

test('the skill order of a side is read from its sequences, whoever never casts last', () => {
  const log = logOf([
    { kind: 'skillStart', atMs: 2000, fighter: { side: 'ally', slot: 3 }, endsAtMs: 3000 },
    { kind: 'skillStart', atMs: 3000, fighter: ally, endsAtMs: 4000 },
    { kind: 'skillStart', atMs: 5000, fighter: { side: 'ally', slot: 3 }, endsAtMs: 6000 },
  ])
  expect(castOrder(log, 'ally', 3)).toEqual([3, 1, 2])
  expect(castOrder(log, 'enemy', 2)).toEqual([1, 2])
})

test('a battle of basics alone goes without a call from the Tamer', () => {
  // A farm battle: Agumon strikes at 2 s and nobody uses a skill.
  expect(orderAt({ log: duel, atMs: 0 })).toBeNull()
  expect(orderAt({ log: duel, atMs: 1700 })).toBeNull()
  expect(orderAt({ log: duel, atMs: 2000 })).toBeNull()
})

test('the Tamer calls each Digimon a moment before its skill comes', () => {
  // The skills start at 2 s and 3 s, each called 260 ms ahead; the basics before them are not.
  expect(orderAt({ log: charged, atMs: 400 })).toBeNull()
  expect(orderAt({ log: charged, atMs: 1739 })).toBeNull()
  expect(orderAt({ log: charged, atMs: 1740 })).toEqual({ fighter: ally, age: 0 })
  expect(orderAt({ log: charged, atMs: 1800 })).toEqual({ fighter: ally, age: 60 })
  // The next call takes over from the one still up.
  expect(orderAt({ log: charged, atMs: 2800 })).toEqual({
    fighter: { side: 'ally', slot: 2 },
    age: 60,
  })
})

test('a skill that opens the battle is called as the battle starts, and an enemy never is', () => {
  const early = logOf([
    { kind: 'skillStart', atMs: 100, fighter: ally, endsAtMs: 1100 },
    { kind: 'skillStart', atMs: 2000, fighter: enemy, endsAtMs: 3000 },
  ])
  expect(orderAt({ log: early, atMs: 0 })).toEqual({ fighter: ally, age: 0 })
  expect(orderAt({ log: early, atMs: 1900 })).toBeNull()
})

test('a counter-attack winds up its source like a basic', () => {
  const log = logOf([
    { kind: 'hit', atMs: 1500, source: ally, target: enemy, cause: 'counter', damage: 8, hp: 92 },
  ])
  const at = frameAt({ log, atMs: 1500 })

  expect(at.fighters[0]).toMatchObject({ pose: 'hit' })
  expect(at.floats[0]).toMatchObject({ hit: { source: ally, cause: 'basic' } })
})
