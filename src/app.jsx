import { useEffect, useReducer, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { PourStream, POUR_MS, Wash } from '@/components/alert'
import { BrewNote } from '@/components/brew-note'
import { CloseMark } from '@/components/close-mark'
import { Gaiwan } from '@/components/gaiwan'
import { InkWater } from '@/components/ink-water'
import { Paper } from '@/components/paper'
import { Scroll } from '@/components/scroll'
import { TeaFlight } from '@/components/tea-flight'
import { TeaScroll } from '@/components/tea-scroll'
import { pieceById } from '@/data/scrolls'
import { writtenShare } from '@/lib/scrolls'
import { Slider } from '@/components/ui/slider'
import { teaById, GRAMS, MLS, TEMPS, mlLabel } from '@/data/teas'
import { loadSetup, saveSetup, loadSession, saveSession, loadTapped, saveTapped, loadQuiet, saveQuiet } from '@/lib/storage'
import { reduce, canPour, canDiscard, canFinish, isRunning, secondsLeft, resume, toSaved } from '@/lib/session'
import { paperAge, paperColor } from '@/lib/age'
import { brewCheck } from '@/lib/brew'
import { createSound } from '@/lib/sound'
import { createAwake } from '@/lib/awake'
import { flightEndsAt, LID_OFF_MS, stillMotion } from '@/lib/motion'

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

// the tea name stays quiet in half ink; the tea list's title "Pick your tea" is bold, full ink
function TeaName({ name, bold = false }) {
  const [first, ...rest] = name.split(' ')
  const tone = bold ? 'num-bold text-ink' : 'text-ink-muted'
  return (
    <h2 className="t-name m-0 font-normal">
      <span data-name-word className={`block ${tone}`}>{first}</span>
      <span data-name-word className={`block ${tone}`}>{rest.join(' ')}</span>
    </h2>
  )
}

// the amount in bold, the unit smaller and quieter after a gap, so "6 g" never reads as "69"
function SliderValue({ text }) {
  const [, num, unit] = text.match(/^(\d+)\s*(.*)$/) ?? [null, text, '']
  // a changed amount rolls in: from below when it goes up, from above when it goes down
  const [seen, setSeen] = useState({ num, roll: '' })
  if (seen.num !== num) setSeen({ num, roll: Number(num) > Number(seen.num) ? 'roll-up' : 'roll-down' })
  return (
    <div className="t-num text-ink">
      <span key={num} className={`num-bold inline-block ${seen.roll}`}>
        {num}
      </span>
      {unit && <span className="unit">{unit}</span>}
    </div>
  )
}

function SetupSlider({ label, values, value, onChange, format }) {
  const i = Math.max(0, values.indexOf(value))
  return (
    <div>
      <SliderValue text={format(value)} />
      <Slider
        aria-label={label}
        min={0}
        max={values.length - 1}
        step={1}
        value={[i]}
        onValueChange={([j]) => onChange(values[j])}
      />
    </div>
  )
}

export default function App() {
  const [state, dispatch] = useReducer(reduce, undefined, () => resume(loadSetup(), loadSession(), Date.now()))
  const [, force] = useState(0)
  const running = isRunning(state, Date.now())
  const now = useNow(running)
  const tea = state.teaId ? teaById(state.teaId) : null
  const steeping = state.steep > 0
  const left = secondsLeft(state, now)
  const age = paperAge(state, now)
  const [sound] = useState(createSound)
  const [quiet, setQuiet] = useState(loadQuiet)
  const awake = useRef(null)
  const [alertAt, setAlertAt] = useState(null) // when the last pour-off alert started
  const lastDiscard = useRef(0)
  const ware = useRef(null)
  const [pouredAt, setPouredAt] = useState(null) // the last tap on Pour: the water falls once, never after a reload
  const [lidOff, setLidOff] = useState(false)
  const name = useRef(null)
  const [flight, setFlight] = useState(null) // the picked tea on its way from the scroll: { at, from, grams }
  useEffect(() => {
    if (!flight) return
    const id = setTimeout(() => setFlight(null), flightEndsAt(flight.grams))
    return () => clearTimeout(id)
  }, [flight])
  const [pickedAt, setPickedAt] = useState(null)
  const [ringAt, setRingAt] = useState(null) // the last tap on the gaiwan that opened the tea list
  useEffect(() => {
    if (!pouredAt) return
    setLidOff(true)
    const id = setTimeout(() => setLidOff(false), LID_OFF_MS)
    return () => clearTimeout(id)
  }, [pouredAt])
  useEffect(() => {
    if (state.listOpen) sound.prepare()
  }, [state.listOpen, sound])
  // the start screen's "tap to brew": once the gaiwan has painted, until the first ever tap
  const [tapped, setTapped] = useState(loadTapped)
  const [hintReady, setHintReady] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setHintReady(true), 2400)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    if (!state.listOpen || tapped) return
    saveTapped()
    setTapped(true)
  }, [state.listOpen, tapped])

  // at 0: the alert plays twice and the bell rings once; nothing counts the overtime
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

  // the alert clears itself after its two plays
  useEffect(() => {
    if (!alertAt) return
    const id = setTimeout(() => setAlertAt(null), POUR_MS)
    return () => clearTimeout(id)
  }, [alertAt])

  useEffect(() => saveSetup(state.setup), [state.setup])
  // the session is kept for coming back; nothing is kept before the first Pour
  useEffect(() => saveSession(toSaved(state)), [state.teaId, state.pours, state.setup])
  // the screen may sleep again once the session ends (finish, or discarding steep 1)
  useEffect(() => {
    if (state.steep > 0) return
    awake.current?.stop()
    sound.stopNature()
  }, [state.steep, sound])

  const setSetup = (part) => dispatch({ type: 'setSetup', setup: part })
  const pickTea = (t, from) => {
    const at = Date.now()
    // on the page before the tea changes, so the title and sliders already know to wait for it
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
  const tapWare = () => {
    if (canPour(state) && !running) pour()
    else if (!steeping && !state.listOpen) {
      setRingAt(Date.now())
      dispatch({ type: 'openList' })
    }
  }

  // the browser's Back button steps back one screen instead of leaving the site: while
  // you're past the start screen, one extra history entry sits on top to catch it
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
  const tapAnywhere = (e) => {
    if (anywhere && screen === 'start' && !e.target.closest('button')) tapWare()
  }
  const guard = useRef(false)
  const [backs, setBacks] = useState(0)
  useEffect(() => {
    const onBack = () => {
      guard.current = false
      setAlertAt(null)
      dispatch({ type: 'back', now: Date.now() })
      setBacks((n) => n + 1)
    }
    addEventListener('popstate', onBack)
    return () => removeEventListener('popstate', onBack)
  }, [])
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
  const flying = Boolean(flight) && stage === 'setup'
  const lid = stage === 'setup' ? 'lifted' : stage === 'steep' && lidOff ? 'off' : alertAt ? 'ajar' : 'on'

  const aside = state.listOpen || (Boolean(tea) && !steeping) // gaiwan on the right while choosing
  const started = Boolean(tea) || state.listOpen // past the start screen
  const showPour = canPour(state) && !running
  const showHint = !started && !tapped && hintReady
  const showChange = Boolean(tea) && !steeping && !state.listOpen
  const check = brewCheck(tea, state.setup)
  const showDiscard = canDiscard(state)
  const showFinish = canFinish(state, now)
  // this steep's calligraphy, and the last one fading out for a moment after Pour
  const piece = steeping ? pieceById(state.pours.at(-1).piece) : null
  const pieceKey = piece ? `${state.steep}-${piece.id}` : null
  const share = piece ? writtenShare(state, now, piece) : 0
  const shownPiece = useRef(null)
  const [leaving, setLeaving] = useState(null) // the piece fading out after Pour, discard or finish
  useEffect(() => {
    const prev = shownPiece.current
    shownPiece.current = piece ? { key: pieceKey, piece, share } : null
    if (!prev || prev.key === pieceKey) return
    setLeaving(prev)
    const id = setTimeout(() => setLeaving(null), 500)
    return () => clearTimeout(id)
  }, [pieceKey]) // eslint-disable-line react-hooks/exhaustive-deps
  // remember how far the piece got, so a discarded steep fades out half-written and never shows its ending
  useEffect(() => {
    if (shownPiece.current) shownPiece.current.share = share
  })

  return (
    <main
      className="paper-bg relative h-full overflow-clip bg-paper"
      style={{ '--paper': paperColor(age) }}
      data-age={age.toFixed(3)}
      data-arriving={Boolean(flight)}
      data-anywhere={anywhere}
      onClick={tapAnywhere}
    >
      <Paper age={age} />
      <div className="grain" aria-hidden="true" />
      <InkWater steep={state} running={running} ringAt={ringAt} ware={ware} />
      {/* the paper fills any screen; everything on it stays together in the middle of a very wide one */}
      <div
        data-stage
        className="relative mx-auto flex h-full max-w-[1280px] flex-col p-edge pt-[calc(var(--edge)+env(safe-area-inset-top))] pb-[calc(var(--edge)+env(safe-area-inset-bottom))]"
      >
      {leaving && <Scroll key={`leave-${leaving.key}`} piece={leaving.piece} share={leaving.share} done={false} leaving />}
      {/* a text's meaning waits until the pour-off has played, so it never sits under it */}
      {piece && <Scroll key={pieceKey} piece={piece} share={share} done={!running && !alertAt} />}

      {/* top: the tea name, or "Pick your tea" once the tea list is open; empty before the first tap */}
      <header className="relative z-10 h-[140px] shrink-0 lg:h-[226px] short:h-[180px]">
        {/* two titles in the same spot, so one fades out before the other fades in */}
        <div className="grid">
          <div className="fade col-start-1 row-start-1" data-show={state.listOpen} aria-hidden={!state.listOpen}>
            <TeaName name="Pick your tea" bold />
          </div>
          <div ref={name} className="fade fade-name col-start-1 row-start-1" data-show={Boolean(tea) && !state.listOpen} aria-hidden={!tea || state.listOpen}>
            {tea && <TeaName name={tea.name} />}
          </div>
        </div>
        {/* always takes its space, so nothing below moves when the words under the name change */}
        <div className="mt-1.5 grid">
          <button
            className="t-word slip slip-left fade col-start-1 row-start-1 justify-self-start"
            data-show={showChange}
            aria-hidden={!showChange}
            tabIndex={showChange ? 0 : -1}
            onClick={() => dispatch({ type: 'openList' })}
          >
            change tea
          </button>
          <button
            className="t-word slip slip-left fade col-start-1 row-start-1 justify-self-start"
            data-show={showDiscard}
            aria-hidden={!showDiscard}
            tabIndex={showDiscard ? 0 : -1}
            onClick={discard}
          >
            discard steep
          </button>
        </div>
      </header>

      {/* finish: a brushed ✕ on a slip off the right edge, only when the timer isn't running */}
      <button
        className="slip slip-right fade absolute right-0 top-[calc(16px+env(safe-area-inset-top))] z-20 flex h-12 items-center lg:top-7 lg:h-16"
        data-show={showFinish}
        aria-hidden={!showFinish}
        tabIndex={showFinish ? 0 : -1}
        aria-label="finish"
        title="finish"
        onClick={finish}
      >
        <CloseMark />
      </button>

      {/* sound: from the first Pour on, when there's something to hear */}
      <button
        className="t-word slip slip-right fade absolute right-0 top-[calc(76px+env(safe-area-inset-top))] z-20 lg:top-auto lg:bottom-8"
        data-show={steeping}
        aria-hidden={!steeping}
        tabIndex={steeping ? 0 : -1}
        onClick={() => setQuiet((q) => !q)}
      >
        {quiet ? 'unmute' : 'mute'}
      </button>

      {/* the timer: top centre, shown only while it counts down */}
      <div
        className="fade fade-timer pointer-events-none absolute left-1/2 top-[calc(168px+env(safe-area-inset-top))] z-10 lg:top-6"
        data-show={running}
        aria-hidden={!running}
        aria-live="polite"
      >
        <span key={left} className="t-timer tick block text-ink" data-testid="timer">
          {left}
        </span>
      </div>

      <section className="relative z-10 flex flex-1 items-center">
        {/* left: tea list, then sliders, then the timer */}
        <div className="relative w-[56%] max-w-[420px] lg:max-w-[560px] self-stretch">
          <TeaScroll open={state.listOpen} picked={flying ? tea.id : null} onPick={pickTea} />

          <div
            className="fade absolute inset-0 flex flex-col justify-center gap-4 pr-4 lg:pb-[70px] short:gap-1 short:pb-[96px]"
            data-show={Boolean(tea) && !state.listOpen && !steeping}
            aria-hidden={!(tea && !state.listOpen && !steeping)}
          >
            <SetupSlider
              label="grams of leaf"
              values={GRAMS}
              value={state.setup.grams}
              onChange={(grams) => setSetup({ grams })}
              format={(g) => `${g} g`}
            />
            <SetupSlider
              label="teaware size"
              values={MLS}
              value={state.setup.ml}
              onChange={(ml) => setSetup({ ml })}
              format={mlLabel}
            />
            <SetupSlider
              label="water temperature"
              values={TEMPS}
              value={state.setup.temp}
              onChange={(temp) => setSetup({ temp })}
              format={(c) => `${c} °C`}
            />
          </div>
        </div>

        {/* the brew check: a red dot and one line, along the bottom, only while setting up */}
        <BrewNote check={check} show={showChange} />

        {/* the gaiwan: centre at first, right for the list and sliders, back to centre once you Pour */}
        <div
          className="ware pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-center"
          style={{ transform: aside ? 'translateX(min(28%, 260px))' : steeping ? 'translateY(var(--steep-drop))' : 'none' }}
        >
          <div className="pointer-events-auto relative flex flex-col items-center gap-2">
            {alertAt && <PourStream key={alertAt} />}
            {/* the start screen's name and what the app is, above the gaiwan, gone once you tap it */}
            <div
              className="fade absolute bottom-full mb-6 flex flex-col items-center whitespace-nowrap"
              data-show={!started}
              aria-hidden={started}
            >
              <h1 className="t-name m-0 font-normal text-ink">Steep by steep</h1>
              <p className="t-word m-0 text-[22px] text-ink-muted lg:text-[28px]">a steep timer for Chinese tea</p>
            </div>
            <button
              ref={ware}
              className="tilt block"
              data-pouring={Boolean(alertAt)}
              data-lid={lid}
              data-aside={Boolean(aside)}
              onClick={tapWare}
              aria-label={showPour ? 'Pour' : 'gaiwan'}
            >
              <Gaiwan paint={!started} stage={stage} tea={tea} setup={state.setup} steep={state} pouredAt={pouredAt} pickedAt={pickedAt} tipping={Boolean(alertAt)} />
            </button>
            {/* Pour, or on the start screen "tap to brew", in the same spot under the gaiwan */}
            <div className="grid justify-items-center">
              <button
                className="t-word slip slip-mid fade col-start-1 row-start-1 text-[26px] lg:text-[44px]"
                data-show={showPour}
                aria-hidden={!showPour}
                onClick={pour}
                tabIndex={showPour ? 0 : -1}
              >
                Pour
              </button>
              <button
                className="t-word slip slip-mid fade col-start-1 row-start-1 self-center whitespace-nowrap"
                data-show={showHint}
                aria-hidden={!showHint}
                onClick={tapWare}
                tabIndex={showHint ? 0 : -1}
              >
                tap to brew
              </button>
            </div>
          </div>
        </div>
      </section>
      </div>
      {flying && <TeaFlight key={flight.at} at={flight.at} tea={tea} grams={flight.grams} from={flight.from} name={name} ware={ware} />}
      {alertAt && <Wash key={alertAt} />}
    </main>
  )
}
