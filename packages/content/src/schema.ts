import type { World } from '@dmi/game'
import { z } from 'zod'

const id = z.string().min(1)
const positiveMs = z.number().int().positive()
const fraction = z.number().min(0).max(1)

const scaled = z.object({
  reference: z.number().min(0),
  k0: z.number().positive(),
  minimum: z.number().min(0).exactOptional(),
})

// ALN3 in fractions; ALN5 asks a cap per effect.
const linear = z.object({ base: fraction, perSki: z.number().min(0), cap: fraction })

const enemyTarget = z.enum([
  'firstEnemy',
  'allEnemies',
  'priorityEnemy',
  'lowestEhp',
  'castingEnemy',
  'lastEnemy',
  'randomEnemy',
  'fastestEnemy',
])
const allyTarget = z.enum([
  'firstAlly',
  'allAllies',
  'self',
  'lowestHpAlly',
  'lowestAbsoluteHpAlly',
  'otherAllies',
])
const modifiable = z.enum([
  'atk',
  'ski',
  'def',
  'basicRate',
  'energyGain',
  'healReceived',
  'directResistance',
])
// A fixed buff may pass 100% (D93); the world check keeps a debuff at most 100%.
const magnitude = z.discriminatedUnion('scales', [
  z.object({ scales: z.literal('intensity'), intensity: scaled, durationMs: positiveMs }),
  z.object({ scales: z.literal('linear'), intensity: linear, durationMs: positiveMs }),
  z.object({
    scales: z.literal('duration'),
    intensity: z.number().min(0),
    durationMs: scaled,
    perApplication: z.object({ step: z.number().min(0), cap: z.number().min(0) }).exactOptional(),
  }),
])

const buff = z.object({
  kind: z.literal('buff'),
  target: allyTarget,
  property: modifiable,
  magnitude,
  energyPerBasic: z.number().int().min(0).exactOptional(),
})
const immunity = z.object({
  kind: z.literal('immunity'),
  target: allyTarget,
  property: modifiable,
  durationMs: scaled,
})

// A DoT with a fixed share for an ELN duration, or a linear share for a fixed one (ALN3).
const dotBase = {
  kind: z.literal('dot'),
  target: enemyTarget,
  tickMs: positiveMs,
  shieldBonus: z.number().min(1).exactOptional(),
  poison: z.boolean().exactOptional(),
}
const dot = z.union([
  z.object({ ...dotBase, fractionOfMaxHp: fraction, durationMs: scaled }).strict(),
  z.object({ ...dotBase, intensity: linear, durationMs: positiveMs }).strict(),
])

// A plain union: the two shapes of a DoT share one kind.
const effect = z.union([
  z.object({
    kind: z.literal('damage'),
    target: enemyTarget,
    coefficient: z.number().min(0),
    chain: z.number().gt(0).max(1).exactOptional(),
    hits: z.number().int().min(1).exactOptional(),
    growth: z.number().min(0).exactOptional(),
    penetration: fraction.exactOptional(),
    missingHpBonus: z.number().min(0).exactOptional(),
    withAlly: z.object({ species: id, factor: z.number().positive() }).exactOptional(),
    fragmentation: z
      .object({ intensity: scaled, cumulativeCap: z.number().min(0).lt(1).exactOptional() })
      .exactOptional(),
    retaliation: z.object({ share: fraction, cap: z.number().min(0) }).exactOptional(),
  }),
  z.object({ kind: z.literal('heal'), target: allyTarget, coefficient: z.number().min(0) }),
  z.object({
    kind: z.literal('shield'),
    target: allyTarget,
    coefficient: z.number().min(0),
    durationMs: positiveMs,
  }),
  buff,
  z.object({
    kind: z.literal('debuff'),
    target: enemyTarget,
    property: modifiable,
    magnitude,
    appropriation: fraction.exactOptional(),
  }),
  z.object({
    kind: z.literal('control'),
    target: enemyTarget,
    durationMs: z.union([positiveMs, scaled]),
  }),
  z.object({
    kind: z.literal('hot'),
    target: allyTarget,
    coefficient: z.number().min(0),
    tickMs: positiveMs,
    ticks: z.number().int().min(1),
  }),
  ...dot.options,
  z.object({ kind: z.literal('conversion'), fraction: linear, durationMs: positiveMs }),
  z.object({ kind: z.literal('taunt'), target: enemyTarget, durationMs: positiveMs }),
  z.object({ kind: z.literal('mark'), target: enemyTarget }),
  z.object({ kind: z.literal('energyDrain'), amount: z.number().int().positive() }),
  z.object({
    kind: z.literal('bleed'),
    target: enemyTarget,
    coefficient: z.number().min(0),
    durationMs: positiveMs,
  }),
  immunity,
  z.object({
    kind: z.literal('cleanse'),
    property: modifiable,
    count: z.union([z.number().int().min(1), z.literal('all')]),
    otherwise: z.discriminatedUnion('kind', [buff, immunity]),
  }),
  z.object({
    kind: z.literal('barrage'),
    hits: z.number().int().min(1),
    damage: z.object({ coefficient: z.number().min(0), growth: z.number().min(0) }),
    shield: z.object({
      coefficient: z.number().min(0),
      growth: z.number().min(0),
      durationMs: positiveMs,
    }),
  }),
])

