import { expect, test } from 'vitest'
import { readConfig } from '../src/config'

test('defaults bind to localhost and distrust proxy headers', () => {
  expect(readConfig({})).toEqual({ HOST: '127.0.0.1', PORT: 3000, TRUST_PROXY: false })
})

test('reads the container settings', () => {
  expect(readConfig({ HOST: '0.0.0.0', PORT: '3000', TRUST_PROXY: 'true' })).toEqual({
    HOST: '0.0.0.0',
    PORT: 3000,
    TRUST_PROXY: true,
  })
})

test('rejects a port that is not a number', () => {
  expect(() => readConfig({ PORT: 'abc' })).toThrow()
})
