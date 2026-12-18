import {
  type AllyTarget,
  BOSS_START_ENERGY,
  type Combatant,
  type Effect,
  type Magnitude,
  simulateBattle,
  type World,
} from '@dmi/game'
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
            bossSetup: { skillOrder: [1, 1] },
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

test("the schema takes Terrier Tornado's two effects as the one exception of H14-A", () => {
  const { terriermon, agumon } = world.species
  if (!terriermon || !agumon) throw new Error('no starters')
  const tornado = terriermon.skill
  const broken: World = {
    ...world,
    species: { ...world.species, agumon: { ...agumon, skill: tornado } },
  }
  const issues = worldSchema.safeParse(broken).error?.issues ?? []

  expect(tornado.effects).toHaveLength(2)
  expect(issues.map((issue) => issue.message)).toEqual(['a rookie skill has one effect'])
})

test('the schema checks a passive: shares, chances and factors in range', () => {
  const { agumon } = world.species
  if (!agumon) throw new Error('no agumon')
  const broken: World = {
    ...world,
    species: {
      ...world.species,
      agumon: {
        ...agumon,
        trait: {
          kind: 'basicDebuff',
          chance: 1.4,
          property: 'def',
          intensity: 0.1,
          durationMs: 4000,
        },
      },
    },
  }

  expect(worldSchema.safeParse(broken).success).toBe(false)
})

