import type { BattleLog } from '@dmi/game'
import { expect, test } from 'vitest'
import type { BattleScene } from './scene'
import { heldUntil, INTRO_MS, showAt, stageScene, walkWindow } from './show'

function log(outcome: BattleLog['outcome'] = 'victory'): BattleLog {
  return {
    outcome,
    endMs: 8000,
    start: { allies: [{ maxHp: 100, hp: 100 }], enemies: [{ maxHp: 100, hp: 100 }] },
    events: [],
    end: { allies: [100], enemies: [0] },
  }
}

function scene(over: Partial<BattleScene> = {}): BattleScene {
  const index = over.index ?? 4
  const kind = over.kind ?? 'farm'
  return {
    key: `${kind}-run-${index}`,
    index,
    kind,
    mode: 'boss',
    map: 'forest',
    log: log(),
    startsAt: 10_000,
    allies: [{ species: 'agumon', size: 100 }],
    enemies: [{ species: 'goblimon', size: 100, level: 8 }],
    ...over,
  }
}

test('a common battle goes on the stage as the state tells it', () => {
  const farm = scene({ mode: 'farm' })
  expect(stageScene({ shown: null, live: farm, now: 9_000 })).toBe(farm)
  expect(stageScene({ shown: farm, live: null, now: 9_000 })).toBeNull()
})

test('a boss seen before it starts opens with the VS cut, as late as the cut needs', () => {
  // Seen 1.1 s before its start: the cut takes 2.25 s, so the fight is staged 1.15 s late.
  const staged = stageScene({ shown: null, live: scene(), now: 8_900 })
  expect(staged).toMatchObject({
    startsAt: 8_900 + INTRO_MS,
    staging: { lagMs: INTRO_MS - 1_100, introAt: 8_900, outro: true },
  })
  // The same battle told again keeps its staging.
  expect(staged && stageScene({ shown: staged, live: scene(), now: 9_500 })).toBe(staged)
})

test('a boss seen with time to spare starts on time, its cut just before', () => {
  expect(stageScene({ shown: null, live: scene(), now: 5_000 })).toMatchObject({
    startsAt: 10_000,
    staging: { lagMs: 0, introAt: 10_000 - INTRO_MS },
  })
})

test('a boss joined under way has no cut and no lag', () => {
  expect(stageScene({ shown: null, live: scene(), now: 12_000 })).toMatchObject({
    startsAt: 10_000,
    staging: { lagMs: 0, introAt: null, outro: true },
  })
})

test('a farm boss holds the stage through its outcome, though the farm moved on', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss?.staging) throw new Error('not staged')
  const next = scene({ mode: 'farm', index: 5, startsAt: 20_000 })
  const reallyEnded = 10_000 + 8_000
  expect(stageScene({ shown: boss, live: next, now: reallyEnded + 100 })).toBe(boss)
  expect(stageScene({ shown: boss, live: null, now: heldUntil(boss) - 1 })).toBe(boss)
  expect(stageScene({ shown: boss, live: next, now: heldUntil(boss) })).toBe(next)
  expect(heldUntil(boss)).toBe(boss.startsAt + 8_000 + 4_420)
})

test('a state that changes before the boss really ended takes the stage at once', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  const other = scene({ mode: 'farm', index: 0, key: 'farm-other-0', startsAt: 15_000 })
  expect(stageScene({ shown: boss, live: other, now: 14_000 })).toBe(other)
  expect(stageScene({ shown: boss, live: null, now: 14_000 })).toBeNull()
})

test('a Hunt opens with the cut on its first battle and keeps that lag through the others', () => {
  const first = stageScene({
    shown: null,
    live: scene({ kind: 'hunt', index: 0 }),
    now: 9_750,
  })
  expect(first?.staging).toEqual({ lagMs: 2_000, introAt: 9_750, outro: false })
  const second = scene({ kind: 'hunt', index: 1, startsAt: 20_000 })
  // The first battle stays until it is over on the stage, then the second comes in as late.
  expect(stageScene({ shown: first, live: second, now: 19_000 })).toBe(first)
  expect(stageScene({ shown: first, live: second, now: 20_100 })).toMatchObject({
    startsAt: 22_000,
    staging: { lagMs: 2_000, introAt: null, outro: false },
  })
})

test('a Hunt joined after its first battle has no cut', () => {
  const live = scene({ kind: 'hunt', index: 3 })
  expect(stageScene({ shown: null, live, now: 9_000 })?.staging).toEqual({
    lagMs: 0,
    introAt: null,
    outro: false,
  })
})

test('the cut veils the fighters, then the plates come up for the fight', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss) throw new Error('not staged')
  const at = (ms: number) => showAt(boss, 8_900 + ms)
  expect(at(100)).toEqual({ vs: 'in', veiled: true, hud: false, outro: null, mood: 'vs' })
  expect(at(1_950)).toEqual({ vs: 'out', veiled: false, hud: false, outro: null, mood: 'none' })
  expect(at(2_100)).toMatchObject({ vs: 'out', hud: true })
  expect(at(3_000)).toEqual({ vs: null, veiled: false, hud: true, outro: null, mood: 'none' })
})

test('a farm boss ends on its outcome: the plates leave, the band holds and goes', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 12_000 })
  if (!boss) throw new Error('not staged')
  const after = (ms: number) => showAt(boss, 18_000 + ms)
  expect(after(500)).toMatchObject({ hud: true, outro: null, mood: 'none' })
  expect(after(800)).toMatchObject({ hud: true, outro: null, mood: 'victory' })
  expect(after(1_000)).toMatchObject({ hud: false, outro: 'in', mood: 'victory' })
  expect(after(4_100)).toMatchObject({ outro: 'out', mood: 'none' })
  expect(after(4_500)).toMatchObject({ outro: null })

  const lost = { ...boss, log: log('defeat') }
  expect(showAt(lost, 18_000 + 2_000).mood).toBe('defeat')
  // The field stays drained while the band leaves, for the Hub that follows.
  expect(showAt(lost, 18_000 + 4_100)).toMatchObject({ outro: 'out', mood: 'defeat' })
})

test('a Hunt battle keeps its plates up and plays no outcome', () => {
  const live = scene({ kind: 'hunt', index: 2 })
  const staged = stageScene({ shown: null, live, now: 9_000 })
  if (!staged) throw new Error('not staged')
  expect(showAt(staged, 9_500)).toMatchObject({ vs: null, hud: true })
  expect(showAt(staged, 19_500)).toEqual({
    vs: null,
    veiled: false,
    hud: true,
    outro: null,
    mood: 'none',
  })
})

test('the team arrives behind the cut, and walks on as the outcome leaves', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss) throw new Error('not staged')
  expect(walkWindow(boss)).toEqual({ arrivesAt: 8_900 + 1_750, leavesAt: heldUntil(boss) })
  const hunt = stageScene({ shown: null, live: scene({ kind: 'hunt', index: 2 }), now: 9_000 })
  if (!hunt) throw new Error('not staged')
  expect(walkWindow(hunt)).toEqual({ arrivesAt: 10_000, leavesAt: 10_000 + 8_000 + 2_000 })
})