const skill = z
  .object({
    executionMs: positiveMs,
    applicationMs: z.number().int().min(0),
    effects: z.tuple([effect], effect),
  })
  .refine((value) => value.applicationMs <= value.executionMs, {
    message: 'a skill lands within its execution',
  })

const share = z.number().gt(0).max(1)
const factor = z.number().positive()
const trait = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('basicDamageWhileHealthy'),
    share,
    factor,
    basicTaken: fraction.exactOptional(),
  }),
  z.object({
    kind: z.literal('basicDamageWhileWounded'),
    share,
    factor,
    directTaken: z.object({ share, factor: fraction }).exactOptional(),
  }),
  z.object({ kind: z.literal('basicDamageByMissingHp'), share, perMissing: z.number().positive() }),
  z.object({ kind: z.literal('damageVsHealthy'), share, factor }),
  z.object({ kind: z.literal('basicDamageVsWounded'), share, factor }),
  z.object({ kind: z.literal('rhythm'), every: z.number().int().min(2), factor }),
  z.object({ kind: z.literal('grudge'), every: z.number().int().min(1), factor }),
  z.object({ kind: z.literal('focusedSkill'), basics: z.number().int().min(1), factor }),
  z.object({
    kind: z.literal('basicDebuff'),
    chance: share,
    property: modifiable,
    intensity: share,
    durationMs: positiveMs,
  }),
  z.object({
    kind: z.literal('basicHeal'),
    every: z.number().int().min(1),
    share,
    low: z.object({ share, heal: share }).exactOptional(),
  }),
  z.object({ kind: z.literal('poisonFeed'), share }),
  z.object({ kind: z.literal('hasteOnKill'), intensity: share, durationMs: positiveMs }),
  z.object({
    kind: z.literal('counter'),
    every: z.number().int().min(1),
    share,
    cooldownMs: z.number().int().min(0),
  }),
  z.object({ kind: z.literal('energyWhileAllyWounded'), share, energy: z.number().int().min(0) }),
  z.object({
    kind: z.literal('debuffedAttackerGuard'),
    debuffs: z.array(modifiable).min(1),
    factor: fraction,
  }),
  z.object({ kind: z.literal('shieldedGuard'), factor: fraction }),
  z.object({ kind: z.literal('focusEnergy'), energy: z.number().int().min(0) }),
  z.object({ kind: z.literal('suppressedAttackerGuard'), factor: fraction }),
])

const designState = z.enum(['approved', 'candidate', 'provisional'])
const stage = z.enum(['rookie', 'champion', 'ultimate'])

const species = z.object({
  line: id,
  stage,
  affinity: z.enum(['vaccine', 'data', 'virus', 'free']),
  distribution: z
    .object({ vit: fraction, atk: fraction, ski: fraction, def: fraction })
    .refine(({ vit, atk, ski, def }) => Math.abs(vit + atk + ski + def - 1) < 1e-9, {
      message: 'the distribution adds up to 1',
    }),
  form: z.number().positive().exactOptional(),
  basic: z.object({
    intervalMs: positiveMs,
    energy: z.number().int().min(0),
    coefficient: z.number().min(0),
  }),
  skill,
  trait: trait.exactOptional(),
  bond: z.object({ partner: id, basicDamageTaken: fraction }).exactOptional(),
  state: designState,
  teamLimit: z.number().int().min(1).max(3).exactOptional(),
})