test('the 38 migrated forms have the Alpha passives and skills of GDD 1.9', () => {
  // GDD 5.1.2, 5.2.1, 5.3.1, 5.4.1, 5.5.2 and 5.6.1: PAS3, one passive per form; formulas 4.1 to
  // 4.6 for the numbers. The other 26 forms wait for their migration (PAS4).
  const traits = Object.fromEntries(
    Object.entries(world.species).flatMap(([id, each]) => (each.trait ? [[id, each.trait]] : [])),
  )
  expect(traits).toEqual({
    agumon: { kind: 'basicDamageWhileHealthy', share: 0.7, factor: 1.1 },
    gabumon: {
      kind: 'basicDebuff',
      chance: 0.4,
      property: 'def',
      intensity: 0.1,
      durationMs: 4000,
    },
    veemon: { kind: 'damageVsHealthy', share: 0.7, factor: 1.1 },
    wormmon: { kind: 'debuffedAttackerGuard', debuffs: ['basicRate'], factor: 0.92 },
    guilmon: { kind: 'basicDamageWhileWounded', share: 0.5, factor: 1.15 },
    terriermon: { kind: 'basicHeal', every: 3, share: 0.05 },
    patamon: { kind: 'energyWhileAllyWounded', share: 0.5, energy: 190 },
    salamon: { kind: 'shieldedGuard', factor: 0.9 },
    greymon: { kind: 'basicDamageWhileHealthy', share: 0.7, factor: 1.15 },
    garurumon: {
      kind: 'basicDebuff',
      chance: 0.4,
      property: 'def',
      intensity: 0.12,
      durationMs: 4000,
    },
    exveemon: { kind: 'damageVsHealthy', share: 0.7, factor: 1.15 },
    stingmon: { kind: 'debuffedAttackerGuard', debuffs: ['basicRate', 'atk'], factor: 0.92 },
    growlmon: { kind: 'basicDamageByMissingHp', share: 0.5, perMissing: 0.3 },
    gargomon: { kind: 'basicHeal', every: 3, share: 0.06 },
    angemon: { kind: 'energyWhileAllyWounded', share: 0.5, energy: 200 },
    gatomon: { kind: 'shieldedGuard', factor: 0.88 },
    metalgreymon: { kind: 'basicDamageWhileHealthy', share: 0.7, factor: 1.1, basicTaken: 0.9 },
    weregarurumon: {
      kind: 'basicDebuff',
      chance: 0.4,
      property: 'def',
      intensity: 0.15,
      durationMs: 4000,
    },
    paildramon: { kind: 'hasteOnKill', intensity: 0.1, durationMs: 4000 },
    wargrowlmon: {
      kind: 'basicDamageWhileWounded',
      share: 0.5,
      factor: 1.2,
      directTaken: { share: 0.25, factor: 0.9 },
    },
    rapidmon: { kind: 'basicHeal', every: 3, share: 0.06, low: { share: 0.3, heal: 0.1 } },
    magnaangemon: { kind: 'energyWhileAllyWounded', share: 0.5, energy: 210 },
    angewomon: { kind: 'shieldedGuard', factor: 0.85 },
    tentomon: {
      kind: 'basicDebuff',
      chance: 0.3,
      property: 'energyGain',
      intensity: 0.15,
      durationMs: 3000,
    },
    palmon: { kind: 'poisonFeed', share: 0.02 },
    betamon: { kind: 'rhythm', every: 3, factor: 1.3 },
    impmon: { kind: 'basicDamageVsWounded', share: 0.5, factor: 1.2 },
    goblimon: { kind: 'grudge', every: 3, factor: 1.3 },
    kabuterimon: {
      kind: 'basicDebuff',
      chance: 0.4,
      property: 'energyGain',
      intensity: 0.15,
      durationMs: 3000,
    },
    togemon: { kind: 'poisonFeed', share: 0.03 },
    seadramon: { kind: 'focusEnergy', energy: 230 },
    devimon: { kind: 'basicDamageVsWounded', share: 0.5, factor: 1.25 },
    ogremon: { kind: 'grudge', every: 3, factor: 1.4 },
    megakabuterimon: { kind: 'suppressedAttackerGuard', factor: 0.9 },
    lillymon: { kind: 'poisonFeed', share: 0.04 },
    megaseadramon: { kind: 'focusedSkill', basics: 2, factor: 1.15 },
    mephistomon: { kind: 'basicDamageVsWounded', share: 0.5, factor: 1.3 },
    etemon: { kind: 'counter', every: 3, share: 0.4, cooldownMs: 3000 },
  })

  // UT05: the HoT replaces Golden Triangle's damage, never adds to it.
  expect(world.species.rapidmon?.skill.effects).toEqual([
    { kind: 'control', target: 'castingEnemy', durationMs: 1700 },
    { kind: 'hot', target: 'lowestHpAlly', coefficient: 0.15, tickMs: 1000, ticks: 3 },
  ])
  // Poison Ivy, Needle Spray and Temptation are Poison; Night of Fire, Death Claw and Death Cloud
  // are not (M1R02-R, M1C02-R).
  const poisons = Object.entries(world.species).flatMap(([id, each]) =>
    each.skill.effects.some((effect) => effect.kind === 'dot' && effect.poison) ? [id] : [],
  )
  expect(poisons).toEqual(['palmon', 'togemon', 'lillymon'])
  expect(world.species.palmon?.skill.effects).toEqual([
    {
      kind: 'dot',
      target: 'firstEnemy',
      intensity: { base: 0.03302340620941, perSki: 0.00009563006417, cap: 0.1 },
      tickMs: 1000,
      durationMs: 5000,
      poison: true,
    },
  ])

  // CH01 to CH08 (GDD 5.3.1): Greymon, ExVeemon, Angemon and Gatomon keep their skills.
  const linear = (base: number, perSki: number, cap: number, durationMs: number) =>
    ({ scales: 'linear', intensity: { base, perSki, cap }, durationMs }) as const
  expect(world.species.garurumon?.skill.effects).toEqual([
    {
      kind: 'debuff',
      target: 'allEnemies',
      property: 'def',
      magnitude: linear(0.21, 0.00045, 0.6, 5000),
    },
  ])
  expect(world.species.stingmon?.skill.effects).toEqual([
    {
      kind: 'debuff',
      target: 'firstEnemy',
      property: 'atk',
      magnitude: linear(0.18, 0.0004, 0.6, 5000),
    },
  ])
  expect(world.species.growlmon?.skill.effects).toEqual([
    { kind: 'buff', target: 'self', property: 'atk', magnitude: linear(0.15, 0.00065, 0.4, 6000) },
  ])
  expect(world.species.gargomon?.skill.effects).toEqual([
    { kind: 'control', target: 'firstEnemy', durationMs: 1500 },
    { kind: 'hot', target: 'lowestHpAlly', coefficient: 0.15, tickMs: 1000, ticks: 3 },
  ])
  expect(world.species.greymon?.skill.effects).toEqual([
    { kind: 'damage', target: 'allEnemies', coefficient: 1.8 },
  ])

  // TT-A (H14-A), and GC01 to GC03, approved in GDD 1.4 (GDD 5.1.3).
  expect(world.species.terriermon?.skill.effects).toEqual([
    { kind: 'control', target: 'firstEnemy', durationMs: 1200 },
    { kind: 'hot', target: 'lowestHpAlly', coefficient: 0.15, tickMs: 1000, ticks: 3 },
  ])
  expect(world.species.gabumon?.skill.effects).toEqual([
    {
      kind: 'debuff',
      target: 'firstEnemy',
      property: 'def',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.18256, perSki: 0.00065028, cap: 0.6 },
        durationMs: 4500,
      },
    },
  ])
  expect(world.species.wormmon?.skill.effects).toEqual([
    {
      kind: 'debuff',
      target: 'allEnemies',
      property: 'basicRate',
      magnitude: {
        scales: 'linear',
        intensity: { base: 0.18698, perSki: 0.00062988, cap: 0.6 },
        durationMs: 4000,
      },
    },
  ])
  expect(world.species.guilmon?.skill.effects).toEqual([
    {
      kind: 'conversion',
      fraction: { base: 0.29419, perSki: 0.00165759, cap: 0.85 },
      durationMs: 6000,
    },
  ])
})

