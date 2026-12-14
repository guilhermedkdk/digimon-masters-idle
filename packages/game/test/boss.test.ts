import { expect, test } from 'vitest'
import {
  bossBattleIndex,
  bossSoon,
  type Farm,
  maxHp,
  nextFarmBattle,
  type Sheet,
  settleFarm,
  simulateBattle,
  type World,
} from '../src'
import { agumon, fighter, gabumon, quiet, virusTarget } from './fixtures'
import { digimon, farm, potions, testWorld } from './world'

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

test('bossSoon brings the boss the natural way, its 66% roll a hit, once the lead runs out', () => {
  // The admin's "boss in 30 s": the clock fills by farming and the roll that ends it hits.
  const lead = 30_000
  for (const seed of ['farm-1', 'farm-2', 'farm-3', 'farm-4', 'farm-5']) {
    const start = farm({ map: 'lair', battleIndex: 7, status: 'stopped', leftAt: 900 })
    const soon = bossSoon({ farm: start, world: testWorld, seed, now: 1_000, leadMs: lead })
    expect(soon).toMatchObject({ status: 'farming', leftAt: null, nextBattleAt: 1_000 })
    expect(soon.bossClocks.lair).toBe(CYCLE - lead)
    expect(soon.battleIndex).toBeGreaterThan(7)

    const {
      bossVictories,
      bossDefeats,
      farm: after,
    } = settleFarm({
      farm: soon,
      now: 1_000 + lead + 2 * 60_000,
      world: testWorld,
      seed,
    })
    expect(bossVictories + bossDefeats).toBe(1)
    // Nothing comes before the lead: every battle until the boss is a common one.
    const boss = nextFarmBattle({ farm: soon, world: testWorld, seed })
    expect(boss?.mode).toBe('farm')
    expect(after.battleIndex).toBeGreaterThan(soon.battleIndex)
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
  })
  expect(after).toMatchObject({
    status: 'farming',
    battleIndex: 1,
    nextBattleAt: boss.log.endMs + 2000,
    bossClocks: {},
    // Three times the XP-Alpha of level 5, 11.93, and three times its XP-B, 32.2, for the Tamer
    // and the account (HUNT3, XP10).
    team: [{ digimon: { level: 50, xp: 35.79 }, hp: boss.log.end.allies[0] }],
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

  expect(after).toMatchObject({ battleIndex: 1, nextBattleAt: 4000, bossClocks: { lair: 4000 } })
})

test('losing to a farm boss sends the team to the Hub, revived and healed, and zeroes its clock', () => {
  // B7.1: the Hub, everyone revived at full HP, a manual return and that boss's clock back to zero;
  // the other maps' clocks wait paused. The boss is a level-50 Agumon.
  const { start, seed } = due({
    map: 'arena',
    team: [
      { digimon: digimon('agumon', 1), hp: 60 },
      { digimon: digimon('gabumon', 1), hp: 0 },
    ],
  })
  const paused = { ...start, bossClocks: { ...start.bossClocks, lair: 60_000 } }
  const boss = nextFarmBattle({ farm: paused, world: testWorld, seed })
  if (!boss) throw new Error('expected the boss')
  const endsAt = boss.log.endMs

  const { farm: after, ...report } = settleFarm({
    farm: paused,
    now: endsAt + 60_000,
    world: testWorld,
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
    map: 'arena',
    status: 'stopped',
    leftAt: endsAt,
    battleIndex: 1,
    bossClocks: { lair: 60_000 },
    team: [
      { hp: maxHp({ sheet: agumon, level: 1, size: 100 }) },
      { hp: maxHp({ sheet: gabumon, level: 1, size: 100 }) },
    ],
  })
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
        ticketChance: 0,
        boss: [{ species: 'wall', level: 1, size: 100 }],
        unlock: { accountLevel: 1 },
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
    nextBattleAt: 122_000,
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
        ticketChance: 0,
        boss: [{ species: 'target', level: 1, size: 100 }],
        unlock: { accountLevel: 1 },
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
    team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
    potions: potions({ superior: 1_000 }),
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
    team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
    potions: potions({ superior: 1_000 }),
    bossClocks: { lair: CYCLE },
    onlineUntil: 0,
  })
  const away = settleFarm({ farm: start, now: 3_600_000, world: testWorld, seed: 'farm-1' })

  expect(away.bossVictories).toBe(0)
  expect(away.victories).toBe(900)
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

test('online, the boss shows up about every 15 minutes', () => {
  // A cycle of 10 min and some battle, on a 66% roll (HUNT5): about 31 bosses in 8 hours.
  const { bossVictories, dna } = settleFarm({
    farm: farm({
      map: 'lair',
      team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
      potions: potions({ superior: 1_000 }),
    }),
    now: 8 * 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(bossVictories).toBeGreaterThan(20)
  expect(bossVictories).toBeLessThan(45)
  expect(dna.agumon).toBe(5 * bossVictories)
})

test('a farm boss victory rolls once for a Hunt ticket, at the chance of its map', () => {
  // HUNT8: one roll per victory of the pair, not per member; the lair has Map 3's 35%. Three days
  // hold about 280 bosses. Common victories give none, and the boss drops no chip (HUNT4).
  const { bossVictories, victories, tickets } = settleFarm({
    farm: farm({
      map: 'lair',
      team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
      potions: potions({ superior: 10_000 }),
    }),
    now: 3 * 24 * 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(victories).toBeGreaterThan(1000)
  expect(tickets / bossVictories).toBeGreaterThan(0.25)
  expect(tickets / bossVictories).toBeLessThan(0.45)
  const common = settleFarm({
    farm: farm({ team: [{ digimon: digimon('agumon', 100), hp: 10_000 }] }),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })
  expect(common.victories).toBeGreaterThan(20)
  expect(common.tickets).toBe(0)
})

test('a farm boss drops an egg of its line one time in twenty, at +0', () => {
  // HUNT2: 5% per boss, at the universal grade odds. Three days hold about 280 bosses.
  const { bossVictories, eggs } = settleFarm({
    farm: farm({
      map: 'lair',
      team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
      potions: potions({ superior: 10_000 }),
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
      team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
      potions: potions({ superior: 10_000 }),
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

  expect(after.bossClocks).toEqual({ arena: CYCLE - 1, lair: 4000 })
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
  // although the farm itself stays online a while longer (DEV-40).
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
