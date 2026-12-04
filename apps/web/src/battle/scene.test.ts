import { world } from '@dmi/content'
import { expect, test } from 'vitest'
import { NOW, sampleState } from '../test/state'
import { addVisit, EMPTY_SESSION, farmScene } from './scene'

test("the farm stages the map's boss once its time has come", () => {
  const state = sampleState()
  expect(farmScene(state, world)?.mode).toBe('farm')

  // A full cycle of the boss clock, and the sample farm's roll hits (HUNT5).
  state.farm.bossClockMs = 10 * 60_000
  // Gabumon has fallen: Agumon faces the forest boss alone.
  expect(farmScene(state, world)).toMatchObject({
    mode: 'boss',
    allies: [{ species: 'agumon' }],
    enemies: [{ species: 'goblimon' }, { species: 'impmon' }],
  })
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
