// The app's look, calligraphy: one gaiwan brushed in sumi ink on old kraft paper (DESIGN.md).
import { useEffect, useRef, useState } from 'react'
import { PourStream, Wash } from '@/components/alert'
import { BrewNote } from '@/components/brew-note'
import { BrushButton, ScrapButton } from '@/components/buttons'
import { CloseMark } from '@/components/close-mark'
import { Drawing } from '@/components/drawing'
import { Gaiwan } from '@/components/gaiwan'
import { InkWater } from '@/components/ink-water'
import { PaintedTimer } from '@/components/painted-timer'
import { Paper } from '@/components/paper'
import { Scroll } from '@/components/scroll'
import { SteepCount } from '@/components/steep-count'
import { TeaFlight } from '@/components/tea-flight'
import { TeaScroll } from '@/components/tea-scroll'
import { Slider } from '@/components/ui/slider'
import { GRAMS, MLS, TEMPS, TEAS, mlLabel } from '@/data/teas'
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

export function Ink({ app }) {
  const { state, now, tea, steeping, running, stage, lid, piece, share, left, next, check, showPour, showDiscard, showFinish } = app
  const { alertAt, pouredAt, pickedAt, flight, quiet, screen } = app
  const age = paperAge(state, now)
  const ware = useRef(null)
  const name = useRef(null)
  const sheet = useRef(null)
  const [ring, setRing] = useState(null) // the last tap on the gaiwan or the bare paper: { at, x, y }
  const ripple = (x, y) => setRing({ at: Date.now(), x, y })
  const [drawn, setDrawn] = useState(false) // there's something of yours on the paper
  const [wipedAt, setWipedAt] = useState(null)
  const wipe = () => {
    setDrawn(false)
    setWipedAt(Date.now())
  }
  // a new tea starts on a clean sheet
  const wasSteeping = useRef(false)
  useEffect(() => {
    if (wasSteeping.current && !tea) wipe()
    wasSteeping.current = steeping
  }, [steeping, tea])
  const [hintReady, setHintReady] = useState(false) // once the gaiwan has painted
  useEffect(() => {
    const id = setTimeout(() => setHintReady(true), 1200)
    return () => clearTimeout(id)
  }, [])
  // the gaiwan can be tapped only when that does something
  const tappable = screen === 'start' || showPour
  const tapWare = () => {
    if (showPour) app.pour()
    else if (screen === 'start') {
      const box = ware.current.getBoundingClientRect()
      ripple(box.left + box.width / 2, box.top + box.height * 0.6)
      app.openList()
    }
  }

  const aside = state.listOpen || (Boolean(tea) && !steeping) // gaiwan on the right while choosing
  const started = Boolean(tea) || state.listOpen // past the start screen
  const showHint = !started && hintReady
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
      ref={sheet}
      className="paper-bg relative h-full overflow-clip bg-paper"
      style={{ '--paper': paperColor(age) }}
      data-age={age.toFixed(3)}
      data-arriving={app.arriving}
    >
      <Paper age={age} />
      <div className="grain" aria-hidden="true" />
      <InkWater steep={state} running={running} colour={(tea ?? TEAS[0]).colour} ring={ring} ware={ware} />
      <Drawing sheet={sheet} wipedAt={wipedAt} onDrawn={() => setDrawn(true)} onTap={ripple} />
      {/* the paper fills any screen; everything on it stays together in the middle of a very wide one */}
      <div
        data-stage
        className="relative mx-auto flex h-full max-w-[calc(1280*var(--u))] flex-col p-edge pt-[calc(var(--edge)+env(safe-area-inset-top))] pb-[calc(var(--edge)+env(safe-area-inset-bottom))]"
      >
      {leaving && <Scroll key={`leave-${leaving.key}`} piece={leaving.piece} share={leaving.share} done={false} leaving />}
      {/* a text's meaning waits until the pour-off has played, so it never sits under it */}
      {piece && <Scroll key={pieceKey} piece={piece} share={share} done={!running && !alertAt} />}

      {/* top: the tea name, or "Pick your tea" once the tea list is open; empty before the first tap */}
      <header className="relative z-10 h-[calc(140*var(--u))] shrink-0 wide:h-[calc(222*var(--u))]">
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
        <div className="mt-[calc(9*var(--u))] grid">
          <ScrapButton
            className="fade col-start-1 row-start-1 justify-self-start"
            data-show={showChange}
            aria-hidden={!showChange}
            tabIndex={showChange ? 0 : -1}
            onClick={app.openList}
          >
            change tea
          </ScrapButton>
          <ScrapButton
            className="fade col-start-1 row-start-1 justify-self-start"
            data-show={showDiscard}
            aria-hidden={!showDiscard}
            tabIndex={showDiscard ? 0 : -1}
            onClick={app.discard}
          >
            discard steep
          </ScrapButton>
        </div>
      </header>

      {/* top right: finish, a brushed ✕, only when the timer isn't running; then the quiet ones */}
      <ScrapButton
        cut={1}
        className="btn-square fade absolute right-edge top-[calc(20*var(--u)+env(safe-area-inset-top))] z-20"
        data-show={showFinish}
        aria-hidden={!showFinish}
        tabIndex={showFinish ? 0 : -1}
        aria-label="finish"
        title="finish"
        onClick={app.finish}
      >
        <CloseMark />
      </ScrapButton>
      <div className="pointer-events-none absolute right-edge top-[calc(76*var(--u)+env(safe-area-inset-top))] z-20 flex flex-col items-end gap-[calc(8*var(--u))] wide:top-auto wide:bottom-[calc(28*var(--u))] wide:flex-col-reverse">
        {/* sound: from the first Pour on, when there's something to hear */}
        <ScrapButton cut={2} className="fade pointer-events-auto" data-show={steeping} aria-hidden={!steeping} tabIndex={steeping ? 0 : -1} onClick={app.toggleSound}>
          {quiet ? 'unmute' : 'mute'}
        </ScrapButton>
        {/* takes your own brush strokes off the paper */}
        <ScrapButton cut={0} className="fade pointer-events-auto" data-show={drawn} aria-hidden={!drawn} tabIndex={drawn ? 0 : -1} onClick={wipe}>
          wipe
        </ScrapButton>
      </div>

      {/* which steep this is, under the discard button */}
      <div className="pointer-events-none absolute left-edge top-[calc(178*var(--u)+env(safe-area-inset-top))] z-10 wide:top-[calc(268*var(--u))]">
        <SteepCount steep={state.steep} running={running} show={steeping} />
      </div>

      {/* the timer, painted by the brush: on the left beside the calligraphy on a phone, top centre
          on a laptop. Shown only while it counts down */}
      <div
        className="fade fade-timer pointer-events-none absolute left-edge top-[calc(226*var(--u)+env(safe-area-inset-top))] z-10 wide:left-1/2 wide:top-[calc(26*var(--u))]"
        data-show={running}
        aria-hidden={!running}
        aria-live="polite"
      >
        <PaintedTimer left={left} running={running} />
      </div>

      <section className="relative z-10 flex flex-1 items-center">
        {/* left: tea list, then sliders, then the timer */}
        <div className="relative w-[56%] max-w-[calc(420*var(--u))] wide:max-w-[calc(560*var(--u))] self-stretch">
          <TeaScroll open={state.listOpen} picked={flight ? tea.id : null} onPick={app.pickTea} />

          <div
            className="fade absolute inset-0 flex flex-col justify-center gap-[calc(12*var(--u))] pr-4 pb-[calc(84*var(--u))] wide:gap-[calc(6*var(--u))] wide:pb-[calc(54*var(--u))]"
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
            <BrushButton className="pour mt-[calc(10*var(--u))] self-start whitespace-nowrap" tabIndex={showChange ? 0 : -1} onClick={app.pour}>
              <PourWord seconds={next} />
            </BrushButton>
          </div>
        </div>

        {/* the brew check: a red dot and one line, along the bottom, only while setting up */}
        <BrewNote check={check} show={showChange} />

        {/* the gaiwan: centre at first, right for the list and sliders, back to centre once you Pour */}
        <div
          className="ware pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-center"
          style={{ transform: aside ? `translateX(${state.listOpen ? 'var(--list-aside)' : 'var(--set-aside)'})` : steeping ? 'translateY(var(--steep-drop))' : 'none' }}
        >
          <div className="pointer-events-auto relative flex flex-col items-center gap-[calc(12*var(--u))]">
            {alertAt && <PourStream key={alertAt} />}
            {/* the start screen's name and what the app is, above the gaiwan, gone once you tap it */}
            <div
              className="fade absolute bottom-full mb-[calc(24*var(--u))] flex flex-col items-center whitespace-nowrap"
              data-show={!started}
              aria-hidden={started}
            >
              <h1 className="t-name m-0 font-normal text-ink">Steep by steep</h1>
              <p className="t-word tagline m-0 text-ink-muted">a steep timer for Chinese tea</p>
            </div>
            <button
              ref={ware}
              className="tilt block disabled:pointer-events-none"
              disabled={!tappable}
              data-lid={lid}
              data-aside={state.listOpen ? 'list' : aside ? 'setup' : undefined}
              onClick={tapWare}
              aria-label={showPour ? 'Pour' : 'gaiwan'}
            >
              <Gaiwan paint={!started} stage={stage} tea={tea} setup={state.setup} steep={state} pouredAt={pouredAt} pickedAt={pickedAt} tippedAt={alertAt} />
            </button>
            {/* between steeps Pour, or on the start screen "tap to brew", in the same spot under the gaiwan */}
            <div className="grid justify-items-center">
              <BrushButton
                className="pour fade col-start-1 row-start-1 whitespace-nowrap"
                data-show={showPour && steeping}
                aria-hidden={!(showPour && steeping)}
                onClick={app.pour}
                tabIndex={showPour && steeping ? 0 : -1}
              >
                <PourWord seconds={next} />
              </BrushButton>
              <BrushButton
                className="pour fade col-start-1 row-start-1 self-center whitespace-nowrap"
                data-show={showHint}
                aria-hidden={!showHint}
                onClick={tapWare}
                tabIndex={showHint ? 0 : -1}
              >
                tap to brew
              </BrushButton>
            </div>
          </div>
        </div>
      </section>
      </div>
      {flight && <TeaFlight key={flight.at} at={flight.at} tea={tea} grams={flight.grams} from={flight.from} name={name} ware={ware} />}
      {alertAt && <Wash key={alertAt} />}
    </main>
  )
}
