import { world } from '@dmi/content'
import { expect, test } from 'vitest'
import { lineageOf } from './lineage'

const ids = (steps: readonly { species: string }[]) => steps.map(({ species }) => species)

test('a form in the middle of its line sees where it came from and where it goes', () => {
  const lineage = lineageOf('greymon', world)
  expect(lineage.before).toEqual(['agumon'])
  expect(lineage.next.map(({ step }) => step.species)).toEqual(['metalgreymon'])
  expect(lineage.next[0]?.step.evolution?.level).toBe(45)
  expect(lineageOf('metalgreymon', world)).toMatchObject({
    before: ['agumon', 'greymon'],
    next: [],
  })
})

test('a first form sees every branch with what comes after each', () => {
  const { before, next } = lineageOf('dracomon', world)
  expect(before).toEqual([])
  expect(next.map(({ step, later }) => [step.species, ids(later)])).toEqual([
    ['coredramonblue', ['wingdramon']],
    ['coredramongreen', ['groundramon']],
  ])
})

test('a Jogress shows as a step with its partner, and its result remembers both parents', () => {
  const aquilamon = lineageOf('aquilamon', world)
  expect(ids(aquilamon.next.map(({ step }) => step))).toEqual(['garudamon', 'silphymon'])
  expect(aquilamon.next[1]?.step).toMatchObject({ partner: 'gatomon', level: 75 })
  expect(aquilamon.next[1]?.step.evolution).toBeUndefined()
  // Hawkmon reads the Jogress two steps ahead.
  expect(ids(lineageOf('hawkmon', world).next[0]?.later ?? [])).toEqual(['garudamon', 'silphymon'])
  expect(lineageOf('paildramon', world)).toMatchObject({
    before: ['veemon', 'exveemon'],
    parents: ['exveemon', 'stingmon'],
  })
})
