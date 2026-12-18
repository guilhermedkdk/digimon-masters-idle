import { texts, world } from '@dmi/content'
import { expect, test } from 'vitest'
import {
  basicMark,
  describeBasic,
  describeEffects,
  describeTiming,
  describeTrait,
  describeTraits,
  moveChanges,
  skillKind,
  skillMark,
  traitMark,
} from './skill'

const sheet = (id: string) => {
  const species = world.species[id]
  if (!species) throw new Error(`unknown species ${id}`)
  return species
}

test('the basic reads its interval, its share of ATK and its energy in game design points', () => {
  expect(describeBasic(sheet('agumon'))).toBe(
    'A cada 2 s, 100% do ATK no primeiro inimigo vivo e 10 de energia',
  )
})

test('each effect reads with the numbers this Digimon reaches', () => {
  expect(describeEffects(sheet('agumon'), { ski: 50, level: 1 })).toEqual([
    'Dano de 250% do SKI no primeiro inimigo vivo',
  ])
  // Blue Blaster cuts 18.256 + 0.065028 × SKI points for 4.5 s (GC01).
  const gabumon = sheet('gabumon')
  expect(describeEffects(gabumon, { ski: 65, level: 1 })).toEqual([
    'DEF −22,5% no primeiro inimigo vivo por 4,5 s',
  ])
  expect(describeEffects(gabumon, { ski: 100, level: 1 })).toEqual([
    'DEF −24,8% no primeiro inimigo vivo por 4,5 s',
  ])
  expect(describeEffects(sheet('guilmon'), { ski: 30, level: 1 })).toEqual([
    'DEF −34,4% neste Digimon e ATK mais alto nos mesmos pontos, por 6 s',
  ])
  // TT-A: a fixed stun and a heal over time (H14-A).
  expect(describeEffects(sheet('terriermon'), { ski: 55, level: 1 })).toEqual([
    'Atordoamento no primeiro inimigo vivo por 1,2 s',
    'Cura contínua no aliado com menos HP: 15% do SKI a cada 1 s, 3 vezes',
  ])
  expect(describeEffects(sheet('paildramon'), { ski: 100, level: 1 })).toEqual([
    'Dano de 180% do SKI no inimigo com menos vida efetiva; se derrubar, repete no próximo com 80% do dano',
  ])
})

test("each starter Rookie's passive reads with its numbers", () => {
  expect(describeTrait(sheet('agumon'))).toBe(
    '+10% de dano dos básicos com o próprio HP em 70% ou mais',
  )
  expect(describeTrait(sheet('gabumon'))).toBe(
    'Cada básico que acerta tem 40% de chance de aplicar DEF −10% no alvo por 4 s',
  )
  expect(describeTrait(sheet('terriermon'))).toBe(
    'A cada 3 básicos, cura 5% do HP máximo do aliado com menos HP',
  )
  expect(describeTrait(sheet('patamon'))).toBe(
    'Cada básico dá 19 de energia enquanto outro aliado vivo estiver com 50% do HP ou menos',
  )
  expect(describeTrait(sheet('wormmon'))).toBe(
    'Enquanto este Digimon vive, a equipe leva 8% menos dano dos básicos de inimigos com Frequência dos básicos↓',
  )
  expect(describeTrait(sheet('stingmon'))).toBe(
    'Enquanto este Digimon vive, a equipe leva 8% menos dano dos básicos de inimigos com Frequência dos básicos↓ ou ATK↓',
  )
  // GRO-B: 15% at half HP, up to 30% near zero.
  expect(describeTrait(sheet('growlmon'))).toBe(
    'De +15% a +30% de dano dos básicos com o próprio HP em 50% ou menos, mais quanto menor o HP',
  )
  expect(describeTrait(sheet('salamon'))).toMatch(/aliados com escudo levam 10% menos dano direto$/)
  expect(describeTrait(sheet('veemon'))).toMatch(/^\+10% de dano direto/)
  expect(describeTrait(sheet('guilmon'))).toMatch(/^\+15% .* 50% ou menos$/)
  // PAS4: a form not migrated yet has no passive.
  expect(describeTrait(sheet('gotsumon'))).toBeNull()
})

