import { expect, test } from 'vitest'
import { dropIndex, moveItem, shiftOf, travel } from './reorder'

test('an item moves to its new place and the others close up behind it', () => {
  expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
  expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
  expect(moveItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'b', 'c'])
  expect(moveItem(['a', 'b'], 5, 0)).toEqual(['a', 'b'])
})

// Three cards of 100 with a gap of 10, as the rail stands.
const rail = [
  { start: 0, end: 100 },
  { start: 110, end: 210 },
  { start: 220, end: 320 },
]

test('a dragged card lands past each card whose middle its edge has crossed', () => {
  expect(dropIndex(rail, 0, 0)).toBe(0)
  expect(dropIndex(rail, 0, 59)).toBe(0)
  expect(dropIndex(rail, 0, 60)).toBe(1)
  expect(dropIndex(rail, 2, -59)).toBe(2)
  expect(dropIndex(rail, 2, -60)).toBe(1)
})

test('the end of the travel reaches the last place and the first one', () => {
  // The drag stops when the card's start meets the last card's start.
  expect(dropIndex(rail, 0, 220)).toBe(2)
  expect(dropIndex(rail.slice(0, 2), 0, 110)).toBe(1)
  expect(dropIndex(rail, 2, -220)).toBe(0)
})

test('a card that grew a second line of name is passed by its own size', () => {
  const tall = [
    { start: 0, end: 100 },
    { start: 110, end: 230 },
    { start: 240, end: 340 },
  ]
  expect(travel(tall, 0, 2)).toBe(130 + 110)
  expect(travel(tall, 2, 0)).toBe(-(110 + 130))
  expect(travel(tall, 1, 1)).toBe(0)
  expect(dropIndex(tall, 1, 110)).toBe(2)
})

test('the cards between the old place and the new one step aside by one place', () => {
  expect([0, 1, 2].map((index) => shiftOf(index, 0, 2, 100))).toEqual([0, -100, -100])
  expect([0, 1, 2].map((index) => shiftOf(index, 2, 0, 100))).toEqual([100, 100, 0])
  expect([0, 1, 2].map((index) => shiftOf(index, 1, 1, 100))).toEqual([0, 0, 0])
})
