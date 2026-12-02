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

test('every species, map, Tamer, group and chip has a name', () => {
  for (const id of Object.keys(world.species)) expect(texts.species[id], id).toBeTruthy()
  for (const { id } of world.maps) expect(texts.maps[id], id).toBeTruthy()
  for (const id of Object.keys(world.tamers)) expect(texts.tamers[id], id).toBeTruthy()
  for (const { id } of world.starterGroups) expect(texts.starterGroups[id], id).toBeTruthy()
  for (const id of world.chips) expect(texts.chips[id], id).toBeTruthy()
})
