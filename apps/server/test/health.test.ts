import { afterEach, beforeEach, expect, test } from 'vitest'
import { startServer, type TestServer } from './harness'

let server: TestServer

beforeEach(async () => {
  server = await startServer()
})

afterEach(async () => {
  await server.close()
})

test('health answers ok', async () => {
  const response = await server.app.inject({ method: 'GET', url: '/api/health' })

  expect(response.statusCode).toBe(200)
  expect(response.json()).toEqual({ status: 'ok' })
})
