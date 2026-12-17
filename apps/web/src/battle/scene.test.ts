import { world } from '@dmi/content'
import { expect, test } from 'vitest'
import { NOW, sampleState } from '../test/state'
import { defeatAfter, farmScene, huntScene, nextAction } from './scene'

test("the farm stages the map's boss once its time has come", () => {
  const state = sampleState()
  expect(farmScene(state, world)?.mode).toBe('farm')

  // A full cycle of the boss clock, and the sample farm's roll hits (HUNT5).
  state.farm.bossClocks = { [state.farm.map]: 10 * 60_000 }
  // Gabumon has fallen: Agumon faces the forest boss alone.
  expect(farmScene(state, world)).toMatchObject({
    mode: 'boss',
    allies: [{ species: 'agumon' }],
    enemies: [{ species: 'goblimon' }, { species: 'impmon' }],
  })
})

test('a farm moved to another map stages another battle, though its count goes on', () => {
  const here = sampleState()
  const moved = sampleState()
  moved.farm.map = 'mountain'
  expect(farmScene(moved, world)?.index).toBe(farmScene(here, world)?.index)
  expect(farmScene(moved, world)?.key).not.toBe(farmScene(here, world)?.key)
})

test('a battle the player starts again is another battle, though its count stays', () => {
  // Another team, order or Tamer: the server drops the battle under way and starts it again at
  // the request's instant, with the same count.
  const fighting = sampleState()
  const restarted = sampleState()
  restarted.farm.nextBattleAt = fighting.farm.nextBattleAt + 700
  expect(farmScene(restarted, world)?.index).toBe(farmScene(fighting, world)?.index)
  expect(farmScene(restarted, world)?.key).not.toBe(farmScene(fighting, world)?.key)
})

test('an egg ready before the battle counts as the first hatch, as the server will record it', () => {
  // PVE14: the server hatches the egg on the next request and dates the hatch at its readyAt.
  const waiting = sampleState()
  const readyAt = waiting.farm.nextBattleAt - 1
  waiting.incubator = { line: 'agumon', grade: 'C', upgrade: 0, startedAt: 0, readyAt }
  const hatched = sampleState()
  hatched.account.firstHatchAt = readyAt
  const before = sampleState()

  const enemies = (state: typeof waiting) =>
    farmScene(state, world)?.enemies.map(({ species }) => species)
  expect(enemies(hatched)).not.toEqual(enemies(before))
  expect(enemies(waiting)).toEqual(enemies(hatched))
})

test('the defeat stamp follows the latest response with news, and a quiet one keeps it', () => {
  const fell = sampleState()
  fell.sinceLastVisit = { ...fell.sinceLastVisit, victories: 0, bits: 0, dna: {}, defeated: true }
  const quiet = sampleState()
  quiet.sinceLastVisit = { ...quiet.sinceLastVisit, victories: 0, bits: 0, dna: {} }
  const lostToBoss = sampleState()
  lostToBoss.sinceLastVisit = { ...quiet.sinceLastVisit, bossDefeats: 1 }

  expect(defeatAfter(false, fell)).toBe(true)
  expect(defeatAfter(true, quiet)).toBe(true)
  expect(defeatAfter(true, sampleState())).toBe(false)
  expect(defeatAfter(false, lostToBoss)).toBe(true)
})

test('a Hunt under way is staged like a boss fight against its pair, on the cave ground', () => {
  const state = sampleState()
  expect(huntScene(state, world)).toBeNull()

  state.farm.status = 'stopped'
  state.hunt = {
    id: 'hunt-1',
    hunt: 'hr1',
    status: 'hunting',
    target: null,
    victories: 0,
    startedAt: NOW - 1000,
    nextBattleAt: NOW - 1000,
    battleIndex: 0,
    rewards: { chips: 0, protections: 0 },
    report: null,
  }
  // Gabumon has fallen and stays out until the Hub (HUNT10).
  expect(huntScene(state, world)).toMatchObject({
    key: 'hunt-hunt-1-0',
    mode: 'boss',
    map: 'cave',
    allies: [{ species: 'agumon' }],
    enemies: [
      { species: 'tentomon', size: 120 },
      { species: 'terriermon', size: 120 },
    ],
  })
  // The farm stopped for the Hunt, not for the player to bring it back.
  expect(nextAction(state).kind).not.toBe('resume')
})