test('the schema takes the effects of GDD 0.48 to 0.51 and the per-species team limit', () => {
  const { agumon, gabumon, greymon } = world.species
  if (!agumon || !gabumon || !greymon) throw new Error('no starters')
  const valid: World = {
    ...world,
    species: {
      ...world.species,
      // A Rookie's damage keeps one effect with its Fragmentation (H14, D70).
      agumon: {
        ...agumon,
        teamLimit: 2,
        skill: {
          ...agumon.skill,
          effects: [
            {
              kind: 'damage',
              target: 'firstEnemy',
              coefficient: 1.2,
              fragmentation: { intensity: { reference: 0.1, k0: 40 } },
            },
          ],
        },
      },
      // A buff may pass 100% (D93).
      gabumon: {
        ...gabumon,
        skill: {
          ...gabumon.skill,
          effects: [
            {
              kind: 'buff',
              target: 'self',
              property: 'basicRate',
              magnitude: {
                scales: 'duration',
                intensity: 2,
                durationMs: { reference: 8000, k0: 70 },
              },
            },
          ],
        },
      },
      greymon: {
        ...greymon,
        bond: { partner: 'agumon', basicDamageTaken: 0.85 },
        skill: {
          ...greymon.skill,
          effects: [
            {
              kind: 'damage',
              target: 'randomEnemy',
              coefficient: 0.5,
              hits: 4,
              penetration: 0.1,
              missingHpBonus: 1.6,
              withAlly: { species: 'agumon', factor: 1.3 },
            },
            { kind: 'taunt', target: 'allEnemies', durationMs: 3000 },
            { kind: 'mark', target: 'lastEnemy' },
            { kind: 'energyDrain', amount: 200 },
            {
              kind: 'dot',
              target: 'firstEnemy',
              fractionOfMaxHp: 0.08,
              tickMs: 1000,
              durationMs: { reference: 5000, k0: 170, minimum: 1000 },
              shieldBonus: 1.5,
            },
            {
              kind: 'debuff',
              target: 'firstEnemy',
              property: 'healReceived',
              magnitude: {
                scales: 'duration',
                intensity: 0.5,
                durationMs: { reference: 5000, k0: 170 },
              },
              appropriation: 0.5,
            },
            {
              kind: 'buff',
              target: 'otherAllies',
              property: 'def',
              magnitude: {
                scales: 'duration',
                intensity: 0.2,
                durationMs: { reference: 6000, k0: 50 },
                perApplication: { step: 0.05, cap: 0.4 },
              },
            },
          ],
        },
      },
    },
  }
  expect(worldSchema.safeParse(valid).error?.issues ?? []).toEqual([])

  const broken: World = {
    ...valid,
    species: {
      ...valid.species,
      gabumon: {
        ...gabumon,
        bond: { partner: 'nobody', basicDamageTaken: 0.85 },
        skill: {
          ...gabumon.skill,
          effects: [
            {
              kind: 'debuff',
              target: 'firstEnemy',
              property: 'basicRate',
              magnitude: {
                scales: 'duration',
                intensity: 1.5,
                durationMs: { reference: 5000, k0: 55 },
              },
            },
          ],
        },
      },
    },
  }
  const issues = worldSchema.safeParse(broken).error?.issues ?? []
  expect(issues.map((issue) => issue.message)).toEqual(
    expect.arrayContaining(['a debuff takes at most 100%', 'unknown bond partner nobody']),
  )
})