test('the passives of GDD 1.6 to 1.9 read with their numbers', () => {
  expect(describeTrait(sheet('metalgreymon'))).toBe(
    '+10% de dano dos básicos com o próprio HP em 70% ou mais; e leva 10% menos dano dos básicos inimigos',
  )
  expect(describeTrait(sheet('wargrowlmon'))).toBe(
    '+20% de dano dos básicos com o próprio HP em 50% ou menos; com 25% ou menos, leva também 10% menos dano direto',
  )
  expect(describeTrait(sheet('rapidmon'))).toBe(
    'A cada 3 básicos, cura 6% do HP máximo do aliado com menos HP; ou 10% se esse aliado estiver com 30% do HP ou menos',
  )
  expect(describeTrait(sheet('palmon'))).toBe(
    'Cada básico num inimigo com Veneno cura 2% do HP máximo do aliado com menos HP',
  )
  expect(describeTrait(sheet('betamon'))).toBe('A cada 3 básicos, o último causa +30% de dano')
  expect(describeTrait(sheet('goblimon'))).toBe(
    'A cada 3 básicos recebidos, guarda uma carga: o próximo básico dele causa +30% de dano',
  )
  expect(describeTrait(sheet('etemon'))).toBe(
    'A cada 3 básicos recebidos, contra-ataca o primeiro inimigo vivo com 40% de um básico, no máximo a cada 3 s',
  )
  expect(describeTrait(sheet('paildramon'))).toBe(
    'Ao derrubar um inimigo com básico ou skill, os básicos dele ficam 10% mais frequentes por 4 s',
  )
  expect(describeTrait(sheet('seadramon'))).toBe(
    'A partir do segundo básico seguido no mesmo inimigo, cada básico dá 23 de energia',
  )
  expect(describeTrait(sheet('megaseadramon'))).toBe(
    'Depois de 2 básicos seguidos no alvo da skill, a skill causa +15% de dano',
  )
  expect(describeTrait(sheet('megakabuterimon'))).toBe(
    'Leva 10% menos dano direto de inimigos com a geração de energia reduzida',
  )
  expect(traitMark(sheet('impmon'))).toBe('+20%')
  // Night of Fire grows with SKI for a fixed 6 s (M1R04).
  expect(describeEffects(sheet('impmon'), { ski: 70, level: 1 })).toEqual([
    'Dano contínuo de 7,9% do HP máximo a cada 1 s no primeiro inimigo vivo, por 6 s',
  ])
})

test('the timing says how long the skill holds the sequence and when it lands', () => {
  expect(describeTiming(sheet('agumon'))).toMatch(/^Leva [\d,]+ s; o efeito sai em [\d,]+ s$/)
})

const executor = { ski: 100, level: 50 }
const lines = (id: string) => describeEffects(sheet(id), executor)

test('a damage line adds each clause of the 0.51 rules it carries', () => {
  expect(lines('hawkmon')).toEqual([
    'Dano de 85% do SKI no primeiro inimigo vivo; 2 golpes seguidos',
  ])
  expect(lines('garudamon')).toEqual([
    'Dano de 40% do SKI num inimigo vivo sorteado; 6 golpes seguidos, com novo sorteio a cada golpe; cada repetição no mesmo inimigo soma +10% ao dano',
  ])
  expect(lines('megaseadramon')).toEqual([
    'Dano de 300% do SKI no primeiro inimigo vivo; ignora 10% da DEF do alvo',
  ])
  expect(lines('coredramongreen')).toEqual([
    'Dano de 160% do SKI no primeiro inimigo vivo; mais até 160% do SKI conforme o HP que falta a este Digimon',
  ])
  expect(lines('dracomon')).toEqual([
    'Dano de 180% do SKI no primeiro inimigo vivo; com um aliado Dracomon vivo, +30% de dano',
  ])
  expect(lines('zudomon')[0]).toBe(
    'Dano de 160% do SKI no primeiro inimigo vivo; soma a Retaliação: 50% do HP que este Digimon perde para básicos e skills, até 150% do SKI',
  )
  expect(lines('monodramon')[0]).toMatch(
    /^Dano de 120% do SKI no primeiro inimigo vivo; se o alvo sobreviver, Fragmentação: HP máximo −[\d,]+% até o fim da batalha$/,
  )
  expect(lines('cyberdramon')[0]).toMatch(/, acumulando até −75%$/)
})

