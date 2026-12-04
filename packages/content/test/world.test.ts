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

test('the schema rejects a boss setup or encounter weights the farm cannot play', () => {
  const broken: World = {
    ...world,
    maps: world.maps.map((map, index) =>
      index === 0
        ? {
            ...map,
            bossSetup: { energy: 600, skillOrder: [1, 1] },
            encounters: { beforeHatch: [0, 0, 0], afterHatch: [1] },
          }
        : map,
    ),
  }
  const issues = worldSchema.safeParse(broken).error?.issues ?? []
  expect(issues.map((issue) => issue.message)).toEqual(
    expect.arrayContaining([
      'the boss skill order lists each boss once',
      'encounter weights add up to more than zero',
    ]),
  )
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

test('the approved cast is the 13 Rookie, 13 Champion and seven Ultimate of GDD 0.47', () => {
  // GDD 12.44 for the starter lines, 12.52 and 12.53 for the five lines of Map 1.
  const approved = Object.values(world.species).filter((each) => each.state === 'approved')
  const count = (stage: string) => approved.filter((each) => each.stage === stage).length

  expect([count('rookie'), count('champion'), count('ultimate')]).toEqual([13, 13, 7])
  expect(world.species.paildramon?.form).toBe(1.5)
  expect(world.recipes).toEqual([
    {
      parents: ['exveemon', 'stingmon'],
      result: 'paildramon',
      level: 75,
      chip: 'evolution',
      chipCost: 180,
    },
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

test('the first boss falls to every starter group in some of its eight setups, at level 5', () => {
  // PVE13: Goblimon and Impmon at level 5, both bars at 60, enemy skills Impmon → Goblimon. The
  // design reports wins in 8, 8, 6 and 4 of the eight setups (two Tamers, two formations, two skill
  // orders) and asks for no forced defeat; the engine gives 8, 7, 6 and 4.
  const map = world.maps[0]
  const setup = map?.bossSetup
  if (!map?.boss || !setup) throw new Error('the first map needs a boss with its setup')
  const sheet = (id: string) => {
    const each = world.species[id]
    if (!each) throw new Error(`unknown species ${id}`)
    return each
  }
  const [goblimon, impmon] = map.boss.map(({ species, level, size }) => ({
    sheet: sheet(species),
    level,
    size,
  }))
  if (!goblimon || !impmon) throw new Error('the first boss is a pair')

  const wins = world.starterGroups.map((group) => {
    const [a, b] = group.digimon.map((id) => ({ sheet: sheet(id), level: group.level, size: 100 }))
    if (!a || !b) throw new Error(`group ${group.id} is a pair`)
    let count = 0
    for (const tamerId of group.tamers) {
      for (const allies of [[a, b] as const, [b, a] as const]) {
        for (const skillOrder of [[1, 2] as const, [2, 1] as const]) {
          const passive = world.tamers[tamerId]?.passive
          const log = simulateBattle({
            mode: 'boss',
            allies,
            enemies: [goblimon, impmon],
            skillOrder,
            startEnergy: setup.energy,
            enemySkillOrder: setup.skillOrder,
            ...(passive ? { tamer: passive } : {}),
          })
          if (log.outcome === 'victory') count += 1
        }
      }
    }
    return [group.id, count] as const
  })

  expect(Object.fromEntries(wins)).toEqual({ adventure: 8, adventure02: 7, tamers: 6, light: 4 })
})

test('every species, map, Tamer, group and chip has a name', () => {
  for (const id of Object.keys(world.species)) expect(texts.species[id], id).toBeTruthy()
  for (const { id } of world.maps) expect(texts.maps[id], id).toBeTruthy()
  for (const id of Object.keys(world.tamers)) expect(texts.tamers[id], id).toBeTruthy()
  for (const { id } of world.starterGroups) expect(texts.starterGroups[id], id).toBeTruthy()
  for (const id of world.chips) expect(texts.chips[id], id).toBeTruthy()
})