test('the schema takes the effects of H29 to H36 and the new selectors', () => {
  const { gabumon, greymon } = world.species
  if (!gabumon || !greymon) throw new Error('no starters')
  const defUp = {
    kind: 'buff',
    target: 'lowestAbsoluteHpAlly',
    property: 'def',
    magnitude: { scales: 'duration', intensity: 0.3, durationMs: { reference: 5000, k0: 40 } },
  } as const
  const valid: World = {
    ...world,
    species: {
      ...world.species,
      // A Rookie's cleanse and its fallback are one effect (H14, D85).
      gabumon: {
        ...gabumon,
        skill: {
          ...gabumon.skill,
          effects: [{ kind: 'cleanse', property: 'def', count: 1, otherwise: defUp }],
        },
      },
      greymon: {
        ...greymon,
        skill: {
          ...greymon.skill,
          effects: [
            {
              kind: 'damage',
              target: 'randomEnemy',
              coefficient: 0.4,
              hits: 6,
              growth: 0.1,
            },
            {
              kind: 'barrage',
              hits: 6,
              damage: { coefficient: 0.55, growth: 0.1 },
              shield: { coefficient: 0.25, growth: 0.06, durationMs: 5000 },
            },
            { kind: 'damage', target: 'fastestEnemy', coefficient: 1.25 },
            { kind: 'bleed', target: 'fastestEnemy', coefficient: 1, durationMs: 8000 },
            {
              kind: 'cleanse',
              property: 'def',
              count: 'all',
              otherwise: {
                kind: 'immunity',
                target: 'allAllies',
                property: 'def',
                durationMs: { reference: 5000, k0: 75 },
              },
            },
            {
              kind: 'damage',
              target: 'firstEnemy',
              coefficient: 1.6,
              retaliation: { share: 0.5, cap: 1.5 },
            },
            {
              kind: 'buff',
              target: 'self',
              property: 'directResistance',
              magnitude: {
                scales: 'duration',
                intensity: 0.4,
                durationMs: { reference: 6000, k0: 80 },
              },
            },
            {
              kind: 'buff',
              target: 'self',
              property: 'basicRate',
              magnitude: {
                scales: 'duration',
                intensity: 2,
                durationMs: { reference: 8000, k0: 70 },
              },
              energyPerBasic: 60,
            },
          ],
        },
      },
    },
  }
  expect(worldSchema.safeParse(valid).error?.issues ?? []).toEqual([])

  const broken: World = {
    ...valid,
    species: {
      ...valid.species,
      greymon: {
        ...greymon,
        skill: {
          ...greymon.skill,
          effects: [
            {
              kind: 'damage',
              target: 'firstEnemy',
              coefficient: 1.6,
              hits: 2,
              retaliation: { share: 0.5, cap: 1.5 },
            },
            {
              kind: 'debuff',
              target: 'firstEnemy',
              property: 'directResistance',
              magnitude: {
                scales: 'duration',
                intensity: 0.4,
                durationMs: { reference: 6000, k0: 80 },
              },
            },
            {
              kind: 'buff',
              target: 'otherAllies',
              property: 'basicRate',
              magnitude: {
                scales: 'duration',
                intensity: 0.2,
                durationMs: { reference: 8000, k0: 70 },
              },
              energyPerBasic: 60,
            },
          ],
        },
      },
    },
  }
  const issues = worldSchema.safeParse(broken).error?.issues ?? []
  expect(issues.map((issue) => issue.message)).toEqual(
    expect.arrayContaining([
      'a retaliation lands in one hit',
      'a direct resistance is a buff',
      'an energy override is for the executor alone',
    ]),
  )
})

