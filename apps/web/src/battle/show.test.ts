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
    lagMs: INTRO_MS - 1_100,
    staging: { introAt: 8_900, outro: true },
  })
  // The same battle told again keeps its staging.
  expect(staged && stageScene({ shown: staged, live: scene(), now: 9_500 })).toBe(staged)
})

test('a boss seen with time to spare starts on time, its cut just before', () => {
  expect(stageScene({ shown: null, live: scene(), now: 5_000 })).toMatchObject({
    startsAt: 10_000,
    lagMs: 0,
    staging: { introAt: 10_000 - INTRO_MS },
  })
})

test('a boss joined under way has no cut and no lag', () => {
  expect(stageScene({ shown: null, live: scene(), now: 12_000 })).toMatchObject({
    startsAt: 10_000,
    lagMs: 0,
    staging: { introAt: null, outro: true },
  })
})

test('a farm boss holds the stage through its outcome, though the farm moved on', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss?.staging) throw new Error('not staged')
  const next = scene({ mode: 'farm', index: 5, startsAt: 20_000 })
  const reallyEnded = 10_000 + 8_000
  expect(stageScene({ shown: boss, live: next, now: reallyEnded + 100 })).toBe(boss)
  expect(stageScene({ shown: boss, live: null, now: heldUntil(boss) - 1 })).toBe(boss)
  expect(stageScene({ shown: boss, live: null, now: heldUntil(boss) })).toBeNull()
  expect(heldUntil(boss)).toBe(boss.startsAt + 8_000 + 4_420)
})

test('the farm battle after a boss is staged whole, once the outcome left and the team walked', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss) throw new Error('not staged')
  // On the server it starts when the rest ends, long before the outcome leaves the stage.
  const next = scene({ mode: 'farm', index: 5, startsAt: 10_000 + 8_000 + 2_000 })
  const walkMs = () => 1_000
  const staged = stageScene({ shown: boss, live: next, now: heldUntil(boss), walkMs })
  const startsAt = heldUntil(boss) + 300 + 1_000
  expect(staged).toEqual({ ...next, startsAt, lagMs: startsAt - next.startsAt })
  // A farm boss does not walk the team on: the battle that follows does.
  expect(walkWindow(boss, 1_000).leavesAt).toBe(Number.POSITIVE_INFINITY)
})

test('a stage running late plays each battle whole and wins the lag back on the rests', () => {
  const walkMs = () => 1_000
  const late = scene({ mode: 'farm', index: 5, startsAt: 24_000, lagMs: 4_000 })
  const stagedEnd = 24_000 + 8_000
  const next = scene({ mode: 'farm', index: 6, startsAt: stagedEnd - 4_000 + 2_000 })
  // The state moved on while the stage still plays the battle: it stays until it is over there.
  expect(stageScene({ shown: late, live: next, now: stagedEnd - 1, walkMs })).toBe(late)
  // The rest of 2 s is cut to the walk and a beat, 0.7 s of the lag won back.
  expect(stageScene({ shown: late, live: next, now: stagedEnd, walkMs })).toMatchObject({
    startsAt: stagedEnd + 1_300,
    lagMs: 3_300,
  })
  expect(walkWindow(late, 1_000).leavesAt).toBe(stagedEnd + 1_300)

  // With little lag left the next battle is on time again, and the rest is whole.
  const nearly = scene({ mode: 'farm', index: 5, startsAt: 20_500, lagMs: 500 })
  const onTime = scene({ mode: 'farm', index: 6, startsAt: 20_500 + 8_000 - 500 + 2_000 })
  expect(stageScene({ shown: nearly, live: onTime, now: 28_500, walkMs })).toBe(onTime)
  expect(walkWindow(nearly, 1_000).leavesAt).toBe(onTime.startsAt)
})

test('a battle the late stage never showed is walked past, to the one the farm is on', () => {
  const late = scene({ mode: 'farm', index: 5, startsAt: 24_000, lagMs: 6_000 })
  const live = scene({ mode: 'farm', index: 7, startsAt: 31_000 })
  expect(stageScene({ shown: late, live, now: 32_000 })).toMatchObject({
    startsAt: 33_300,
    lagMs: 2_300,
    from: 5,
  })
})

test('a stage on time joins the battle the farm is on, however far it moved', () => {
  const shown = scene({ mode: 'farm', index: 5 })
  const live = scene({ mode: 'farm', index: 40, startsAt: 500_000 })
  expect(stageScene({ shown, live, now: 501_000 })).toBe(live)
})

test('a state that changes before the boss really ended takes the stage at once', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  const other = scene({ mode: 'farm', index: 0, key: 'farm-other-0', startsAt: 15_000 })
  expect(stageScene({ shown: boss, live: other, now: 14_000 })).toBe(other)
  expect(stageScene({ shown: boss, live: null, now: 14_000 })).toBeNull()
})

test('another farm takes the stage as the state tells it, even after a boss', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss) throw new Error('not staged')
  const other = scene({ mode: 'farm', index: 0, key: 'farm-other-0', startsAt: 20_000 })
  expect(stageScene({ shown: boss, live: other, now: heldUntil(boss) })).toBe(other)
})

test('a move to another map takes the stage at once, even from a boss outcome', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss) throw new Error('not staged')
  // The farm's count goes on across maps; the battle on the new map is a new one all the same.
  const moved = scene({ mode: 'farm', index: 5, map: 'mountain', key: 'farm-run-mountain-5' })
  expect(stageScene({ shown: boss, live: moved, now: heldUntil(boss) - 1_000 })).toBe(moved)
})

test('a Hunt opens with the cut on its first battle and keeps that lag through the others', () => {
  const first = stageScene({
    shown: null,
    live: scene({ kind: 'hunt', index: 0 }),
    now: 9_750,
  })
  expect(first).toMatchObject({ lagMs: 2_000, staging: { introAt: 9_750, outro: false } })
  const second = scene({ kind: 'hunt', index: 1, startsAt: 20_000 })
  // The first battle stays until it is over on the stage, then the second comes in as late.
  expect(stageScene({ shown: first, live: second, now: 19_000 })).toBe(first)
  expect(stageScene({ shown: first, live: second, now: 20_100 })).toMatchObject({
    startsAt: 22_000,
    lagMs: 2_000,
    staging: { introAt: null, outro: false },
  })
})

test('a Hunt joined after its first battle has no cut', () => {
  const live = scene({ kind: 'hunt', index: 3 })
  expect(stageScene({ shown: null, live, now: 9_000 })).toMatchObject({
    lagMs: 0,
    staging: { introAt: null, outro: false },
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

test('the team arrives behind the cut, and a Hunt walks on over the whole rest', () => {
  const boss = stageScene({ shown: null, live: scene(), now: 8_900 })
  if (!boss) throw new Error('not staged')
  expect(walkWindow(boss, 1_000).arrivesAt).toBe(8_900 + 1_750)
  const hunt = stageScene({ shown: null, live: scene({ kind: 'hunt', index: 2 }), now: 9_000 })
  if (!hunt) throw new Error('not staged')
  expect(walkWindow(hunt, 1_000)).toEqual({ arrivesAt: 10_000, leavesAt: 10_000 + 8_000 + 2_000 })
  // A common battle on time is as the walk itself tells it.
  const farm = scene({ mode: 'farm' })
  expect(walkWindow(farm, 1_700)).toEqual({ arrivesAt: 10_000, leavesAt: 10_000 + 8_000 + 2_000 })
})
