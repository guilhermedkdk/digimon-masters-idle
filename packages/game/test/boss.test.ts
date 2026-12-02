import { expect, test } from 'vitest'
import { fightBoss } from '../src'
import { digimon, testWorld } from './world'

const tamer = { id: 'tai', level: 1, xp: 0 }
const hour = 3_600_000

test('beating a boss pays 50 Data of its line and ten enemies worth of bits and experience', () => {
  // The forest boss is a level-5 Agumon: G(5) = 1.08^1.5 = 1.1224, so one enemy is worth
  // round(11.2) = 11 experience and round(5.6) = 6 bits (provisional).
  const result = fightBoss({
    team: [digimon('agumon', 30)],
    tamer,
    map: 'forest',
    world: testWorld,
    lastWinAt: null,
    now: 0,
  })

  expect(result).toMatchObject({
    kind: 'fought',
    victory: true,
    data: { agumon: 50 },
    bits: 60,
    team: [{ species: 'agumon', level: 30, xp: 110 }],
    tamer: { level: 1, xp: 110 },
  })
})

test('boss battles run with the energy bar and skills, the team entering at full HP', () => {
  const result = fightBoss({
    team: [digimon('agumon', 30)],
    tamer,
    map: 'forest',
    world: testWorld,
    lastWinAt: null,
    now: 0,
  })
  if (result.kind !== 'fought') throw new Error('expected a fight')

  expect(result.log.start.allies).toEqual([{ maxHp: 129, hp: 129 }])
  expect(result.log.events.some((event) => event.kind === 'energy')).toBe(true)
})

test('losing to a boss costs only the attempt', () => {
  // The arena boss is a level-50 Agumon.
  const team = [digimon('agumon', 1)]
  const result = fightBoss({
    team,
    tamer,
    map: 'arena',
    world: testWorld,
    lastWinAt: null,
    now: 0,
  })

  expect(result).toMatchObject({ kind: 'fought', victory: false, bits: 0, team, tamer })
  expect(result.kind === 'fought' && result.data).toEqual({})
})

test('after a victory the boss waits an hour', () => {
  const fight = (now: number) =>
    fightBoss({
      team: [digimon('agumon', 30)],
      tamer,
      map: 'forest',
      world: testWorld,
      lastWinAt: 0,
      now,
    })

  expect(fight(hour - 1)).toEqual({ kind: 'refused', reason: 'cooldown' })
  expect(fight(hour).kind).toBe('fought')
})

test('a map without a boss refuses the fight', () => {
  expect(
    fightBoss({
      team: [digimon('agumon', 30)],
      tamer,
      map: 'cave',
      world: testWorld,
      lastWinAt: null,
      now: 0,
    }),
  ).toEqual({ kind: 'refused', reason: 'noBoss' })
})
