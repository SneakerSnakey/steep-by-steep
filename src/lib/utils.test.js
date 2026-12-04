import { expect, test } from 'vitest'
import { cn } from './utils.js'

test('cn joins class names', () => {
  expect(cn('a', false && 'b', 'c')).toBe('a c')
})
