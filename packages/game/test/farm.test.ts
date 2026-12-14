import { expect, test } from 'vitest'
import { maxHp, nextFarmBattle, serverDay, settleFarm, type World } from '../src'
import { alphaExperiencePerEnemy, bitsPerEnemy, experiencePerEnemy } from '../src/balance'
import { createRandom } from '../src/random'
import { agumon } from './fixtures'
import { digimon, farm, potions, testWorld } from './world'

// A level-50 Agumon (362 HP, twice its VIT) fells a level-1 Gabumon with its first basic, at 2 s,
// after taking one hit of 19. With 2 s of rest (Digi-C11), battles end at 2, 6, 10 s…

test('battles that ended since the last settlement pay DNA, bits and experience', () => {
  const { farm: after, ...report } = settleFarm({
    farm: farm(),
    now: 9000,
    world: testWorld,
    seed: 'farm-1',
  })

  // Two battles ended (2 s and 6 s); the third, from 8 s, has not finished.
  expect(report).toEqual({
    victories: 2,
    bossVictories: 0,
    bossDefeats: 0,
    defeated: false,
    bits: expect.any(Number),
    dna: expect.any(Object),
    chips: {},
    protections: 0,
    potionsUsed: 0,
    offlineMs: 0,
    eggs: [],
  })
  expect(after).toMatchObject({
    nextBattleAt: 8000,
    battleIndex: 2,
    lastSettledAt: 9000,
    status: 'farming',
    // XP-Alpha of a level-1 enemy, 17.8 / 2.7 = 6.6, for the Digimon, and its XP-B, (4 + 84 +
    // 446) / 30 = 17.8, for the Tamer and the account (XP10; provisional, DEV-47).
    team: [{ digimon: { level: 50, xp: 13.2 }, hp: 362 - 38 }],
    tamer: { level: 1, xp: 35.6 },
    account: { level: 1, xp: 35.6 },
  })
  // ECO33: 8 to 11 bits for each level-1 enemy.
  expect(report.bits).toBeGreaterThanOrEqual(16)
  expect(report.bits).toBeLessThanOrEqual(22)
})

test('bits per enemy are drawn evenly between the two lines of its level', () => {
  // ECO33: from 8 + ⌈942(N − 1)/199⌉ to 11 + ⌊1039(N − 1)/199⌋, so 8 to 11 at level 1 and 950 to
  // 1,050 at level 200.
  const draws = (level: number) => {
    const seen = new Set<number>()
    for (let draw = 0; draw < 400; draw++) seen.add(bitsPerEnemy(level, createRandom(`b${draw}`)))
    return [...seen].sort((a, b) => a - b)
  }

  expect(draws(1)).toEqual([8, 9, 10, 11])
  expect(Math.min(...draws(200))).toBe(950)
  expect(Math.max(...draws(200))).toBe(1050)
})

test('experience per enemy follows the XP-B of its level, with two decimals', () => {
  // XP10: x(N) = (4N² + 84N + 446) / 30.
  expect(experiencePerEnemy(1)).toBe(17.8)
  expect(experiencePerEnemy(5)).toBe(32.2)
  expect(experiencePerEnemy(25)).toBe(168.2)
  // Fractions past the second decimal go up (BAL3).
  expect(experiencePerEnemy(3)).toBe(24.47)
})

test('a Digimon earns the XP-Alpha of the enemy level, with two decimals rounded up', () => {
  // XP10 and Formulas §5: x(M) / (2.7 + 8.9 · max(0, (M − 5)/95)).
  expect(alphaExperiencePerEnemy(1)).toBe(6.6)
  expect(alphaExperiencePerEnemy(3)).toBe(9.07)
  expect(alphaExperiencePerEnemy(5)).toBe(11.93)
  expect(alphaExperiencePerEnemy(6)).toBe(13.06)
  expect(alphaExperiencePerEnemy(25)).toBe(36.78)
  expect(alphaExperiencePerEnemy(100)).toBe(140.37)
})

