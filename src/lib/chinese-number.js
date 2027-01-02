// 1..99 as the characters on the steep's seal: 3 is 三, 12 is 十二, 20 is 二十.
const DIGITS = ' 一二三四五六七八九'

export function chineseNumber(n) {
  const [tens, ones] = [Math.floor(n / 10) % 10, n % 10]
  return `${tens > 1 ? DIGITS[tens] : ''}${tens > 0 ? '十' : ''}${ones > 0 ? DIGITS[ones] : ''}`
}
