// Keeps the screen from sleeping from the first Pour on (the browser's Screen Wake Lock).
// The browser drops the lock when the tab is hidden, so it's asked for again on return.

export function createAwake(nav = globalThis.navigator, doc = globalThis.document) {
  let wanted = false
  const ask = async () => {
    if (!nav?.wakeLock || doc?.visibilityState !== 'visible') return
    try {
      await nav.wakeLock.request('screen')
    } catch {
      // battery saver or an unsupported browser: the timer still works
    }
  }
  doc?.addEventListener?.('visibilitychange', () => {
    if (wanted) ask()
  })
  return {
    start() {
      if (wanted) return
      wanted = true
      ask()
    },
    get on() {
      return wanted
    },
  }
}