test('the schema checks cleanse fallbacks, growing and scaled ceilings, and what a chain or a retaliation can carry', () => {
  const { greymon } = world.species
  if (!greymon) throw new Error('no greymon')
  const withEffects = (effects: Effect[]): World => ({
    ...world,
    species: {
      ...world.species,
      greymon: { ...greymon, skill: { ...greymon.skill, effects: effects as [Effect] } },
    },
  })
  const resistance = (magnitude: Magnitude, target: AllyTarget = 'self') =>
    ({ kind: 'buff', target, property: 'directResistance', magnitude }) as const
  const messages = (effects: Effect[]) =>
    (worldSchema.safeParse(withEffects(effects)).error?.issues ?? [])
      .map((issue) => issue.message)
      .sort()

  // ELN at most doubles a scaled reference, so 50% stays under 100%.
  expect(
    messages([
      resistance({ scales: 'intensity', intensity: { reference: 0.5, k0: 80 }, durationMs: 5000 }),
      {
        kind: 'cleanse',
        property: 'def',
        count: 1,
        otherwise: {
          ...resistance({
            scales: 'duration',
            intensity: 2,
            durationMs: { reference: 8000, k0: 70 },
          }),
          property: 'basicRate',
          energyPerBasic: 60,
        },
      },
      {
        kind: 'damage',
        target: 'lowestEhp',
        coefficient: 1.6,
        retaliation: { share: 0.5, cap: 1.5 },
      },
    ]),
  ).toEqual([])

  expect(
    messages([
      {
        kind: 'damage',
        target: 'allEnemies',
        coefficient: 1.6,
        retaliation: { share: 0.5, cap: 1.5 },
      },
      { kind: 'damage', target: 'lowestEhp', coefficient: 1, chain: 0.8, growth: 0.1 },
      {
        kind: 'damage',
        target: 'lowestEhp',
        coefficient: 1,
        chain: 0.8,
        fragmentation: { intensity: { reference: 0.1, k0: 40 } },
      },
      {
        kind: 'debuff',
        target: 'firstEnemy',
        property: 'atk',
        magnitude: {
          scales: 'duration',
          intensity: 0.4,
          durationMs: { reference: 5000, k0: 55 },
          perApplication: { step: 0.2, cap: 1.2 },
        },
      },
      resistance({ scales: 'intensity', intensity: { reference: 0.6, k0: 80 }, durationMs: 5000 }),
      {
        kind: 'cleanse',
        property: 'def',
        count: 1,
        otherwise: {
          ...resistance(
            {
              scales: 'duration',
              intensity: 0.4,
              durationMs: { reference: 5000, k0: 80 },
              perApplication: { step: 0.1, cap: 1.5 },
            },
            'otherAllies',
          ),
          energyPerBasic: 60,
        },
      },
    ]),
  ).toEqual([
    'a chain carries no growth or Fragmentation',
    'a chain carries no growth or Fragmentation',
    'a debuff takes at most 100%',
    'a direct resistance takes at most 100%',
    'a direct resistance takes at most 100%',
    'a retaliation lands on one enemy',
    'an energy override is for the executor alone',
  ])
})

test('the cast is the 64 approved forms of GDD 0.51, with two Jogress', () => {
  // 20 Rookie, 22 Champion and 22 Ultimate (GDD 12.60).
  const all = Object.values(world.species)
  const count = (stage: string) => all.filter((each) => each.stage === stage).length

  expect(all.every((each) => each.state === 'approved')).toBe(true)
  expect([count('rookie'), count('champion'), count('ultimate')]).toEqual([20, 22, 22])
  expect(world.species.paildramon?.form).toBe(1.5)
  expect(world.species.silphymon?.form).toBe(1.5)
  expect(world.recipes).toEqual([
    {
      parents: ['exveemon', 'stingmon'],
      result: 'paildramon',
      level: 75,
      chip: 'evolution',
      chipCost: 180,
    },
    {
      parents: ['aquilamon', 'gatomon'],
      result: 'silphymon',
      level: 75,
      chip: 'evolution',
      chipCost: 180,
    },
  ])
  for (const gone of ['veedramon', 'aeroveedramon', 'jewelbeemon', 'blackgatomon', 'ladydevimon']) {
    expect(world.species[gone], gone).toBeUndefined()
  }
})

test('every Champion and Ultimate comes from an evolution or a Jogress', () => {
  const reached = new Set([
    ...world.evolutions.map((edge) => edge.to),
    ...world.recipes.map((recipe) => recipe.result),
  ])
  const unreached = Object.entries(world.species)
    .filter(([id, each]) => each.stage !== 'rookie' && !reached.has(id))
    .map(([id]) => id)

  expect(unreached).toEqual([])
  // Gotsumon and Dracomon branch at Champion (PVE19, GDD 12.59).
  const from = (id: string) => world.evolutions.filter((edge) => edge.from === id)
  expect(from('gotsumon').map((edge) => edge.to)).toEqual(['golemon', 'icemon'])
  expect(from('icemon')).toEqual([
    { from: 'icemon', to: 'meteormon', level: 45, chip: 'evolution', chipCost: 90 },
  ])
  expect(from('dracomon').map((edge) => edge.to)).toEqual(['coredramonblue', 'coredramongreen'])
})

test('Champion opens at level 20 and Ultimate at 45, the Jogress still at 75', () => {
  // Alpha E11 and ECO22; J7 keeps the Jogress at 75 ("não reduzir automaticamente a 45").
  const stageOf = (id: string) => world.species[id]?.stage
  for (const edge of world.evolutions) {
    const expected = stageOf(edge.to) === 'ultimate' ? [45, 90] : [20, 20]
    expect([edge.level, edge.chipCost], `${edge.from} → ${edge.to}`).toEqual(expected)
  }
  expect(world.recipes.map((recipe) => recipe.level)).toEqual([75, 75])
})

