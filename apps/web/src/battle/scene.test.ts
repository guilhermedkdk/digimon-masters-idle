import { world } from '@dmi/content'
import { expect, test } from 'vitest'
import { NOW, sampleState } from '../test/state'
import { addVisit, EMPTY_SESSION, nextAction } from './scene'

test('the boss is only suggested once the team reaches its level', () => {
  const state = sampleState()
  expect(nextAction(state, world, NOW)).toEqual({ kind: 'nothing' })

  const strong = state.digimon[0]
  if (strong) strong.level = 10
  expect(nextAction(state, world, NOW)).toEqual({ kind: 'boss', map: 'forest' })
})

test('only the earnings found on opening the game count as time away', () => {
  const opened = addVisit(EMPTY_SESSION, sampleState(), { away: true })
  const later = addVisit(opened, { ...sampleState(), now: NOW + 5000 }, { away: false })

  expect(later.entries.map(({ away }) => away)).toEqual([false, true])
  expect(later.total.victories).toBe(6)
})

test('a quiet first response does not turn the next earnings into time away', () => {
  const quiet = sampleState()
  quiet.sinceLastVisit = { ...quiet.sinceLastVisit, victories: 0, bits: 0, data: {} }
  const opened = addVisit(EMPTY_SESSION, quiet, { away: true })
  const later = addVisit(opened, sampleState(), { away: false })

  expect(later.entries.map(({ away }) => away)).toEqual([false])
})
