import { simulateBattle, type World } from '@dmi/game'
import { expect, test } from 'vitest'
import { texts, world, worldSchema } from '../src'

test('the Ilha File matches the schema and every reference resolves', () => {
  expect(worldSchema.safeParse(world).error?.issues ?? []).toEqual([])
})

test('the schema rejects a map that points at a missing species', () => {
  const broken: World = {
    ...world,
    maps: world.maps.map((map, index) => (index === 0 ? { ...map, enemies: ['nobody'] } : map)),
  }
  const issues = worldSchema.safeParse(broken).error?.issues ?? []
  expect(issues.map((issue) => issue.message)).toContain('unknown enemy nobody')
})

test('the schema rejects a fusion result that a plain evolution also reaches', () => {
  const broken: World = {
    ...world,
    evolutions: [
      ...world.evolutions,
      {
        from: 'exveemon',
        to: 'paildramon',
        level: 75,
        chip: 'chip-physical',
        chipCost: 90,
      },
    ],
  }
  const issues = worldSchema.safeParse(broken).error?.issues ?? []
  expect(issues.map((issue) => issue.message)).toContain('paildramon only comes from fusion')
})

test('the schema rejects a rookie skill with more than one effect', () => {
  const { agumon } = world.species
  if (!agumon) throw new Error('no agumon')
  const [first] = agumon.skill.effects
  const broken: World = {
    ...world,
    species: {
      ...world.species,
      agumon: { ...agumon, skill: { ...agumon.skill, effects: [first, first] } },
    },
  }
  const issues = worldSchema.safeParse(broken).error?.issues ?? []
  expect(issues.map((issue) => issue.message)).toContain('a rookie skill has one effect')
})

test('the approved cast is the eight Rookie, eight Champion and seven Ultimate of GDD 12.44', () => {
  const approved = Object.values(world.species).filter((each) => each.state === 'approved')
  const count = (stage: string) => approved.filter((each) => each.stage === stage).length

  expect([count('rookie'), count('champion'), count('ultimate')]).toEqual([8, 8, 7])
  expect(world.species.paildramon?.form).toBe(1.5)
  expect(world.recipes).toEqual([
    { parents: ['exveemon', 'stingmon'], result: 'paildramon', level: 75 },
  ])
})

test('every starter group, with either Tamer, beats each line of the first map at its lowest level', () => {
  const [firstMap] = world.maps
  if (!firstMap) throw new Error('the world needs a map')

  for (const group of world.starterGroups) {
    for (const [tamerId, enemyId] of group.tamers.flatMap((tamer) =>
      firstMap.enemies.map((enemy) => [tamer, enemy] as const),
    )) {
      const enemy = world.species[enemyId]
      if (!enemy) throw new Error(`unknown enemy ${enemyId}`)
      const allies = group.digimon.map((id) => {
        const sheet = world.species[id]
        if (!sheet) throw new Error(`unknown starter ${id}`)
        return { sheet, level: group.level, size: 100 }
      })
      const [first, second, third] = allies
      if (!first) throw new Error(`empty group ${group.id}`)
      const passive = world.tamers[tamerId]?.passive
      const log = simulateBattle({
        mode: 'farm',
        allies: !second ? [first] : !third ? [first, second] : [first, second, third],
        enemies: [{ sheet: enemy, level: firstMap.levels.min, size: 100 }],
        ...(passive ? { tamer: passive } : {}),
      })
      expect(log.outcome, `${group.id} with ${tamerId} against ${enemyId}`).toBe('victory')
    }
  }
})

test('every starter group, with either Tamer, beats the first boss at its starting level', () => {
  const [boss] = world.maps[0]?.boss ?? []
  const sheet = boss && world.species[boss.species]
  if (!boss || !sheet) throw new Error('the first map needs a boss')

  for (const group of world.starterGroups) {
    for (const tamerId of group.tamers) {
      const [first, second, third] = group.digimon.map((id) => {
        const ally = world.species[id]
        if (!ally) throw new Error(`unknown starter ${id}`)
        return { sheet: ally, level: group.level, size: 100 }
      })
      if (!first) throw new Error(`empty group ${group.id}`)
      const passive = world.tamers[tamerId]?.passive
      const log = simulateBattle({
        mode: 'boss',
        allies: !second ? [first] : !third ? [first, second] : [first, second, third],
        enemies: [{ sheet, level: boss.level, size: boss.size }],
        ...(passive ? { tamer: passive } : {}),
      })
      expect(log.outcome, `${group.id} with ${tamerId}`).toBe('victory')
    }
  }
})

test('every species, map, Tamer, group and chip has a name', () => {
  for (const id of Object.keys(world.species)) expect(texts.species[id], id).toBeTruthy()
  for (const { id } of world.maps) expect(texts.maps[id], id).toBeTruthy()
  for (const id of Object.keys(world.tamers)) expect(texts.tamers[id], id).toBeTruthy()
  for (const { id } of world.starterGroups) expect(texts.starterGroups[id], id).toBeTruthy()
  for (const id of world.chips) expect(texts.chips[id], id).toBeTruthy()
})
