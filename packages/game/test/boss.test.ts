import { expect, test } from 'vitest'
import {
  bossBattleIndex,
  type Farm,
  maxHp,
  nextFarmBattle,
  type Sheet,
  settleFarm,
  simulateBattle,
  type World,
} from '../src'
import { agumon, fighter, gabumon, quiet, virusTarget } from './fixtures'
import { digimon, farm, testWorld } from './world'

// The lair boss is a level-5 Agumon: G(5) = 1.08^1.5 = 1.1224, so one enemy of its level is worth
// round(11.2) = 11 experience and round(5.6) = 6 bits (provisional, ECO33 pending).

const CYCLE = 10 * 60_000

// A farm whose boss clock has run a full cycle (HUNT5), and a seed whose 66% roll hits on it.
function due(overrides: Partial<Farm>, world: World = testWorld) {
  const map = overrides.map ?? 'lair'
  const start = farm({ map, bossClocks: { [map]: CYCLE }, ...overrides })
  const seed = Array.from({ length: 20 }, (_, index) => `farm-${index}`).find(
    (each) => nextFarmBattle({ farm: start, world, seed: each })?.mode === 'boss',
  )
  if (!seed) throw new Error('no seed brings the boss')
  return { start, seed }
}

test('the boss shows up after a full cycle, with the energy bar, skills and the HP of the farm', () => {
  const { start, seed } = due({
    team: [
      { digimon: digimon('agumon', 1), hp: 0 },
      { digimon: digimon('agumon', 30), hp: 100 },
    ],
  })
  const next = nextFarmBattle({ farm: start, world: testWorld, seed })

  expect(next).toMatchObject({
    mode: 'boss',
    enemies: [{ species: 'agumon', level: 5, size: 100 }],
  })
  // A member at 0 HP stays out; the other enters with what it had left.
  expect(next?.log.start.allies).toEqual([{ maxHp: 258, hp: 100 }])
  expect(next?.log.events.some((event) => event.kind === 'energy')).toBe(true)
})

test('bossBattleIndex finds the first battle from a given one whose roll brings the boss', () => {
  // The admin's "boss now" moves the farm there instead of waiting for the 66% roll.
  const start = farm({ map: 'lair', bossClocks: { lair: CYCLE } })
  for (const seed of ['farm-1', 'farm-2', 'farm-3', 'farm-4']) {
    const index = bossBattleIndex(seed, 3)
    expect(index).toBeGreaterThanOrEqual(3)
    const at = (battleIndex: number) =>
      nextFarmBattle({ farm: { ...start, battleIndex }, world: testWorld, seed })?.mode
    expect(at(index)).toBe('boss')
    for (let earlier = 3; earlier < index; earlier++) expect(at(earlier)).toBe('farm')
  }
})

test('before a full cycle of farm time there is no roll for the boss', () => {
  const almost = farm({ map: 'lair', bossClocks: { lair: CYCLE - 1 } })
  for (const seed of ['farm-1', 'farm-2', 'farm-3']) {
    expect(nextFarmBattle({ farm: almost, world: testWorld, seed })?.mode).toBe('farm')
  }
})

