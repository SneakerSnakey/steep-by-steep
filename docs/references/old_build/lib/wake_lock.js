// Keeps the screen awake from the first Pour until the session ends.
let sentinel = null
let wanted = false

async function request() {
  if (!wanted || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return
  try {
    sentinel = await navigator.wakeLock.request('screen')
    sentinel.addEventListener('release', () => {
      sentinel = null
    })
  } catch {
    /* not allowed right now (e.g. low battery mode) */
  }
}

document.addEventListener('visibilitychange', () => {
  if (wanted && !sentinel) request()
})

export function keepAwake() {
  wanted = true
  if (!sentinel) request()
}

export function letSleep() {
  wanted = false
  sentinel?.release().catch(() => {})
  sentinel = null
}
