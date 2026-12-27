// Everything the app does, whatever it looks like: the session, sound, saving, the browser's
// Back button and what the gaiwan shows. Each style (src/looks/) only draws it.
import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { teaById } from '@/data/teas'
import { pieceById } from '@/data/scrolls'
import { writtenShare } from '@/lib/scrolls'
import { loadSetup, saveSetup, loadSession, saveSession, loadTapped, saveTapped, loadQuiet, saveQuiet } from '@/lib/storage'
import { reduce, canPour, canDiscard, canFinish, isRunning, secondsLeft, resume, toSaved } from '@/lib/session'
import { steepSeconds } from '@/lib/steep'
import { brewCheck } from '@/lib/brew'
import { createSound } from '@/lib/sound'
import { createAwake } from '@/lib/awake'
import { flightEndsAt, LID_OFF_MS, POUR_OFF_MS, stillMotion } from '@/lib/motion'

const ANYWHERE_MS = 3400 // the gaiwan has painted itself by 2.4 s

// Redraws a few times a second while active; always reads the real clock.
function useNow(active) {
  const [, tick] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => tick((n) => n + 1), 200)
    return () => clearInterval(id)
  }, [active])
  return Date.now()
}

export function useTea() {
  const [state, dispatch] = useReducer(reduce, undefined, () => resume(loadSetup(), loadSession(), Date.now()))
  const running = isRunning(state, Date.now())
  const now = useNow(running)
  const tea = state.teaId ? teaById(state.teaId) : null
  const steeping = state.steep > 0
  const [sound] = useState(createSound)
  const [quiet, setQuiet] = useState(loadQuiet)
  const awake = useRef(null)
  const [alertAt, setAlertAt] = useState(null) // when the last pour-off started
  const lastDiscard = useRef(0)
  const [pouredAt, setPouredAt] = useState(null) // the last tap on Pour: the water falls once, never after a reload
  const [lidOff, setLidOff] = useState(false)
  const [flight, setFlight] = useState(null) // the picked tea on its way from the list: { at, from, grams }
  useEffect(() => {
    if (!flight) return
    const id = setTimeout(() => setFlight(null), flightEndsAt(flight.grams))
    return () => clearTimeout(id)
  }, [flight])
  const [pickedAt, setPickedAt] = useState(null)
  useEffect(() => {
    if (!pouredAt) return
    setLidOff(true)
    const id = setTimeout(() => setLidOff(false), LID_OFF_MS)
    return () => clearTimeout(id)
  }, [pouredAt])
  useEffect(() => {
    if (state.listOpen) sound.prepare()
  }, [state.listOpen, sound])
  // the start screen's "tap to brew": until the first ever tap
  const [tapped, setTapped] = useState(loadTapped)
  useEffect(() => {
    if (!state.listOpen || tapped) return
    saveTapped()
    setTapped(true)
  }, [state.listOpen, tapped])

  // at 0: it pours off and the bell rings once; nothing counts the overtime
  useEffect(() => {
    if (!state.endsAt) return
    const ms = state.endsAt - Date.now()
    if (ms <= 0) return
    const id = setTimeout(() => {
      setAlertAt(Date.now())
      sound.pourOff()
      sound.bell()
    }, ms + 20)
    return () => clearTimeout(id)
  }, [state.endsAt, sound])
  useEffect(() => {
    sound.setQuiet(quiet)
    saveQuiet(quiet)
  }, [quiet, sound])
  useEffect(() => {
    if (!alertAt) return
    const id = setTimeout(() => setAlertAt(null), POUR_OFF_MS)
    return () => clearTimeout(id)
  }, [alertAt])

  useEffect(() => saveSetup(state.setup), [state.setup])
  // the session is kept for coming back; nothing is kept before the first Pour
  useEffect(() => saveSession(toSaved(state)), [state.teaId, state.pours, state.setup]) // eslint-disable-line react-hooks/exhaustive-deps
  // the screen may sleep again once the session ends (finish, or discarding steep 1)
  useEffect(() => {
    if (state.steep > 0) return
    awake.current?.stop()
    sound.stopNature()
  }, [state.steep, sound])

  const openList = () => dispatch({ type: 'openList' })
  const setSetup = useCallback((part) => dispatch({ type: 'setSetup', setup: part }), [])
  const pickTea = (t, from) => {
    const at = Date.now()
    // on the page before the tea changes, so the next screen already knows to wait for it
    if (!stillMotion()) flushSync(() => setFlight({ at, from, grams: state.setup.grams }))
    setPickedAt(at)
    dispatch({ type: 'pickTea', teaId: t.id })
  }
  const pour = () => {
    // sound and screen-awake can only be switched on from a tap, so Pour does it
    sound.unlock()
    sound.pourIn()
    sound.startNature()
    awake.current ??= createAwake()
    awake.current.start()
    setAlertAt(null)
    setPouredAt(Date.now())
    dispatch({ type: 'pour', now: Date.now() })
  }
  const discard = () => {
    // a double tap takes back one steep, not two: the words take a moment to settle
    if (Date.now() - lastDiscard.current < 900) return
    lastDiscard.current = Date.now()
    setAlertAt(null)
    dispatch({ type: 'discard' })
  }
  const finish = () => {
    setAlertAt(null)
    dispatch({ type: 'finish', now: Date.now() })
  }
  const back = useCallback(() => {
    setAlertAt(null)
    dispatch({ type: 'back', now: Date.now() })
  }, [])

  const screen = steeping ? 'steep' : state.listOpen ? 'list' : state.teaId ? 'setup' : 'start'
  // the start screen: a second after the gaiwan has painted itself, a tap anywhere opens the tea list
  const [anywhere, setAnywhere] = useState(false)
  useEffect(() => {
    if (screen !== 'start') return
    const id = setTimeout(() => setAnywhere(true), ANYWHERE_MS)
    return () => {
      clearTimeout(id)
      setAnywhere(false)
    }
  }, [screen])

  // the browser's Back button steps back one screen instead of leaving the site: while
  // you're past the start screen, one extra history entry sits on top to catch it
  const guard = useRef(false)
  const [backs, setBacks] = useState(0)
  useEffect(() => {
    const onBack = () => {
      guard.current = false
      back()
      setBacks((n) => n + 1)
    }
    addEventListener('popstate', onBack)
    return () => removeEventListener('popstate', onBack)
  }, [back])
  useEffect(() => {
    if (screen !== 'start' && !guard.current) {
      history.pushState({ steep: true }, '')
      guard.current = true
    } else if (screen === 'start' && guard.current) {
      // back on the start screen from inside the app (finish): drop the extra entry
      guard.current = false
      history.back()
    }
  }, [screen, backs])

  // what the gaiwan shows inside, and where its lid is
  const stage = steeping ? (running ? 'steep' : 'rest') : tea && !state.listOpen ? 'setup' : 'empty'
  const lid = stage === 'setup' ? 'lifted' : stage === 'steep' && lidOff ? 'off' : alertAt ? 'ajar' : 'on'
  const showPour = canPour(state) && !running
  // this steep's calligraphy
  const piece = steeping ? pieceById(state.pours.at(-1).piece) : null

  return {
    state, now, tea, steeping, running, screen, stage, lid, piece, anywhere, tapped,
    left: secondsLeft(state, now),
    next: tea ? steepSeconds(tea, state.setup, state.steep + 1) : null, // the coming steep's seconds
    check: brewCheck(tea, state.setup),
    share: piece ? writtenShare(state, now, piece) : 0,
    showPour,
    showDiscard: canDiscard(state),
    showFinish: canFinish(state, now),
    alertAt, pouredAt, pickedAt, quiet,
    flight: stage === 'setup' ? flight : null,
    arriving: Boolean(flight),
    openList, setSetup, pickTea, pour, discard, finish, back,
    toggleSound: () => setQuiet((q) => !q),
  }
}
