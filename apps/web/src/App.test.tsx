import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './App'

test('home shows the game title and the fan project notice', () => {
  render(<App />)

  expect(screen.getByRole('heading', { name: 'Digimon Masters Idle' })).toBeDefined()
  expect(screen.getByText('Projeto de fã')).toBeDefined()
})