test('only Dracomon goes twice in a team, and the Draconic Bond joins two pairs', () => {
  const limited = Object.entries(world.species)
    .filter(([, each]) => each.teamLimit !== undefined)
    .map(([id, each]) => [id, each.teamLimit])
  const bonds = Object.entries(world.species)
    .filter(([, each]) => each.bond)
    .map(([id, each]) => [id, each.bond?.partner, each.bond?.basicDamageTaken])

  expect(limited).toEqual([['dracomon', 2]])
  expect(Object.fromEntries(bonds.map(([id, partner, taken]) => [id, [partner, taken]]))).toEqual({
    coredramonblue: ['coredramongreen', 0.85],
    coredramongreen: ['coredramonblue', 0.85],
    wingdramon: ['groundramon', 0.85],
    groundramon: ['wingdramon', 0.85],
  })
})

test('each map opens at an account level, and its boss gives a ticket at its own chance', () => {
  // PVE20: account levels 1, 10 and 20. HUNT8: tickets at 15, 25 and 35%. There is no resource map.
  const maps = Object.fromEntries(
    world.maps.map((map) => [map.id, [map.unlock.accountLevel, map.ticketChance]]),
  )

  expect(maps).toEqual({
    forest: [1, 15_000],
    mountain: [10, 25_000],
    glacier: [20, 35_000],
  })
})

test('Maps 2 and 3 meet two or three of their lines in their level ranges, under their bosses', () => {
  // PVE20 ranges; PVE6 and PVE14: two thirds of two enemies, one third of three, after any hatch.
  const map = (id: string) => world.maps.find((each) => each.id === id)
  const encounters = { beforeHatch: [0, 2, 1], afterHatch: [0, 2, 1] }

  expect(map('mountain')).toMatchObject({
    enemies: ['gotsumon', 'hawkmon', 'monodramon'],
    levels: { min: 10, max: 15 },
    encounters,
    boss: [
      { species: 'dracomon', level: 15, size: 100 },
      { species: 'dracomon', level: 15, size: 100 },
    ],
    bossSetup: { skillOrder: [1, 2] },
  })
  expect(map('glacier')).toMatchObject({
    enemies: ['gomamon', 'gaomon', 'gabumonblack'],
    levels: { min: 20, max: 25 },
    encounters,
    boss: [
      { species: 'icemon', level: 25, size: 120 },
      { species: 'garurumon', level: 25, size: 120 },
    ],
    bossSetup: { skillOrder: [2, 1] },
  })
})

test('six Hunts by ticket, each a fixed pair at 120% with its skill order', () => {
  // HUNT7 and HR1 to HC3: levels 20 and 75 (baseline MVP), access at 15 and 60 (HUNT9; DEV-46).
  const pairs = world.hunts.map(({ id, stage, affinity, boss, skillOrder, unlock }) => [
    id,
    stage,
    affinity,
    boss.map(({ species, level, size }) => `${species} ${level} ${size}`),
    skillOrder,
    unlock.accountLevel,
  ])

  expect(pairs).toEqual([
    ['hr1', 'rookie', 'vaccine', ['tentomon 20 120', 'terriermon 20 120'], [2, 1], 15],
    ['hr2', 'rookie', 'data', ['gotsumon 20 120', 'gaomon 20 120'], [1, 2], 15],
    ['hr3', 'rookie', 'virus', ['guilmon 20 120', 'betamon 20 120'], [1, 2], 15],
    ['hc1', 'champion', 'vaccine', ['greymon 75 120', 'angemon 75 120'], [1, 2], 60],
    ['hc2', 'champion', 'data', ['golemon 75 120', 'seadramon 75 120'], [1, 2], 60],
    ['hc3', 'champion', 'virus', ['coredramongreen 75 120', 'garurumonblack 75 120'], [2, 1], 60],
  ])
  for (const hunt of world.hunts) {
    for (const { species } of hunt.boss) expect(world.species[species]?.stage).toBe(hunt.stage)
  }
})

test('the schema refuses a Hunt with an unknown species or a broken skill order', () => {
  const [first] = world.hunts
  if (!first) throw new Error('expected a Hunt')
  const valid = (hunt: typeof first) => worldSchema.safeParse({ ...world, hunts: [hunt] }).success

  expect(valid(first)).toBe(true)
  expect(valid({ ...first, boss: [{ species: 'nobody', level: 20, size: 120 }] })).toBe(false)
  expect(valid({ ...first, skillOrder: [1, 1] })).toBe(false)
})