test('buffs, debuffs and DoTs read their extra rules', () => {
  expect(lines('golemon')[0]).toMatch(/; \+10 pontos a cada uso na batalha, até 70%$/)
  expect(lines('meteormon')[0]).toMatch(
    /^Frequência dos básicos \+200% em si mesmo por [\d,]+ s; enquanto durar, cada básico deste Digimon dá 6 de energia$/,
  )
  const [dot, debuff] = lines('lillymon')
  expect(dot).toMatch(/; cada ponto de dano gasta 1,5 ponto de escudo; é Veneno$/)
  expect(debuff).toMatch(/; 50% da cura impedida vai para o aliado com menos HP$/)
})

test('the barrage reads how its damage and shield grow on each repeat', () => {
  expect(lines('silphymon')).toEqual([
    '6 golpes, cada um sorteado entre todos os Digimon vivos: inimigo leva 55% do SKI de dano, aliado ganha escudo de 25% do SKI por 5 s; cada repetição no mesmo Digimon soma +10% ao dano e +6% ao escudo',
  ])
})

test('a form that fights two to a team or bonds with a partner says so on its sheet', () => {
  expect(describeTraits(sheet('agumon'))).toEqual([])
  expect(describeTraits(sheet('dracomon'))).toEqual(['Vai até 2 na mesma equipe'])
  expect(describeTraits(sheet('coredramonblue'))).toEqual([
    'Vínculo Dracônico: com Coredramon Verde vivo na equipe, leva 15% menos dano dos básicos inimigos',
  ])
})

test('the skill picks its icon by who its first effect reaches', () => {
  expect(skillKind(sheet('agumon'))).toBe('single')
  expect(skillKind(sheet('greymon'))).toBe('aoe')
  // A conversion on itself and a barrage over the whole field aim at no enemy in particular.
  expect(skillKind(sheet('guilmon'))).toBe('special')
  expect(skillKind(sheet('silphymon'))).toBe('special')
})

test('each move reads its main number at a glance', () => {
  expect(basicMark(sheet('agumon'))).toBe('100% ATK')
  expect(skillMark(sheet('agumon'), { ski: 50, level: 1 })).toBe('250% SKI')
  expect(skillMark(sheet('gabumon'), { ski: 65, level: 1 })).toBe('DEF −22,5%')
  expect(skillMark(sheet('guilmon'), { ski: 30, level: 1 })).toBeNull()
  // A long property name stays in the description.
  expect(skillMark(sheet('meteormon'), { ski: 30, level: 1 })).toBeNull()
  expect(traitMark(sheet('agumon'))).toBe('+10%')
  expect(traitMark(sheet('gabumon'))).toBeNull()
})

test('an evolution shows the new skill, and the basic only when one of its numbers moved', () => {
  const at = { ski: 120, level: 20 }
  const [skill, ...rest] = moveChanges('agumon', 'greymon', at)
  expect(skill).toMatchObject({
    kind: 'skill',
    name: texts.skills.greymon,
    lines: describeEffects(sheet('greymon'), at),
    fresh: true,
  })
  expect(rest.find((change) => change.kind === 'basic')?.shifts).toEqual([
    {
      label: 'Intervalo',
      before: '2 s',
      after: describeBasic(sheet('greymon')).match(/[\d,]+ s/)?.[0],
    },
  ])
  expect(moveChanges('veemon', 'exveemon', at).map((change) => change.kind)).not.toContain('basic')
  expect(
    moveChanges('palmon', 'togemon', at)
      .find((change) => change.kind === 'basic')
      ?.shifts.map((shift) => shift.label),
  ).toEqual(['Intervalo', 'Energia'])
})

test('an evolution shows the passive when it reads differently, and never one the new form lacks', () => {
  const at = { ski: 120, level: 45 }
  // PAS4: Golemon waits for its passive, as Gotsumon does.
  expect(moveChanges('gotsumon', 'golemon', at).map((change) => change.kind)).not.toContain('trait')
  const trait = moveChanges('gabumon', 'garurumon', at).find((change) => change.kind === 'trait')
  expect(trait).toMatchObject({
    name: texts.traits.garurumon,
    lines: [describeTrait(sheet('garurumon'))],
    fresh: true,
  })
})
