import { expect, test } from 'vitest'
import {
  HUNT_LINK_MS,
  type Hunt,
  maxHp,
  nextHuntBattle,
  openHunts,
  prepareHunt,
  settleHunt,
  type World,
} from '../src'
import { agumon } from './fixtures'
import { digimon, potions, testWorld } from './world'

const full = (species: 'agumon' | 'gabumon', level: number) =>
  maxHp({ sheet: testWorld.species[species] ?? agumon, level, size: 100 })

// An online Hunt of the level-1 pair, entered at instant 0 with ten tickets.
function hunt(overrides: Partial<Hunt> = {}): Hunt {
  const team = overrides.team ?? [{ digimon: digimon('agumon', 50), hp: full('agumon', 50) }]
  return {
    hunt: 'trial',
    team,
    skillOrder: team.map((_, index) => (index + 1) as 1 | 2 | 3),
    tamer: 'tai',
    potions: potions({ superior: 1000 }),
    autoPotion: true,
    potionThreshold: 0.5,
    tickets: 10,
    target: null,
    victories: 0,
    nextBattleAt: 0,
    battleIndex: 0,
    lastSeenAt: Number.POSITIVE_INFINITY,
    ...overrides,
  }
}

const settle = (start: Hunt, now: number, world: World = testWorld) =>
  settleHunt({ hunt: start, now, world, seed: 'hunt-1' })

test('a Hunt is one battle with skills against the fixed pair, both bars at 60', () => {
  // HUNT7: the pair at 120%, energy 60 on both sides (B6), no waves.
  const next = nextHuntBattle({ hunt: hunt(), world: testWorld, seed: 'hunt-1' })

  expect(next).toMatchObject({
    startsAt: 0,
    index: 0,
    enemies: [
      { species: 'agumon', level: 1, size: 120 },
      { species: 'gabumon', level: 1, size: 120 },
    ],
    log: { outcome: 'victory' },
  })
  const energy = next?.log.events.filter((event) => event.kind === 'energy' && event.atMs === 0)
  expect(energy).toEqual([
    { kind: 'energy', atMs: 0, side: 'ally', energy: 600 },
    { kind: 'energy', atMs: 0, side: 'enemy', energy: 600 },
  ])
})

test('each victory spends a ticket and pays chips and maybe a protection, and the next starts 2 s later', () => {
  const start = hunt()
  const next = nextHuntBattle({ hunt: start, world: testWorld, seed: 'hunt-1' })
  if (!next) throw new Error('expected a battle')

  const settled = settle(start, next.log.endMs)

  expect(settled.victories).toBe(1)
  expect(settled.chips).toBeGreaterThanOrEqual(1)
  expect(settled.chips).toBeLessThanOrEqual(5)
  expect([0, 1]).toContain(settled.protections)
  expect(settled.ended).toBeNull()
  expect(settled.hunt).toMatchObject({
    tickets: 9,
    victories: 1,
    battleIndex: 1,
    nextBattleAt: next.log.endMs + 2000,
  })
  // The HP carries over between victories (HUNT10).
  expect(settled.hunt.team[0]?.hp).toBe(next.log.end.allies[0])
})

test('the sequence stops at the target, back at full HP', () => {
  const { hunt: after, ...report } = settle(hunt({ target: 3 }), 600_000)

  expect(report.victories).toBe(3)
  expect(report.ended?.result).toBe('target')
  expect(after).toMatchObject({ victories: 3, tickets: 7 })
  expect(after.team[0]?.hp).toBe(full('agumon', 50))
})

test('with all tickets, the sequence stops when the last one is spent', () => {
  const { hunt: after, ...report } = settle(hunt({ tickets: 2 }), 600_000)

  expect(report.victories).toBe(2)
  expect(report.ended?.result).toBe('tickets')
  expect(after.tickets).toBe(0)
})

test('a defeat ends the sequence, spends no ticket and pays nothing', () => {
  const weak = [{ digimon: digimon('agumon', 1), hp: full('agumon', 1) }] as const
  const { hunt: after, ...report } = settle(hunt({ hunt: 'summit', team: weak }), 600_000)

  expect(report).toMatchObject({ victories: 0, chips: 0, protections: 0 })
  expect(report.ended?.result).toBe('defeat')
  expect(after.tickets).toBe(10)
  // Back to the Hub with everyone revived and healed (HUNT10).
  expect(after.team[0]?.hp).toBe(full('agumon', 1))
})