test('beating a farm boss pays 5 DNA, five times the bits and three times the experience', () => {
  // HUNT2 and HUNT3: no chip nor protection (HUNT4).
  const { start, seed } = due({})
  const boss = nextFarmBattle({ farm: start, world: testWorld, seed })
  if (!boss) throw new Error('expected the boss')

  const { farm: after, ...report } = settleFarm({
    farm: start,
    now: boss.log.endMs,
    world: testWorld,
    seed,
  })

  expect(boss.log.outcome).toBe('victory')
  expect(report).toMatchObject({
    victories: 0,
    bossVictories: 1,
    defeated: false,
    dna: { agumon: 5 },
    chips: {},
    protections: 0,
  })
  expect(after).toMatchObject({
    status: 'farming',
    battleIndex: 1,
    nextBattleAt: boss.log.endMs + 3000,
    bossClocks: {},
    // Three times the XP-B of level 5, 32.2 (HUNT3, XP10).
    team: [{ digimon: { level: 50, xp: 96.6 }, hp: boss.log.end.allies[0] }],
    tamer: { level: 1, xp: 96.6 },
    account: { level: 1, xp: 96.6 },
  })
  // Five times one level-5 draw of 27 to 31 bits (HUNT3, ECO33).
  expect(report.bits % 5).toBe(0)
  expect(report.bits).toBeGreaterThanOrEqual(135)
  expect(report.bits).toBeLessThanOrEqual(155)
  // A new cycle starts after the boss, and the next battle is a common one.
  expect(nextFarmBattle({ farm: after, world: testWorld, seed })?.mode).toBe('farm')
})

test('a missed roll starts a new cycle that counts the battle it rolled on', () => {
  const start = farm({ map: 'lair', bossClocks: { lair: CYCLE } })
  const seed = Array.from({ length: 20 }, (_, index) => `farm-${index}`).find(
    (each) => nextFarmBattle({ farm: start, world: testWorld, seed: each })?.mode === 'farm',
  )
  if (!seed) throw new Error('every seed brings the boss')

  const { farm: after } = settleFarm({ farm: start, now: 2000, world: testWorld, seed })

  expect(after).toMatchObject({ battleIndex: 1, nextBattleAt: 5000, bossClocks: { lair: 5000 } })
})

// A Hunt with the arena's level-50 boss, to show that B7 holds for both kinds of boss.
const huntWorld: World = {
  ...testWorld,
  maps: [
    ...testWorld.maps,
    {
      id: 'pit',
      enemies: ['gabumon'],
      levels: { min: 10, max: 10 },
      reward: 'items',
      stage: 'rookie',
      boss: [{ species: 'agumon', level: 50, size: 100 }],
      unlock: { afterBossOf: null, tamerLevel: 1 },
    },
  ],
}

test.each([
  ['a farm boss', 'arena'],
  ['a Hunt boss', 'pit'],
])('losing to %s keeps the team on the map, healed, and the cycle starts over', (_, map) => {
  // B7, with the B7.1 package provisional (DEV-31): the whole team back at full HP, the fallen
  // included, and the farm goes on after the normal rest. The boss is a level-50 Agumon.
  const { start, seed } = due(
    {
      map,
      team: [
        { digimon: digimon('agumon', 1), hp: 60 },
        { digimon: digimon('gabumon', 1), hp: 0 },
      ],
    },
    huntWorld,
  )
  const boss = nextFarmBattle({ farm: start, world: huntWorld, seed })
  if (!boss) throw new Error('expected the boss')
  const endsAt = boss.log.endMs

  const { farm: after, ...report } = settleFarm({
    farm: start,
    now: endsAt + 3000,
    world: huntWorld,
    seed,
  })

  expect(boss.log.outcome).toBe('defeat')
  expect(report).toMatchObject({
    bossVictories: 0,
    bossDefeats: 1,
    defeated: false,
    bits: 0,
    dna: {},
  })
  expect(after).toMatchObject({
    map,
    status: 'farming',
    leftAt: null,
    battleIndex: 1,
    nextBattleAt: endsAt + 3000,
    bossClocks: {},
    team: [
      { hp: maxHp({ sheet: agumon, level: 1, size: 100 }) },
      { hp: maxHp({ sheet: gabumon, level: 1, size: 100 }) },
    ],
  })
  // The next battle is a common one: the boss waits a whole new cycle.
  expect(nextFarmBattle({ farm: after, world: huntWorld, seed })?.mode).toBe('farm')
})