// A combatant of a real sheet, at size 100.
function fighter(species: string, level: number): Combatant {
  const sheet = world.species[species]
  if (!sheet) throw new Error(`unknown species ${species}`)
  return { species, sheet, level, size: 100 }
}

test('the glacier boss opens with Fox Fire, then Iceball Bomb', () => {
  const glacier = world.maps.find((each) => each.id === 'glacier')
  const [icemon, garurumon] = glacier?.boss ?? []
  if (!glacier?.bossSetup || !icemon || !garurumon) throw new Error('the glacier needs its boss')
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter('ikkakumon', 30), fighter('gaogamon', 30)],
    enemies: [
      { ...fighter(icemon.species, icemon.level), size: icemon.size },
      { ...fighter(garurumon.species, garurumon.level), size: garurumon.size },
    ],
    startEnergy: BOSS_START_ENERGY,
    enemySkillOrder: glacier.bossSetup.skillOrder,
    seed: 'glacier',
  })
  const casts = log.events.flatMap((event) =>
    event.kind === 'skillStart' && event.fighter.side === 'enemy' ? [event.fighter.slot] : [],
  )

  expect(casts.slice(0, 2)).toEqual([2, 1])
})

// The damage of the first skill hit an ally slot lands in a boss fight.
function firstSkillHit(allies: Combatant[], enemies: Combatant[], slot: 1 | 2 | 3 = 1) {
  const [a, b, c] = allies
  const [x, y, z] = enemies
  if (!a || !x) throw new Error('both sides need a fighter')
  const log = simulateBattle({
    mode: 'boss',
    allies: c && b ? [a, b, c] : b ? [a, b] : [a],
    enemies: z && y ? [x, y, z] : y ? [x, y] : [x],
    startEnergy: BOSS_START_ENERGY,
    seed: 'smoke',
  })
  const hit = log.events.find(
    (event) =>
      event.kind === 'hit' &&
      event.cause === 'skill' &&
      event.source.side === 'ally' &&
      event.source.slot === slot,
  )
  if (hit?.kind !== 'hit') throw new Error('no skill hit')
  return hit.damage
}

test('the affinities and skill names of GDD 0.53', () => {
  // D30–D32 and PVE22: Patamon is Vaccine, Garurumon and WereGarurumon are Data.
  expect(world.species.patamon?.affinity).toBe('vaccine')
  expect(world.species.garurumon?.affinity).toBe('data')
  expect(world.species.weregarurumon?.affinity).toBe('data')
  expect(texts.skills).toMatchObject({
    goblimon: 'Goblin Strike',
    groundramon: 'Blaze Terra Breath',
    gomamon: 'Marching Fishes',
    gabumonblack: 'Dark Purge',
    gaogamon: 'Dash Double Claw',
    garurumonblack: 'Black Hole',
    icemon: 'Iceball Bomb',
    weregarurumonblack: 'Shadow Purification',
    meteormon: 'Galactic Flare',
  })
})

test('Baby Breath hits 1.3 times as hard beside another Dracomon', () => {
  // Icemon, of Dracomon's own affinity, lasts until the skill, and its Slow moves neither its DEF
  // nor the damage Dracomon deals.
  const enemy = [fighter('icemon', 15)]
  const alone = firstSkillHit([fighter('dracomon', 20)], enemy)
  const paired = firstSkillHit([fighter('dracomon', 20), fighter('dracomon', 20)], enemy)

  expect(Math.abs(paired - alone * 1.3)).toBeLessThanOrEqual(1)
})

test('the Draconic Bond cuts the basics on Coredramon Azul beside Coredramon Verde', () => {
  // The first enemy basic lands on slot 1, after DEF and affinity and before the shield (H27).
  const firstBasic = (partner: string) => {
    const log = simulateBattle({
      mode: 'farm',
      allies: [fighter('coredramonblue', 30), fighter(partner, 30)],
      enemies: [fighter('greymon', 30)],
    })
    const hit = log.events.find((event) => event.kind === 'hit' && event.source.side === 'enemy')
    if (hit?.kind !== 'hit') throw new Error('no enemy basic')
    return hit.damage
  }
  const bonded = firstBasic('coredramongreen')
  const apart = firstBasic('strikedramon')

  expect(Math.abs(bonded - apart * 0.85)).toBeLessThanOrEqual(1)
})

