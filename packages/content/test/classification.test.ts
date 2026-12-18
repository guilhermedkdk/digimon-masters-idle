import { expect, test } from 'vitest'
import { classification, emblemArt, texts, world } from '../src'

test('every form of the world has an element and a subspecies, and nothing else does', () => {
  expect(Object.keys(classification).sort()).toEqual(Object.keys(world.species).sort())
})

test('every element and subspecies in use has a name and an emblem', () => {
  for (const { element, subspecies } of Object.values(classification)) {
    expect(texts.elements[element]).toBeTruthy()
    expect(texts.subspecies[subspecies]).toBeTruthy()
    expect(emblemArt.element[element]).toBeTruthy()
    expect(emblemArt.subspecies[subspecies]).toBeTruthy()
  }
})

test('the seven decisions of GDD 4.2 hold (CLASS01 to CLASS07)', () => {
  expect(classification.weregarurumon?.element).toBe('ice')
  for (const id of ['gabumonblack', 'garurumonblack', 'weregarurumonblack']) {
    expect(classification[id]?.element).toBe('darkness')
  }
  for (const id of ['angemon', 'magnaangemon', 'angewomon']) {
    expect(classification[id]?.subspecies).toBe('celestial')
  }
  for (const id of ['patamon', 'salamon', 'gatomon']) {
    expect(classification[id]?.subspecies).toBe('beast')
  }
  expect(classification.rapidmon).toEqual({ element: 'steel', subspecies: 'beast' })
  expect(classification.megaseadramon).toEqual({ element: 'lightning', subspecies: 'aquatic' })
  expect(classification.etemon).toEqual({ element: 'darkness', subspecies: 'beast' })
  expect(classification.gogmamon).toEqual({ element: 'earth', subspecies: 'rock' })
  for (const id of ['metalgreymon', 'wargrowlmon']) {
    expect(classification[id]).toEqual({ element: 'fire', subspecies: 'dragon' })
  }
})

test('the counts match the distribution of the ratified registry (GDD 1.9 annex)', () => {
  const count = (pick: 'element' | 'subspecies') => {
    const counts: Record<string, number> = {}
    for (const each of Object.values(classification)) {
      counts[each[pick]] = (counts[each[pick]] ?? 0) + 1
    }
    return counts
  }
  expect(count('element')).toEqual({
    fire: 11,
    light: 8,
    ice: 5,
    wind: 11,
    lightning: 4,
    earth: 5,
    water: 4,
    wood: 3,
    steel: 1,
    darkness: 12,
  })
  expect(count('subspecies')).toEqual({
    aquatic: 6,
    devil: 5,
    insect: 5,
    celestial: 3,
    beast: 16,
    dragon: 17,
    plant: 3,
    rock: 5,
    bird: 4,
  })
})
