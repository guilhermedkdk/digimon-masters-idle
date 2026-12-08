import { world } from '@dmi/content'
import { expect, test } from 'vitest'
import { describeBasic, describeEffects, describeTiming, describeTraits } from './skill'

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
  // Blue Blaster lasts 4 s at the reference SKI and longer above it (D42).
  const gabumon = sheet('gabumon')
  const reference = describeEffects(gabumon, { ski: 65, level: 1 })
  expect(reference).toEqual(['DEF −30% no primeiro inimigo vivo por 4 s'])
  expect(describeEffects(gabumon, { ski: 100, level: 1 })).not.toEqual(reference)
  expect(describeEffects(sheet('paildramon'), { ski: 100, level: 1 })).toEqual([
    'Dano de 180% do SKI no inimigo com menos vida efetiva; se derrubar, repete no próximo com 80% do dano',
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
  expect(dot).toMatch(/; cada ponto de dano gasta 1,5 ponto de escudo$/)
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