test('an impasse with the boss earns nothing and the farm goes on', () => {
  // Two walls with no ATK nor SKI never finish each other: the battle stops at the 120 s cap.
  const wall = { ...agumon, distribution: { vit: 0.5, atk: 0, ski: 0, def: 0.5 } }
  const world: World = {
    ...testWorld,
    species: { ...testWorld.species, wall: { ...wall, line: 'wall', state: 'approved' } },
    maps: [
      {
        id: 'stalemate',
        enemies: ['wall'],
        levels: { min: 1, max: 1 },
        reward: 'dna',
        stage: 'rookie',
        boss: [{ species: 'wall', level: 1, size: 100 }],
        unlock: { afterBossOf: null, tamerLevel: 1 },
      },
    ],
  }
  const { start, seed } = due(
    { map: 'stalemate', team: [{ digimon: digimon('wall', 1), hp: 100 }] },
    world,
  )
  const { farm: after, ...report } = settleFarm({ farm: start, now: 125_000, world, seed })

  expect(report).toMatchObject({ bossVictories: 0, defeated: false, bits: 0, dna: {} })
  expect(after).toMatchObject({
    status: 'farming',
    battleIndex: 1,
    nextBattleAt: 123_000,
    bossClocks: {},
  })
})

test('the skills of the boss fight run in the chosen order, skipping the fallen', () => {
  // Quiet allies and an inert boss, so that only the order of the skills changes the battle.
  const approved = (sheet: Sheet, line: string) => ({ ...sheet, line, state: 'approved' as const })
  const world: World = {
    ...testWorld,
    species: {
      ...testWorld.species,
      quietAgumon: approved(quiet(agumon), 'agumon'),
      quietGabumon: approved(quiet(gabumon), 'gabumon'),
      target: approved(virusTarget, 'target'),
    },
    maps: [
      {
        id: 'den',
        enemies: ['gabumon'],
        levels: { min: 1, max: 1 },
        reward: 'dna',
        stage: 'rookie',
        boss: [{ species: 'target', level: 1, size: 100 }],
        unlock: { afterBossOf: null, tamerLevel: 1 },
      },
    ],
  }
  const hp = (sheet: Sheet) => maxHp({ sheet, level: 1, size: 100 })
  const { start, seed } = due(
    {
      map: 'den',
      team: [
        { digimon: digimon('agumon', 1), hp: 0 },
        { digimon: digimon('quietGabumon', 1), hp: hp(gabumon) },
        { digimon: digimon('quietAgumon', 1), hp: hp(agumon) },
      ],
      skillOrder: [3, 1, 2],
    },
    world,
  )
  const next = nextFarmBattle({ farm: start, world, seed })
  const fight = (skillOrder: readonly (1 | 2 | 3)[]) =>
    simulateBattle({
      mode: 'boss',
      allies: [fighter(quiet(gabumon)), fighter(quiet(agumon))],
      enemies: [fighter(virusTarget)],
      tamer: { kind: 'atk', bonus: 0.1 },
      skillOrder,
      // Every boss fight starts both bars at 60 (B6).
      startEnergy: 600,
    })

  // Agumon, third in the team and second on the field, goes first.
  expect(next?.log).toEqual(fight([2, 1]))
  expect(next?.log).not.toEqual(fight([1, 2]))
})

test('settling in steps meets the same bosses as settling once', () => {
  const start = farm({
    map: 'lair',
    team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
    potion: { kind: 'superior', stock: 1_000 },
  })
  const hours = 3_600_000
  const once = settleFarm({ farm: start, now: 2 * hours, world: testWorld, seed: 'farm-1' })
  const first = settleFarm({ farm: start, now: 0.7 * hours, world: testWorld, seed: 'farm-1' })
  const second = settleFarm({ farm: first.farm, now: 2 * hours, world: testWorld, seed: 'farm-1' })

  expect(second.farm).toEqual(once.farm)
  expect(first.bossVictories + second.bossVictories).toBe(once.bossVictories)
})