test('the Tamer and the account earn the reward once, whatever the team size', () => {
  // XP9: x for each eligible Digimon, and the same x once for the active Tamer and the account.
  const { farm: after } = settleFarm({
    farm: farm({
      team: [
        { digimon: digimon('agumon', 50), hp: 362 },
        { digimon: digimon('agumon', 50), hp: 362 },
      ],
    }),
    now: 9000,
    world: testWorld,
    seed: 'farm-1',
  })

  // Two victories: 6.6 XP-Alpha for each Digimon, 17.8 XP-B for the Tamer and the account.
  expect(after.team.map((member) => member.digimon.xp)).toEqual([13.2, 13.2])
  expect(after.tamer.xp).toBe(35.6)
  expect(after.account.xp).toBe(35.6)
})

test('settling in steps gives the same result as settling once', () => {
  const once = settleFarm({ farm: farm(), now: 61_000, world: testWorld, seed: 'farm-1' })
  const first = settleFarm({ farm: farm(), now: 23_500, world: testWorld, seed: 'farm-1' })
  const second = settleFarm({ farm: first.farm, now: 61_000, world: testWorld, seed: 'farm-1' })

  expect(second.farm).toEqual(once.farm)
  expect(first.victories + second.victories).toBe(once.victories)
})

test('a level up keeps the share of HP the Digimon had, rounded up (VIT1)', () => {
  // 5 XP short of level 51, Agumon wins its first battle with 343 of 362 HP.
  const { farm: after } = settleFarm({
    farm: farm({ team: [{ digimon: digimon('agumon', 50, { xp: 34_805 }), hp: 362 }] }),
    now: 2000,
    world: testWorld,
    seed: 'farm-1',
  })

  const full = maxHp({ sheet: agumon, level: 51, size: 100 })
  expect(full).toBeGreaterThan(362)
  expect(after.team[0]?.digimon.level).toBe(51)
  expect(after.team[0]?.hp).toBe(Math.ceil((full * 343) / 362))
})

