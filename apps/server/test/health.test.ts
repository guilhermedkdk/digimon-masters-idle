import type { FastifyInstance } from 'fastify'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { buildApp } from '../src/app'

let app: FastifyInstance

beforeEach(() => {
  app = buildApp({ logger: false })
})

afterEach(async () => {
  await app.close()
})

test('health answers ok', async () => {
  const response = await app.inject({ method: 'GET', url: '/api/health' })

  expect(response.statusCode).toBe(200)
  expect(response.json()).toEqual({ status: 'ok' })
})