const passiveKind = z.enum([
  'atk',
  'damageVsDebuffed',
  'damage',
  'skillSpeed',
  'basicRate',
  'basicDamageReduction',
  'heal',
  'shield',
])

const slot = z.union([z.literal(1), z.literal(2), z.literal(3)])

const bossMember = z.object({
  species: id,
  level: z.number().int().min(1),
  size: z.number().int().min(80).max(180),
})

const map = z.object({
  id,
  enemies: z.array(id).min(1),
  levels: z
    .object({ min: z.number().int().min(1), max: z.number().int().min(1) })
    .refine(({ min, max }) => min <= max, { message: 'min level at most max level' }),
  boss: z.array(bossMember).min(1).max(3).nullable(),
  bossSetup: z
    .object({
      skillOrder: z.array(slot).min(1).max(3),
    })
    .exactOptional(),
  encounters: z
    .object({
      beforeHatch: z.array(z.number().int().min(0)).min(1).max(3),
      afterHatch: z.array(z.number().int().min(0)).min(1).max(3),
    })
    .exactOptional(),
  ticketChance: z.number().int().min(0).max(100_000),
  unlock: z.object({ accountLevel: z.number().int().min(1) }),
})

const hunt = z.object({
  id,
  stage: z.enum(['rookie', 'champion']),
  affinity: z.enum(['vaccine', 'data', 'virus']),
  boss: z.array(bossMember).min(1).max(3),
  skillOrder: z.array(slot).min(1).max(3),
  unlock: z.object({ accountLevel: z.number().int().min(1) }),
})

const milestone = z.object({
  level: z.number().int().min(1),
  bits: z.number().int().min(0),
  potions: z
    .object({
      kind: z.enum(['small', 'medium', 'large', 'superior', 'ultimate']),
      count: z.number().int().min(1),
    })
    .nullable(),
  chips: z.number().int().min(0),
  protections: z.number().int().min(0),
  partnerEgg: z.enum(['D', 'C', 'B', 'A', 'S', 'SS', 'SSS']).nullable(),
})

// The highest intensity a magnitude reaches: ELN at most doubles a scaled reference (H13), a
// linear one stops at its cap (ALN5) and a per-application growth climbs to its cap.
function ceiling(value: z.infer<typeof magnitude>) {
  if (value.scales === 'intensity') return 2 * value.intensity.reference
  if (value.scales === 'linear') return value.intensity.cap
  return Math.max(value.intensity, value.perApplication?.cap ?? 0)
}

// H14-A: Terrier Tornado's stun and heal over time, an exception that frees no other Rookie.
const TWO_EFFECT_ROOKIES: readonly string[] = ['terriermon']

const NEXT_STAGE = { rookie: 'champion', champion: 'ultimate', ultimate: null } as const

/**
 * The shape of the world and every reference inside it: lines, evolutions, recipes, maps,
 * Tamers and starter groups must point at things that exist, in the right stage.
 */