test('a potion is used between battles once HP falls under the threshold', () => {
  // After its first battle Agumon has 171 of 362 HP, under 50%; a Small HP Potion heals 100
  // (ECO37).
  const { farm: after, potionsUsed } = settleFarm({
    farm: farm({
      team: [{ digimon: digimon('agumon', 50), hp: 190 }],
      potions: potions({ small: 5 }),
    }),
    now: 2000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(potionsUsed).toBe(1)
  expect(after.potions.small).toBe(4)
  expect(after.team[0]?.hp).toBe(271)
})

test('a Digimon drinks at once until it reaches the threshold, and the rest stays 2 s', () => {
  // ECO10 and Digi-C11: instant potions, no time added per unit. A level-100 Agumon of size 180
  // (1,204 HP) at 100 HP needs more than ten Small potions to pass 95%, so it drinks the whole
  // stock.
  const { farm: after, potionsUsed } = settleFarm({
    farm: farm({
      team: [{ digimon: digimon('agumon', 100, { size: 180 }), hp: 100 }],
      potions: potions({ small: 10 }),
      potionThreshold: 0.95,
    }),
    now: 3000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(potionsUsed).toBe(10)
  expect(after.potions.small).toBe(0)
  expect(after.nextBattleAt).toBe(2000 + 2000)
})

test('the largest potion left goes first, even when a smaller one would waste less', () => {
  // ECO10: Ultimate, Superior, Large, Medium, then Small. A level-50 Agumon at 171 of 362 HP drinks
  // one Large (800) and is full, the Small ones untouched.
  const { farm: after } = settleFarm({
    farm: farm({
      team: [{ digimon: digimon('agumon', 50), hp: 190 }],
      potions: potions({ small: 5, large: 2 }),
      potionThreshold: 1,
    }),
    now: 2000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(after.potions).toEqual(potions({ small: 5, large: 1 }))
  expect(after.team[0]?.hp).toBe(362)
})

test('in slot order, each Digimon reaches the threshold before the next one drinks', () => {
  // ECO10: the front one, which took the hits, drinks the short stock alone.
  const { farm: after } = settleFarm({
    farm: farm({
      team: [
        { digimon: digimon('agumon', 100), hp: 100 },
        { digimon: digimon('agumon', 100), hp: 100 },
      ],
      potions: potions({ small: 3 }),
      potionThreshold: 0.9,
    }),
    now: 2500,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(after.team[1]?.hp).toBe(100)
  expect(after.potions.small).toBe(0)
})

test('with the automatic potion off, nobody drinks', () => {
  const { potionsUsed } = settleFarm({
    farm: farm({ potions: potions({ small: 5 }), autoPotion: false }),
    now: 13_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(potionsUsed).toBe(0)
})

test('an impasse earns nothing and the farm goes on to the next battle', () => {
  // Two walls with no ATK never finish each other: the battle stops at the 120 s cap.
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
        boss: null,
        unlock: { accountLevel: 1 },
      },
    ],
  }
  const { farm: after, ...report } = settleFarm({
    farm: farm({ map: 'stalemate', team: [{ digimon: digimon('wall', 1), hp: 100 }] }),
    now: 130_000,
    world,
    seed: 'farm-1',
  })

  expect(report).toMatchObject({ victories: 0, defeated: false, bits: 0, dna: {} })
  expect(after).toMatchObject({ status: 'farming', battleIndex: 1, nextBattleAt: 122_000 })
})

test('a Digimon that falls earns its battle and is back with full HP for the next one', () => {
  // BAL2: whoever started the battle alive earns it. The responsible's decision (2026-12-05): a
  // fallen member revives with full HP once its team wins or ties.
  const { farm: after } = settleFarm({
    farm: farm({
      team: [
        { digimon: digimon('agumon', 1), hp: 1 },
        { digimon: digimon('agumon', 50), hp: 362 },
      ],
    }),
    now: 9000,
    world: testWorld,
    seed: 'farm-1',
  })

  // It fell in the first battle and fought the second too.
  expect(after.team[0]?.hp).toBeGreaterThan(0)
  expect(after.team[0]).toMatchObject({ digimon: { xp: 13.2 } })
  expect(after.team[1]).toMatchObject({ digimon: { xp: 13.2 } })
})

test('a fallen Digimon revives with full HP between battles, before any potion', () => {
  const start = farm({
    team: [
      { digimon: digimon('agumon', 1), hp: 1 },
      { digimon: digimon('agumon', 50), hp: 362 },
    ],
  })
  const first = nextFarmBattle({ farm: start, world: testWorld, seed: 'farm-1' })
  if (!first) throw new Error('no battle')
  const { farm: after, ...report } = settleFarm({
    farm: start,
    now: first.startsAt + first.log.endMs + 1,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(first.log.end.allies[0]).toBe(0)
  expect(report.potionsUsed).toBe(0)
  expect(after.team[0]?.hp).toBe(maxHp({ sheet: agumon, level: 1, size: 100 }))
})

test('when the whole team falls, it goes back to the Hub healed and the farm stops', () => {
  const { farm: after, ...report } = settleFarm({
    farm: farm({ map: 'arena', team: [{ digimon: digimon('agumon', 1), hp: 130 }] }),
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(report).toMatchObject({ victories: 0, defeated: true, dna: {}, bits: 0 })
  expect(after.status).toBe('stopped')
  expect(after.team[0]?.hp).toBe(130)
})

test('a stopped farm yields nothing', () => {
  const stopped = farm({ status: 'stopped' })
  const result = settleFarm({ farm: stopped, now: 60_000, world: testWorld, seed: 'farm-1' })

  expect(result.victories).toBe(0)
  expect(result.farm).toEqual({ ...stopped, lastSettledAt: 60_000 })
})

// A level-200 Agumon wins every battle in 2 s and drinks a Superior potion now and then; each
// cycle takes 4 s (2 s of battle, 2 s of rest), so an hour holds 900 battles.
const strong = () =>
  farm({
    team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
    potions: potions({ superior: 1_000 }),
  })
const hours = 3_600_000
const dayStart = 3 * hours // provisional (DEV-40): the server day turns at 0 h in Brasília

test('offline battles pay half and spend the offline quota', () => {
  // PROG13: half of XP, bits and DNA; the halves add up inside the settlement.
  const online = settleFarm({ farm: strong(), now: hours, world: testWorld, seed: 'farm-1' })
  const offline = settleFarm({
    farm: { ...strong(), onlineUntil: 0 },
    now: hours,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(online).toMatchObject({ victories: 900, offlineMs: 0 })
  expect(online.bits).toBeGreaterThanOrEqual(900 * 8)
  expect(online.bits).toBeLessThanOrEqual(900 * 11)
  expect(offline).toMatchObject({ victories: 900, bits: Math.floor(online.bits / 2) })
  expect(offline.offlineMs).toBe(hours)
  // Each victory drops 1, 2 or 3 DNA at 60/30/10% (ECO34): about 1,350 an hour, half offline.
  const found = online.dna.gabumon ?? 0
  expect(found).toBeGreaterThan(1260)
  expect(found).toBeLessThan(1440)
  expect(offline.dna.gabumon).toBe(Math.floor(found / 2))
  // At level 100 it all goes to the reserve: 900 × 6.6 online, and half of it offline (XP5).
  expect(online.farm.team[0]?.digimon).toMatchObject({ level: 100, xp: 0, reserve: 5940 })
  expect(offline.farm.team[0]?.digimon).toMatchObject({ level: 100, xp: 0, reserve: 2970 })
  expect(offline.farm.offline).toEqual({ day: serverDay(0), usedMs: hours })
})

test('after six offline hours the farm waits, and the time past the quota is lost', () => {
  // PROG14: 6 h a day. From 0 h of a server day, the farm runs 6 h and waits; the player is back
  // at 10 h, and the next battle starts then.
  const start = { ...strong(), onlineUntil: 0, nextBattleAt: dayStart, lastSettledAt: dayStart }
  const {
    farm: after,
    victories,
    offlineMs,
  } = settleFarm({
    farm: start,
    now: dayStart + 10 * hours,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(victories).toBe(6 * 900)
  expect(offlineMs).toBe(6 * hours)
  expect(after.nextBattleAt).toBe(dayStart + 10 * hours)
})

test('a new server day brings a new quota, without carrying the unused one', () => {
  // PROG18: 6 h on the first day, then 6 h more from the turn of the next day.
  const start = { ...strong(), onlineUntil: 0, nextBattleAt: dayStart, lastSettledAt: dayStart }
  const { victories, farm: after } = settleFarm({
    farm: start,
    now: dayStart + 30 * hours,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(victories).toBe(12 * 900)
  expect(after.offline).toEqual({ day: serverDay(dayStart) + 1, usedMs: 6 * hours })
})

test('a return after many days counts only the last three days of quota', () => {
  // Provisional (DEV-40): one settlement simulates at most three server days, so a long absence
  // never holds the request for long.
  const start = { ...strong(), onlineUntil: 0, nextBattleAt: dayStart, lastSettledAt: dayStart }
  const { victories } = settleFarm({
    farm: start,
    now: dayStart + 10 * 24 * hours,
    world: testWorld,
    seed: 'farm-1',
  })

  expect(victories).toBe(3 * 6 * 900)
})

test('the resource map drops chips and protections instead of DNA', () => {
  const { dna, chips, protections } = settleFarm({
    farm: { ...strong(), map: 'cave' },
    now: 3_600_000,
    world: testWorld,
    seed: 'farm-1',
  })

  // 900 battles in an hour of the Rookie cave: a chip in 15% of them, about 135, and a protection in
  // 0.3%, about 3 (the rates of ECO35 and ECO36 the responsible keeps, DEV-37).
  const chipCount = Object.values(chips).reduce((sum, count) => sum + count, 0)
  expect(dna).toEqual({})
  expect(Object.keys(chips).every((chip) => testWorld.chips.includes(chip))).toBe(true)
  expect(chipCount).toBeGreaterThan(100)
  expect(chipCount).toBeLessThan(170)
  expect(protections).toBeLessThan(8)
})

test('the next farm battle is the one the settlement will apply', () => {
  const start = farm()
  const next = nextFarmBattle({ farm: start, world: testWorld, seed: 'farm-1' })

  expect(next).toMatchObject({
    startsAt: 0,
    index: 0,
    enemies: [{ species: 'gabumon', level: 1, size: 100 }],
    log: { outcome: 'victory', endMs: 2000 },
  })
  const settled = settleFarm({ farm: start, now: 2000, world: testWorld, seed: 'farm-1' })
  expect(settled.farm.team[0]?.hp).toBe(next?.log.end.allies[0])
})

test('a stopped farm has no next battle', () => {
  expect(
    nextFarmBattle({ farm: farm({ status: 'stopped' }), world: testWorld, seed: 'farm-1' }),
  ).toBeNull()
})

test('a map with encounter weights meets one to three distinct enemies, more after the first hatch', () => {
  // PVE6 and PVE14: 80/20/0% before the account's first hatch, 35/50/15% after.
  const world: World = {
    ...testWorld,
    species: {
      ...testWorld.species,
      target: { ...agumon, line: 'target', state: 'approved' },
    },
    maps: [
      {
        id: 'woods',
        enemies: ['agumon', 'gabumon', 'target'],
        levels: { min: 1, max: 5 },
        reward: 'dna',
        stage: 'rookie',
        boss: null,
        encounters: { beforeHatch: [80, 20, 0], afterHatch: [35, 50, 15] },
        unlock: { accountLevel: 1 },
      },
    ],
  }
  const sizes = (firstHatchAt: number | null) => {
    const counts = [0, 0, 0]
    for (let battleIndex = 0; battleIndex < 400; battleIndex++) {
      const next = nextFarmBattle({
        farm: farm({
          map: 'woods',
          team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
          battleIndex,
          firstHatchAt,
        }),
        world,
        seed: 'farm-1',
      })
      const species = next?.enemies.map((enemy) => enemy.species) ?? []
      expect(new Set(species).size).toBe(species.length)
      counts[species.length - 1] = (counts[species.length - 1] ?? 0) + 1
    }
    return counts
  }

  const [one = 0, two = 0, three = 0] = sizes(null)
  expect(three).toBe(0)
  expect(two).toBeGreaterThan(50)
  expect(two).toBeLessThan(110)
  expect(one).toBe(400 - two)
  const [, twoAfter = 0, threeAfter = 0] = sizes(0)
  expect(twoAfter).toBeGreaterThan(160)
  expect(threeAfter).toBeGreaterThan(35)
  expect(threeAfter).toBeLessThan(90)
})

test('every enemy of a common encounter shares one level drawn from the map range', () => {
  // PVE20: one level per encounter, drawn evenly from the map's range, the same for all.
  const world: World = {
    ...testWorld,
    species: {
      ...testWorld.species,
      target: { ...agumon, line: 'target', state: 'approved' },
    },
    maps: [
      {
        id: 'peaks',
        enemies: ['agumon', 'gabumon', 'target'],
        levels: { min: 10, max: 15 },
        reward: 'dna',
        stage: 'rookie',
        boss: null,
        encounters: { beforeHatch: [0, 2, 1], afterHatch: [0, 2, 1] },
        unlock: { accountLevel: 10 },
      },
    ],
  }
  const levels = new Set<number>()
  for (let battleIndex = 0; battleIndex < 200; battleIndex++) {
    const next = nextFarmBattle({
      farm: farm({
        map: 'peaks',
        team: [{ digimon: digimon('agumon', 100), hp: 10_000 }],
        battleIndex,
      }),
      world,
      seed: 'farm-1',
    })
    const enemies = next?.enemies ?? []
    // PVE6: two or three enemies on Maps 2 and 3, never one.
    expect(enemies.length).toBeGreaterThanOrEqual(2)
    expect(new Set(enemies.map((enemy) => enemy.level)).size).toBe(1)
    for (const enemy of enemies) levels.add(enemy.level)
  }
  expect([...levels].sort((a, b) => a - b)).toEqual([10, 11, 12, 13, 14, 15])
})