test('offline the boss never shows up, and the clock starts over', () => {
  // PROG12 and HUNT6: no boss offline, and time away resets the cycle.
  const start = farm({
    map: 'lair',
    team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
    potion: { kind: 'superior', stock: 1_000 },
    bossClocks: { lair: CYCLE },
    onlineUntil: 0,
  })
  const away = settleFarm({ farm: start, now: 3_600_000, world: testWorld, seed: 'farm-1' })

  expect(away.bossVictories).toBe(0)
  expect(away.victories).toBe(720)
  expect(away.farm.bossClocks).toEqual({})
})

test('time away resets the clock even when the offline quota of the day is spent', () => {
  const start = farm({
    map: 'lair',
    bossClocks: { lair: CYCLE - 1 },
    onlineUntil: 0,
    // The server day turns at 3 h UTC, so the first hour of the epoch is still day -1.
    offline: { day: -1, usedMs: 6 * 3_600_000 },
  })
  const away = settleFarm({ farm: start, now: 3_600_000, world: testWorld, seed: 'farm-1' })

  expect(away.victories).toBe(0)
  expect(away.farm.bossClocks).toEqual({})
})

test('two bosses fight together in a Hunt, and each pays as ten enemies', () => {
  // GDD 12.48: the Hunt brings two enemies, each at 130%; its rewards are provisional (HUNT4).
  const world: World = {
    ...testWorld,
    maps: [
      {
        id: 'challenge',
        enemies: ['gabumon'],
        levels: { min: 1, max: 1 },
        reward: 'items',
        stage: 'rookie',
        boss: [
          { species: 'agumon', level: 5, size: 130 },
          { species: 'gabumon', level: 5, size: 130 },
        ],
        unlock: { afterBossOf: null, tamerLevel: 1 },
      },
    ],
  }
  const { start, seed } = due(
    { map: 'challenge', team: [{ digimon: digimon('agumon', 200), hp: 10_000 }] },
    world,
  )
  const next = nextFarmBattle({ farm: start, world, seed })

  expect(next?.mode).toBe('boss')
  expect(next?.enemies).toEqual([
    { species: 'agumon', level: 5, size: 130 },
    { species: 'gabumon', level: 5, size: 130 },
  ])
  expect(next?.log.start.enemies).toHaveLength(2)
  const settled = settleFarm({ farm: start, now: next?.log.endMs ?? 0, world, seed })
  // Ten enemies' worth for each boss: 2 × 10 × a level-5 draw of 27 to 31 bits.
  expect(settled).toMatchObject({ bossVictories: 1 })
  expect(settled.bits).toBeGreaterThanOrEqual(540)
  expect(settled.bits).toBeLessThanOrEqual(620)
})

