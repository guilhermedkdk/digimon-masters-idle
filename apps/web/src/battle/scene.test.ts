import { world } from '@dmi/content'
import { expect, test } from 'vitest'
import { NOW, sampleState } from '../test/state'
import { addVisit, EMPTY_SESSION, farmScene, huntScene, nextAction } from './scene'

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

test('only the earnings found on opening the game count as time away', () => {
  const opened = addVisit(EMPTY_SESSION, sampleState(), { away: true })
  const later = addVisit(opened, { ...sampleState(), now: NOW + 5000 }, { away: false })

  expect(later.entries.map(({ away }) => away)).toEqual([false, true])
  expect(later.total.victories).toBe(6)
})

test('a quiet first response does not turn the next earnings into time away', () => {
  const quiet = sampleState()
  quiet.sinceLastVisit = { ...quiet.sinceLastVisit, victories: 0, bits: 0, dna: {} }
  const opened = addVisit(EMPTY_SESSION, quiet, { away: true })
  const later = addVisit(opened, sampleState(), { away: false })

  expect(later.entries.map(({ away }) => away)).toEqual([false])
})

test('a boss that beat the team counts in the session, even with nothing else earned', () => {
  // B7: the team stays on the map after losing to a boss, so the farm goes on.
  const lost = sampleState()
  lost.sinceLastVisit = { ...lost.sinceLastVisit, victories: 0, bits: 0, dna: {}, bossDefeats: 1 }
  const once = addVisit(EMPTY_SESSION, lost, { away: false })
  const twice = addVisit(once, { ...lost, now: NOW + 5000 }, { away: false })

  expect(twice.entries.map(({ bossDefeats, defeated }) => ({ bossDefeats, defeated }))).toEqual([
    { bossDefeats: 1, defeated: false },
    { bossDefeats: 1, defeated: false },
  ])
  expect(twice.total.bossDefeats).toBe(2)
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