test('an impasse ends the sequence like a defeat', () => {
  // Two walls with no ATK stop at the 120 s cap (provisional, DEV-05 and DEV-46).
  const wall = { ...agumon, distribution: { vit: 0.5, atk: 0, ski: 0, def: 0.5 } }
  const world: World = {
    ...testWorld,
    species: { ...testWorld.species, wall: { ...wall, line: 'wall', state: 'approved' } },
    hunts: [
      {
        id: 'trial',
        stage: 'rookie',
        affinity: 'vaccine',
        boss: [{ species: 'wall', level: 50, size: 120 }],
        skillOrder: [1],
        unlock: { accountLevel: 15 },
      },
    ],
  }
  const team = [{ digimon: digimon('wall', 50), hp: 10_000 }] as const

  const report = settle(hunt({ team }), 600_000, world)

  expect(report.victories).toBe(0)
  expect(report.ended?.result).toBe('impasse')
})

test('every victory rolls the total of chips, 1 to 5 at 40/30/15/10/5%, and a protection at 33%', () => {
  // HUNT11: the mean is 2.1 chips per victory.
  const report = settle(hunt({ tickets: 600 }), 24 * 3_600_000)

  expect(report.victories).toBe(600)
  expect(report.ended?.result).toBe('tickets')
  expect(report.chips / report.victories).toBeGreaterThan(1.95)
  expect(report.chips / report.victories).toBeLessThan(2.25)
  expect(report.protections / report.victories).toBeGreaterThan(0.27)
  expect(report.protections / report.victories).toBeLessThan(0.39)
})

test('a battle still running is left out and replays the same next time', () => {
  const start = hunt()
  const once = settle(start, 30_000)
  const split = settle(settle(start, 13_000).hunt, 30_000)

  expect(split.hunt).toEqual(once.hunt)
  const first = settle(start, 13_000)
  expect(first.victories + split.victories).toBe(once.victories)
  expect(first.chips + split.chips).toBe(once.chips)
  expect(first.protections + split.protections).toBe(once.protections)
})

test('a disconnection ends the Hunt at the last battle that ended within the link', () => {
  // HUNT10: no tolerance and no offline progress; the battle under way gives nothing.
  const start = hunt({ lastSeenAt: 0 })
  const inTime = settle(hunt(), HUNT_LINK_MS)

  const { hunt: after, ...report } = settle(start, 600_000)

  expect(report.victories).toBe(inTime.victories)
  expect(report.ended).toEqual({ result: 'disconnected', at: HUNT_LINK_MS })
  expect(after.tickets).toBe(10 - inTime.victories)
  expect(after.team[0]?.hp).toBe(full('agumon', 50))
  // A request within the link keeps the Hunt going.
  expect(settle(hunt({ lastSeenAt: 15_000 }), 30_000).ended).toBeNull()
})

test('a member that falls stays out for the rest of the sequence, potions or not', () => {
  // The simulator's convention in HUNT10 (provisional, DEV-46): the front member falls first.
  const team = [
    { digimon: digimon('gabumon', 1), hp: 1 },
    { digimon: digimon('agumon', 50), hp: full('agumon', 50) },
  ] as const
  const start = hunt({ team, potionThreshold: 1 })
  const first = nextHuntBattle({ hunt: start, world: testWorld, seed: 'hunt-1' })
  if (!first) throw new Error('expected a battle')

  const after = settle(start, first.log.endMs).hunt
  const second = nextHuntBattle({ hunt: after, world: testWorld, seed: 'hunt-1' })

  expect(first.log.outcome).toBe('victory')
  expect(after.team[0]?.hp).toBe(0)
  expect(second?.log.start.allies).toHaveLength(1)
})

test('the entry revives the fallen with 1 HP and drinks toward 100% whatever the threshold', () => {
  // HUNT10: the largest potion first, in field order (ECO10); short stock still lets the team in.
  const gabumonFull = full('gabumon', 50)
  const prepared = prepareHunt({
    team: [
      { digimon: digimon('agumon', 50), hp: 0 },
      { digimon: digimon('gabumon', 50), hp: 100 },
    ],
    potions: potions({ large: 1, small: 1 }),
    world: testWorld,
  })

  expect(prepared.team[0]?.hp).toBe(Math.min(full('agumon', 50), 801))
  expect(prepared.team[1]?.hp).toBe(Math.min(gabumonFull, 200))
  expect(prepared.potions).toEqual(potions({}))
  expect(prepared.potionsUsed).toBe(2)
})

test('the Rookie Hunts open at account level 15 and the Champion ones at 60', () => {
  // HUNT9: the account level only.
  expect(openHunts({ hunts: testWorld.hunts, accountLevel: 14 })).toEqual([])
  expect(openHunts({ hunts: testWorld.hunts, accountLevel: 15 })).toEqual(['trial'])
  expect(openHunts({ hunts: testWorld.hunts, accountLevel: 60 })).toEqual(['trial', 'summit'])
})
