import { world } from '@dmi/content'
import { type Combatant, simulateBattle } from '@dmi/game'
import { expect, test } from 'vitest'
import { frameAt } from './staging'

function fighter(species: string): Combatant {
  const sheet = world.species[species]
  if (!sheet) throw new Error(`unknown species ${species}`)
  return { sheet, level: 1, size: 100 }
}

// The farm duel of the game tests: Gabumon hits Agumon for 31 at 1.5 s and 3 s; Agumon hits back
// for 33 at 2 s and 4 s, felling Gabumon at 4 s.
const duel = simulateBattle({
  mode: 'farm',
  allies: [fighter('agumon')],
  enemies: [fighter('gabumon')],
})
const ally = { side: 'ally', slot: 1 } as const
const enemy = { side: 'enemy', slot: 1 } as const
const noSkill = () => 0

test('before anything happens every fighter idles at full HP', () => {
  const frame = frameAt({ log: duel, atMs: 500, skillMs: noSkill })

  expect(frame.fighters).toEqual([
    { ref: ally, hp: 65, maxHp: 65, pose: 'idle', poseStartedAt: 0 },
    { ref: enemy, hp: 60, maxHp: 60, pose: 'idle', poseStartedAt: 0 },
  ])
  expect(frame.energy).toEqual({ ally: 0, enemy: 0 })
  expect(frame.floats).toEqual([])
  expect(frame.over).toBe(false)
})

test('an attacker winds up just before its hit lands, and the damage floats for a moment', () => {
  const winding = frameAt({ log: duel, atMs: 1400, skillMs: noSkill })
  expect(winding.fighters[1]).toMatchObject({ pose: 'hit', poseStartedAt: 1250, hp: 60 })
  expect(winding.fighters[0]).toMatchObject({ hp: 65 })

  const landed = frameAt({ log: duel, atMs: 1600, skillMs: noSkill })
  expect(landed.fighters[0]).toMatchObject({ hp: 34, pose: 'idle' })
  expect(landed.floats).toEqual([{ target: ally, amount: 31, kind: 'damage', age: 100 }])

  expect(frameAt({ log: duel, atMs: 2600, skillMs: noSkill }).floats).toEqual([
    { target: enemy, amount: 33, kind: 'damage', age: 600 },
  ])
})

test('a fallen fighter plays its fall from the moment of defeat, and the battle is over', () => {
  const frame = frameAt({ log: duel, atMs: 4300, skillMs: noSkill })

  expect(frame.fighters[1]).toMatchObject({ hp: 0, pose: 'fall', poseStartedAt: 4000 })
  expect(frame.over).toBe(true)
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
  const skillMs = () => 1500

  const before = frameAt({ log: boss, atMs: skillStart.atMs - 1, skillMs })
  expect(before.energy[side]).toBe(lastEnergy.energy)
  const during = frameAt({ log: boss, atMs: skillStart.atMs + 1000, skillMs })
  expect(during.fighters[index]).toMatchObject({ pose: 'skill', poseStartedAt: skillStart.atMs })
  expect(during.energy[side]).toBe(0)
})