test('online, the boss shows up about every 15 minutes and drops no chip', () => {
  // A cycle of 10 min and some battle, on a 66% roll (HUNT5): about 31 bosses in 8 hours.
  const { bossVictories, chips, protections, dna } = settleFarm({
    farm: farm({
      map: 'lair',
      team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
      potion: { kind: 'superior', stock: 1_000 },
    }),
    now: 8 * 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(bossVictories).toBeGreaterThan(20)
  expect(bossVictories).toBeLessThan(45)
  expect(dna.agumon).toBe(5 * bossVictories)
  expect(chips).toEqual({})
  expect(protections).toBe(0)
})

test('a farm boss drops an egg of its line one time in twenty, at +0', () => {
  // HUNT2: 5% per boss, at the universal grade odds. Three days hold about 280 bosses.
  const { bossVictories, eggs } = settleFarm({
    farm: farm({
      map: 'lair',
      team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
      potion: { kind: 'superior', stock: 10_000 },
    }),
    now: 3 * 24 * 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(bossVictories).toBeGreaterThan(200)
  expect(eggs.length).toBeGreaterThan(4)
  expect(eggs.length).toBeLessThan(30)
  expect(eggs.every((egg) => egg.line === 'agumon')).toBe(true)
  expect(eggs.every((egg) => ['D', 'C', 'B', 'A', 'S'].includes(egg.grade))).toBe(true)
})

test('an evolved farm boss pays DNA and eggs of its Rookie line at the usual odds', () => {
  // PVE23: 5 DNA and a 5% egg, as any farm boss. About 280 bosses.
  const world: World = {
    ...testWorld,
    species: {
      ...testWorld.species,
      greymon: { ...agumon, stage: 'champion', line: 'agumon', state: 'approved' },
    },
    maps: testWorld.maps.map((map) =>
      map.id === 'lair' ? { ...map, boss: [{ species: 'greymon', level: 5, size: 100 }] } : map,
    ),
  }
  const { bossVictories, eggs, dna } = settleFarm({
    farm: farm({
      map: 'lair',
      team: [{ digimon: digimon('agumon', 200), hp: 10_000 }],
      potion: { kind: 'superior', stock: 10_000 },
    }),
    now: 3 * 24 * 3_600_000,
    world,
    seed: 'farm-1',
  })

  expect(bossVictories).toBeGreaterThan(200)
  expect(dna.agumon).toBe(5 * bossVictories)
  expect(eggs.length).toBeGreaterThan(6)
  expect(eggs.length).toBeLessThan(34)
  expect(eggs.every((egg) => egg.line === 'agumon')).toBe(true)
})

test('a map without a boss never meets one', () => {
  const { farm: after, bossVictories } = settleFarm({
    farm: farm(),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(bossVictories).toBe(0)
  expect(after.bossClocks).toEqual({})
})

test('each map keeps its own clock: only the map in farm runs, the others wait paused', () => {
  // HUNT6: a clock per map, never shared or carried over.
  const start = farm({ map: 'lair', bossClocks: { arena: CYCLE - 1 } })
  const { farm: after } = settleFarm({ farm: start, now: 2000, world: testWorld, seed: 'farm-1' })

  expect(after.bossClocks).toEqual({ arena: CYCLE - 1, lair: 5000 })
})

test('a defeat pauses the clock, and ten minutes out of combat reset every clock', () => {
  // HUNT6: leaving combat pauses; more than 10 min out of any combat zone, even online, resets.
  const start = farm({
    map: 'arena',
    team: [{ digimon: digimon('agumon', 1), hp: 130 }],
    bossClocks: { arena: 60_000, lair: 120_000 },
  })
  const fallen = settleFarm({ farm: start, now: 60_000, world: testWorld, seed: 'farm-1' })
  expect(fallen.defeated).toBe(true)
  const { leftAt } = fallen.farm
  if (leftAt === null) throw new Error('no leftAt')
  expect(fallen.farm.bossClocks).toEqual({ arena: 60_000, lair: 120_000 })

  const soon = settleFarm({ farm: fallen.farm, now: leftAt + 600_000, world: testWorld, seed: '' })
  expect(soon.farm.bossClocks).toEqual({ arena: 60_000, lair: 120_000 })
  const late = settleFarm({ farm: fallen.farm, now: leftAt + 600_001, world: testWorld, seed: '' })
  expect(late.farm.bossClocks).toEqual({})
})

test('more than a minute without a request resets every clock, even at the Hub', () => {
  // HUNT6: offline for more than 1 min, the brief-disconnection tolerance, resets the progress,
  // although the farm itself stays online a while longer (DEV-17).
  const stopped = farm({
    status: 'stopped',
    leftAt: 0,
    bossClocks: { lair: 60_000 },
    lastSeenAt: 0,
    onlineUntil: 120_000,
  })

  expect(
    settleFarm({ farm: stopped, now: 60_000, world: testWorld, seed: '' }).farm.bossClocks,
  ).toEqual({ lair: 60_000 })
  expect(
    settleFarm({ farm: stopped, now: 60_001, world: testWorld, seed: '' }).farm.bossClocks,
  ).toEqual({})
})
