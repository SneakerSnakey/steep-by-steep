// The water and night styles (DESIGN.md): the same app and the same gaiwan, with plain modern
// type for everything you read and tap. Calligraphy stays in the gaiwan and the pieces.
import { useEffect, useRef } from 'react'
import { Dial } from '@/components/dial'
import { DryBrush } from '@/components/dry-brush'
import { Gaiwan } from '@/components/gaiwan'
import { Ground } from '@/components/ground'
import { LookPicker } from '@/components/look-picker'
import { PourOff } from '@/components/pour-off'
import { Scroll } from '@/components/scroll'
import { TeaFlight } from '@/components/tea-flight'
import { TEAS, GRAMS, MLS, TEMPS } from '@/data/teas'
import { flightEndsAt, leafLandsAt, POUR_OFF_MS } from '@/lib/motion'

// each tea in a glass (water: light enough to read dark words on) and in the dark (night)
const TEA = {
  water: { green: '#b9c763', yellow: '#e2c251', white: '#e4d092', 'light-oolong': '#d0c257', 'dark-oolong': '#cc8440', red: '#c8693c', sheng: '#d3a03f', shu: '#a5714f' },
  night: { green: '#a3b23c', yellow: '#e3b62f', white: '#dcc27c', 'light-oolong': '#c9b22f', 'dark-oolong': '#c0662a', red: '#b3361c', sheng: '#c98f2b', shu: '#84452a' },
}
const AMOUNTS = [
  ['Leaf', 'g', GRAMS, 'grams'],
  ['Water', 'ml', MLS, 'ml'],
  ['Heat', '°C', TEMPS, 'temp'],
]
const cap = (s) => s[0].toUpperCase() + s.slice(1)

