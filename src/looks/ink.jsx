// The main style, calligraphy: one gaiwan brushed in sumi ink on old kraft paper (DESIGN.md).
import { useEffect, useRef, useState } from 'react'
import { PourStream, Wash } from '@/components/alert'
import { BrewNote } from '@/components/brew-note'
import { CloseMark } from '@/components/close-mark'
import { Gaiwan } from '@/components/gaiwan'
import { InkWater } from '@/components/ink-water'
import { LookPicker } from '@/components/look-picker'
import { Paper } from '@/components/paper'
import { Scroll } from '@/components/scroll'
import { TeaFlight } from '@/components/tea-flight'
import { TeaScroll } from '@/components/tea-scroll'
import { Slider } from '@/components/ui/slider'
import { GRAMS, MLS, TEMPS, mlLabel } from '@/data/teas'
import { paperAge, paperColor } from '@/lib/age'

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

// a button's word with the coming steep's seconds, so you know them before you pour
function PourWord({ seconds }) {
  return (
    <>
      Pour <span className="num-in-words">{seconds}</span> s
    </>
  )
}

export function Ink({ app, look, onLook }) {
  const { state, now, tea, steeping, running, stage, lid, piece, share, anywhere, tapped, left, next, check, showPour, showDiscard, showFinish } = app
  const { alertAt, pouredAt, pickedAt, flight, quiet, screen } = app
  const age = paperAge(state, now)
  const ware = useRef(null)
  const name = useRef(null)
  const [ringAt, setRingAt] = useState(null) // the last tap on the gaiwan that opened the tea list
  const [hintReady, setHintReady] = useState(false) // once the gaiwan has painted
  useEffect(() => {
    const id = setTimeout(() => setHintReady(true), 2400)
    return () => clearTimeout(id)
  }, [])
  // the gaiwan can be tapped only when that does something
  const tappable = screen === 'start' || showPour
  const tapWare = () => {
    if (showPour) app.pour()
    else if (screen === 'start') {
      setRingAt(Date.now())
      app.openList()
    }
  }
  const tapAnywhere = (e) => {
    if (anywhere && screen === 'start' && !e.target.closest('button')) tapWare()
  }

  const aside = state.listOpen || (Boolean(tea) && !steeping) // gaiwan on the right while choosing
  const started = Boolean(tea) || state.listOpen // past the start screen
  const showHint = !started && !tapped && hintReady
  const showChange = Boolean(tea) && !steeping && !state.listOpen
  // this steep's calligraphy, and the last one fading out for a moment after Pour
  const pieceKey = piece ? `${state.steep}-${piece.id}` : null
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
      data-arriving={app.arriving}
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
            onClick={app.openList}
          >
            change tea
          </button>
          <button
            className="t-word slip slip-left fade col-start-1 row-start-1 justify-self-start"
            data-show={showDiscard}
            aria-hidden={!showDiscard}
            tabIndex={showDiscard ? 0 : -1}
            onClick={app.discard}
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
        onClick={app.finish}
      >
        <CloseMark />
      </button>

      {/* sound: from the first Pour on, when there's something to hear */}
      <button
        className="t-word slip slip-right fade absolute right-0 top-[calc(76px+env(safe-area-inset-top))] z-20 lg:top-auto lg:bottom-8"
        data-show={steeping}
        aria-hidden={!steeping}
        tabIndex={steeping ? 0 : -1}
        onClick={app.toggleSound}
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
          <TeaScroll open={state.listOpen} picked={flight ? tea.id : null} onPick={app.pickTea} />

          <div
            className="fade absolute inset-0 flex flex-col justify-center gap-[clamp(4px,1.6svh,16px)] pr-4 pb-[84px] lg:gap-2 lg:pb-[84px] short:gap-1 short:pb-[70px]"
            data-show={Boolean(tea) && !state.listOpen && !steeping}
            aria-hidden={!(tea && !state.listOpen && !steeping)}
          >
            <SetupSlider
              label="grams of leaf"
              values={GRAMS}
              value={state.setup.grams}
              onChange={(grams) => app.setSetup({ grams })}
              format={(g) => `${g} g`}
            />
            <SetupSlider
              label="teaware size"
              values={MLS}
              value={state.setup.ml}
              onChange={(ml) => app.setSetup({ ml })}
              format={mlLabel}
            />
            <SetupSlider
              label="water temperature"
              values={TEMPS}
              value={state.setup.temp}
              onChange={(temp) => app.setSetup({ temp })}
              format={(c) => `${c} °C`}
            />
            <button className="t-word slip slip-mid pour mt-2 self-start whitespace-nowrap lg:mt-4 short:mt-1" tabIndex={showChange ? 0 : -1} onClick={app.pour}>
              <PourWord seconds={next} />
            </button>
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
              className="tilt block disabled:pointer-events-none"
              disabled={!tappable}
              data-lid={lid}
              data-aside={Boolean(aside)}
              onClick={tapWare}
              aria-label={showPour ? 'Pour' : 'gaiwan'}
            >
              <Gaiwan paint={!started} stage={stage} tea={tea} setup={state.setup} steep={state} pouredAt={pouredAt} pickedAt={pickedAt} tippedAt={alertAt} />
            </button>
            {/* between steeps Pour, or on the start screen "tap to brew", in the same spot under the gaiwan */}
            <div className="grid justify-items-center">
              <button
                className="t-word slip slip-mid pour fade col-start-1 row-start-1 whitespace-nowrap"
                data-show={showPour && steeping}
                aria-hidden={!(showPour && steeping)}
                onClick={app.pour}
                tabIndex={showPour && steeping ? 0 : -1}
              >
                <PourWord seconds={next} />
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
      <LookPicker look={look} onLook={onLook} show={screen === 'start'} />
      </div>
      {flight && <TeaFlight key={flight.at} at={flight.at} tea={tea} grams={flight.grams} from={flight.from} name={name} ware={ware} />}
      {alertAt && <Wash key={alertAt} />}
    </main>
  )
}