test('Dual Sonic Arrow lands six impacts, damage on enemies and shields on allies', () => {
  const log = simulateBattle({
    mode: 'boss',
    allies: [fighter('golemon', 40), fighter('silphymon', 75)],
    enemies: [fighter('gogmamon', 75), fighter('zudomon', 75)],
    startEnergy: BOSS_START_ENERGY,
    seed: 'barrage',
  })
  const impact = (event: (typeof log.events)[number]) =>
    'source' in event &&
    event.source.side === 'ally' &&
    event.source.slot === 2 &&
    (event.kind === 'shield' || (event.kind === 'hit' && event.cause === 'skill'))
  const first = log.events.find(impact)
  if (!first) throw new Error('Silphymon never cast')
  const impacts = log.events.filter((event) => impact(event) && event.atMs === first.atMs)

  expect(impacts).toHaveLength(6)
  expect(new Set(impacts.map((event) => event.kind))).toEqual(new Set(['hit', 'shield']))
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
        return { species: id, sheet, level: group.level, size: 100 }
      })
      const [first, second, third] = allies
      if (!first) throw new Error(`empty group ${group.id}`)
      const passive = world.tamers[tamerId]?.passive
      const log = simulateBattle({
        mode: 'farm',
        allies: !second ? [first] : !third ? [first, second] : [first, second, third],
        enemies: [{ species: enemyId, sheet: enemy, level: firstMap.levels.min, size: 100 }],
        ...(passive ? { tamer: passive } : {}),
      })
      expect(log.outcome, `${group.id} with ${tamerId} against ${enemyId}`).toBe('victory')
    }
  }
})

test('the first boss falls to every starter group in some of its eight setups, at level 5', () => {
  // PVE13: Goblimon and Impmon at level 5, both bars at 60, enemy skills Impmon → Goblimon. The
  // design reports wins in 8, 8, 6 and 4 of the eight setups (two Tamers, two formations, two skill
  // orders) and asks for no forced defeat. The engine gave 8, 7, 6 and 4 until GDD 0.53: Patamon
  // turned Vaccine (D30–D32) and the combat of D13, C14 and H10 changed, so the light and the
  // adventure02 groups now win all eight. The passives and Alpha skills of GDD 1.3 (5.1.2, 5.1.3)
  // bring the tamers group to eight as well. The Alpha sheets of Goblimon and Impmon (GDD 1.7,
  // M1R04 and M1R05) take two setups from adventure02; the design measured a stronger boss with
  // the revised Night of Fire too (471 of 480).
  const map = world.maps[0]
  const setup = map?.bossSetup
  if (!map?.boss || !setup) throw new Error('the first map needs a boss with its setup')
  const sheet = (id: string) => {
    const each = world.species[id]
    if (!each) throw new Error(`unknown species ${id}`)
    return each
  }
  const [goblimon, impmon] = map.boss.map(({ species, level, size }) => ({
    species,
    sheet: sheet(species),
    level,
    size,
  }))
  if (!goblimon || !impmon) throw new Error('the first boss is a pair')

  const wins = world.starterGroups.map((group) => {
    const [a, b] = group.digimon.map((id) => ({
      species: id,
      sheet: sheet(id),
      level: group.level,
      size: 100,
    }))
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
            startEnergy: BOSS_START_ENERGY,
            enemySkillOrder: setup.skillOrder,
            ...(passive ? { tamer: passive } : {}),
          })
          if (log.outcome === 'victory') count += 1
        }
      }
    }
    return [group.id, count] as const
  })

  expect(Object.fromEntries(wins)).toEqual({ adventure: 8, adventure02: 6, tamers: 8, light: 8 })
})

test('every species, map, Hunt, Tamer, group, chip and passive has a name', () => {
  for (const id of Object.keys(world.species)) expect(texts.species[id], id).toBeTruthy()
  for (const { id } of world.maps) expect(texts.maps[id], id).toBeTruthy()
  for (const { id } of world.hunts) expect(texts.hunts[id], id).toBeTruthy()
  for (const id of Object.keys(world.tamers)) expect(texts.tamers[id], id).toBeTruthy()
  for (const { id } of world.starterGroups) expect(texts.starterGroups[id], id).toBeTruthy()
  for (const id of world.chips) expect(texts.chips[id], id).toBeTruthy()
  for (const [id, each] of Object.entries(world.species)) {
    if (each.trait) expect(texts.traits[id], id).toBeTruthy()
  }
})