export function Modern({ app, look, onLook }) {
  const { state, tea, running, steeping, stage, lid, piece, share, left, next, check, alertAt, pouredAt, pickedAt, flight, quiet, anywhere } = app
  const night = look === 'night'
  const screen = steeping ? (running ? 'steep' : 'rest') : app.screen
  const colours = TEA[look]
  // the last seconds of a steep's life: the buttons wait until the tea has run out
  const pouring = screen === 'rest' && app.now - state.endsAt < POUR_OFF_MS
  const pot = useRef(null)
  const taps = useRef([])
  const shownTea = useRef(tea ?? TEAS[0]) // keeps its name while the screen fades out
  if (tea) shownTea.current = tea
  const colour = colours[shownTea.current.id]
  const warmth = { start: 0.35, list: 0.35, setup: 0.35 + (0.5 * (state.setup.temp - 70)) / 30, steep: 0.6, rest: 0.4 }[screen]

  const ripple = (x, y) => {
    taps.current = [[x, y, performance.now()], ...taps.current].slice(0, 4)
  }
  const rippleAtPot = () => {
    const r = pot.current?.getBoundingClientRect()
    if (r) ripple(r.left + r.width / 2, r.top + r.height * 0.6)
  }
  // rings where the leaves land, where the water falls in, and as it pours off
  useEffect(() => {
    if (!flight) return
    const ids = [leafLandsAt(0, flight.grams), flightEndsAt(flight.grams) - 150].map((ms) => setTimeout(rippleAtPot, ms))
    return () => ids.forEach(clearTimeout)
  }, [flight])
  useEffect(() => {
    if (!pouredAt || Date.now() - pouredAt > 300) return
    const ids = [450, 800].map((ms) => setTimeout(rippleAtPot, ms))
    return () => ids.forEach(clearTimeout)
  }, [pouredAt])

  const pick = (t, e) => app.pickTea(t, { leaf: e.currentTarget.querySelector('.leaf').getBoundingClientRect() })
  const view = (name) => ({ className: `view ${name}`, 'data-show': screen === name, inert: screen !== name })
  return (
    <main
      className="modern"
      data-c={look}
      data-screen={screen}
      data-pouring={pouring || Boolean(alertAt)}
      data-anywhere={anywhere}
      style={{ '--tea': colour, '--stain': colour }}
      onPointerDown={(e) => ripple(e.clientX, e.clientY)}
      onClick={(e) => screen === 'start' && anywhere && !e.target.closest('button') && app.openList()}
    >
      <Ground night={night} stage={stage} steep={state} colour={colour} warmth={warmth} pot={pot} taps={taps} />
      <DryBrush />
      <div className="stage">
        <header>
          {screen === 'list' || screen === 'setup' ? (
            <button className="icon" aria-label="Back" onClick={app.back}>
              <svg viewBox="0 0 24 24">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
          ) : (
            <span className="mark">{steeping ? cap(tea.name) : ''}</span>
          )}
          <span className="where">{steeping ? `Steep ${state.steep}` : ''}</span>
          <button className="icon" aria-label={quiet ? 'unmute' : 'mute'} title={quiet ? 'Sound is off' : 'Sound is on'} onClick={app.toggleSound}>
            <svg viewBox="0 0 24 24" className="sound" data-quiet={quiet}>
              {[4, 8, 12, 16, 20].map((x, i) => (
                <path key={x} d={`M${x} ${[10, 7, 4, 7, 10][i]}V${[14, 17, 20, 17, 14][i]}`} style={{ '--i': i }} />
              ))}
            </svg>
          </button>
        </header>

        <section {...view('start')}>
          <h1>
            Steep
            <br />
            by steep
          </h1>
          <p>A steep timer for Chinese tea</p>
          <button className="cta" onClick={app.openList}>
            <span>Choose a tea</span>
          </button>
          <LookPicker look={look} onLook={onLook} show />
        </section>

        <section {...view('list')}>
          <h2>What are you drinking?</h2>
          <ul>
            {TEAS.map((t, i) => (
              <li key={t.id} style={{ '--i': i, '--row': colours[t.id] }}>
                <button onClick={(e) => pick(t, e)}>
                  <span className="moon">
                    <svg viewBox="0 0 32 32" className="leaf" data-gone={Boolean(flight) && tea?.id === t.id} fill="currentColor" stroke="currentColor" strokeWidth="0" aria-hidden="true">
                      {t.leaf}
                    </svg>
                  </span>
                  <span>{cap(t.name)}</span>
                  <span className="meta">{t.ideal}°</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section {...view('setup')}>
          <h2>{cap(shownTea.current.name)}</h2>
          <div className="dials">
            {AMOUNTS.map(([label, unit, values, key]) => (
              <Dial key={key} label={label} unit={key === 'ml' && state.setup.ml === 500 ? 'ml +' : unit} values={values} value={state.setup[key]} ruler={!night} active={screen === 'setup'} onChange={(v) => app.setSetup({ [key]: v })} />
            ))}
          </div>
          <p className="note" data-on={Boolean(check.note)} data-level={check.level ?? undefined} aria-live="polite">
            {check.note ?? '\u00a0'}
          </p>
          <button className="cta" onClick={app.pour}>
            <span>Pour</span>
            <b>{next ?? 0} s</b>
          </button>
        </section>

        <section {...view('steep')}>
          <div className="timer" data-digits={String(left).length} data-testid="timer" aria-live="polite">
            {night && <Ring steep={state} running={running} />}
            <span key={left} className="count">
              {left}
            </span>
          </div>
          <button className="plain" onClick={app.discard}>
            Discard steep
          </button>
        </section>

        <section {...view('rest')}>
          <button className="cta" onClick={app.pour}>
            <span>Pour again</span>
            <b>{next ?? 0} s</b>
          </button>
          <div className="pair">
            <button className="plain" onClick={app.discard}>
              Discard steep
            </button>
            <button className="plain" onClick={app.finish}>
              Finish
            </button>
          </div>
        </section>

        {piece && <Scroll key={`${state.steep}-${piece.id}`} piece={piece} share={share} done={!running && !alertAt} />}

        <div ref={pot} className="pot" data-lid={lid}>
          <Gaiwan paint={screen === 'start'} stage={stage} tea={tea} setup={state.setup} steep={state} pouredAt={pouredAt} pickedAt={pickedAt} tippedAt={alertAt} />
          {alertAt && <PourOff key={alertAt} at={alertAt} />}
        </div>
      </div>
      {flight && <TeaFlight key={flight.at} at={flight.at} tea={tea} grams={flight.grams} from={flight.from} ware={pot} />}
    </main>
  )
}

// the night's countdown: a thread of light around the gaiwan, burning down smoothly to 0
function Ring({ steep, running }) {
  const line = useRef(null)
  useEffect(() => {
    if (!running) return
    const total = steep.endsAt - steep.startedAt
    const burn = line.current.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: total, fill: 'both' })
    burn.currentTime = Date.now() - steep.startedAt
    return () => burn.cancel()
  }, [steep.startedAt, steep.endsAt, running])
  return (
    <svg className="thread" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="98" />
      <circle ref={line} cx="100" cy="100" r="98" pathLength="1" />
    </svg>
  )
}
