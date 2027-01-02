import { expect, it } from 'vitest'
import { chineseNumber } from './chinese-number'

it('writes the steep number the way a seal would', () => {
  expect([1, 3, 10, 12, 20, 21, 47].map(chineseNumber)).toEqual(['一', '三', '十', '十二', '二十', '二十一', '四十七'])
})