export const worldSchema = z
  .object({
    species: z.record(id, species),
    evolutions: z.array(
      z.object({
        from: id,
        to: id,
        level: z.number().int().min(1),
        chip: id,
        chipCost: z.number().int().positive(),
      }),
    ),
    recipes: z.array(
      z.object({
        parents: z.tuple([id, id]),
        result: id,
        level: z.number().int().min(1),
        chip: id,
        chipCost: z.number().int().min(0),
      }),
    ),
    maps: z.array(map).min(1),
    hunts: z.array(hunt),
    tamers: z.record(
      id,
      z.object({
        passive: z.object({ kind: passiveKind, bonus: z.number() }),
        partner: id,
        state: designState,
      }),
    ),
    starterGroups: z.array(
      z.object({
        id,
        digimon: z.array(id).min(1).max(3),
        level: z.number().int().min(1),
        tamers: z.array(id).min(1),
      }),
    ),
    chips: z.array(id).min(1),
    tracks: z.object({ account: z.array(milestone), tamer: z.array(milestone) }),
  })
  .superRefine((world, ctx) => {
    const issue = (message: string, path: (string | number)[]) =>
      ctx.addIssue({ code: 'custom', message, path })
    const stageOf = (speciesId: string) => world.species[speciesId]?.stage

    for (const [speciesId, each] of Object.entries(world.species)) {
      const rookie = world.species[each.line]
      if (rookie?.stage !== 'rookie' || rookie.line !== each.line) {
        issue(`line ${each.line} is not a rookie of its own line`, ['species', speciesId, 'line'])
      }
      // H14: a Rookie's skill has one effect; from Champion on it may have more.
      if (
        each.stage === 'rookie' &&
        each.skill.effects.length > (TWO_EFFECT_ROOKIES.includes(speciesId) ? 2 : 1)
      ) {
        issue('a rookie skill has one effect', ['species', speciesId, 'skill'])
      }
      if (each.bond && !world.species[each.bond.partner]) {
        issue(`unknown bond partner ${each.bond.partner}`, ['species', speciesId, 'bond'])
      }
      // A cleanse's fallback meets the same checks as any other effect.
      const effects = each.skill.effects.flatMap((skillEffect): z.infer<typeof effect>[] =>
        skillEffect.kind === 'cleanse' ? [skillEffect, skillEffect.otherwise] : [skillEffect],
      )
      for (const skillEffect of effects) {
        if (skillEffect.kind === 'debuff' && ceiling(skillEffect.magnitude) > 1) {
          issue('a debuff takes at most 100%', ['species', speciesId, 'skill'])
        }
        if (skillEffect.kind === 'damage' && skillEffect.chain !== undefined && skillEffect.hits) {
          issue('a chain lands one hit at a time', ['species', speciesId, 'skill'])
        }
        // The chain's damage path applies neither.
        if (
          skillEffect.kind === 'damage' &&
          skillEffect.chain !== undefined &&
          (skillEffect.growth !== undefined || skillEffect.fragmentation)
        ) {
          issue('a chain carries no growth or Fragmentation', ['species', speciesId, 'skill'])
        }
        if (
          skillEffect.kind === 'damage' &&
          skillEffect.retaliation &&
          (skillEffect.hits !== undefined || skillEffect.chain !== undefined)
        ) {
          issue('a retaliation lands in one hit', ['species', speciesId, 'skill'])
        }
        // The store is spent once, so it may not reach several enemies.
        if (
          skillEffect.kind === 'damage' &&
          skillEffect.retaliation &&
          skillEffect.target === 'allEnemies'
        ) {
          issue('a retaliation lands on one enemy', ['species', speciesId, 'skill'])
        }
        // H32: resistance is something a fighter gains, never loses, and never past 100%.
        if (skillEffect.kind === 'debuff' && skillEffect.property === 'directResistance') {
          issue('a direct resistance is a buff', ['species', speciesId, 'skill'])
        }
        if (
          skillEffect.kind === 'buff' &&
          skillEffect.property === 'directResistance' &&
          ceiling(skillEffect.magnitude) > 1
        ) {
          issue('a direct resistance takes at most 100%', ['species', speciesId, 'skill'])
        }
        // D93.1: the battle only lets a buff set the energy of its executor's basics.
        if (
          skillEffect.kind === 'buff' &&
          skillEffect.energyPerBasic !== undefined &&
          skillEffect.target !== 'self'
        ) {
          issue('an energy override is for the executor alone', ['species', speciesId, 'skill'])
        }
        if (skillEffect.kind === 'damage' && skillEffect.withAlly) {
          const { species: ally } = skillEffect.withAlly
          if (!world.species[ally]) issue(`unknown ally ${ally}`, ['species', speciesId, 'skill'])
        }
        // H13: a scaled Fragmentation stays under 100%, as a scaled reduction does.
        if (
          skillEffect.kind === 'damage' &&
          skillEffect.fragmentation &&
          skillEffect.fragmentation.intensity.reference > 0.5
        ) {
          issue('a Fragmentation has a reference of at most 50%', ['species', speciesId, 'skill'])
        }
        // GDD 12.23: under the ELN a DEF debuff keeps a fixed intensity and scales its duration;
        // the Alpha sheets scale it linearly (ALN3, GC01).
        if (
          skillEffect.kind === 'debuff' &&
          skillEffect.property === 'def' &&
          skillEffect.magnitude.scales === 'intensity'
        ) {
          issue('a DEF debuff scales its duration', ['species', speciesId, 'skill'])
        }
      }
    }

    world.evolutions.forEach((edge, index) => {
      const from = stageOf(edge.from)
      const to = stageOf(edge.to)
      if (!from || !to || NEXT_STAGE[from] !== to) {
        issue(`${edge.from} → ${edge.to} is not one stage up`, ['evolutions', index])
      }
      if (!world.chips.includes(edge.chip))
        issue(`unknown chip ${edge.chip}`, ['evolutions', index])
    })

    world.recipes.forEach((recipe, index) => {
      if (!world.chips.includes(recipe.chip))
        issue(`unknown chip ${recipe.chip}`, ['recipes', index])
      if (recipe.parents.some((parent) => stageOf(parent) !== 'champion')) {
        issue('both parents are champions', ['recipes', index])
      }
      if (stageOf(recipe.result) !== 'ultimate')
        issue('the result is an ultimate', ['recipes', index])
      if (world.evolutions.some((edge) => edge.to === recipe.result)) {
        issue(`${recipe.result} only comes from fusion`, ['recipes', index])
      }
    })

    const mapIds = world.maps.map((each) => each.id)
    world.maps.forEach((each, index) => {
      if (mapIds.indexOf(each.id) !== index) issue(`duplicate map ${each.id}`, ['maps', index])
      for (const enemy of each.enemies) {
        if (!world.species[enemy]) issue(`unknown enemy ${enemy}`, ['maps', index, 'enemies'])
      }
      for (const boss of each.boss ?? []) {
        if (!world.species[boss.species])
          issue(`unknown boss ${boss.species}`, ['maps', index, 'boss'])
      }
      // The battle refuses a skill order that is not a permutation of the boss slots.
      const order = each.bossSetup?.skillOrder
      if (
        order &&
        (order.length !== (each.boss?.length ?? 0) ||
          new Set(order).size !== order.length ||
          order.some((slot) => slot > order.length))
      ) {
        issue('the boss skill order lists each boss once', ['maps', index, 'bossSetup'])
      }
      for (const weights of Object.values(each.encounters ?? {})) {
        if (weights.reduce((sum, weight) => sum + weight, 0) <= 0)
          issue('encounter weights add up to more than zero', ['maps', index, 'encounters'])
      }
    })

    const huntIds = world.hunts.map((each) => each.id)
    world.hunts.forEach((each, index) => {
      if (huntIds.indexOf(each.id) !== index) issue(`duplicate Hunt ${each.id}`, ['hunts', index])
      for (const boss of each.boss) {
        if (!world.species[boss.species])
          issue(`unknown boss ${boss.species}`, ['hunts', index, 'boss'])
      }
      const order = each.skillOrder
      if (
        order.length !== each.boss.length ||
        new Set(order).size !== order.length ||
        order.some((slot) => slot > order.length)
      ) {
        issue('the boss skill order lists each boss once', ['hunts', index, 'skillOrder'])
      }
    })

    world.starterGroups.forEach((group, index) => {
      for (const digimon of group.digimon) {
        if (stageOf(digimon) !== 'rookie')
          issue(`${digimon} is not a rookie`, ['starterGroups', index])
      }
      for (const tamer of group.tamers) {
        if (!world.tamers[tamer]) issue(`unknown Tamer ${tamer}`, ['starterGroups', index])
      }
    })

    for (const [tamerId, tamer] of Object.entries(world.tamers)) {
      if (stageOf(tamer.partner) !== 'rookie') {
        issue(`${tamer.partner} is not a rookie line`, ['tamers', tamerId, 'partner'])
      }
    }
  }) satisfies z.ZodType<World>
