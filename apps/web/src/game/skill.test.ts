import { world } from '@dmi/content'
import { expect, test } from 'vitest'
import { describeBasic, describeEffects, describeTiming } from './skill'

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
