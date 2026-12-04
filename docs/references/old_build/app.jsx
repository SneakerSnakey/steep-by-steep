import { useCallback, useEffect, useRef, useState } from 'react'
import { TEAS, teaById, blueFor, GRAMS, MLS, TEMPS, mlLabel } from '@/data/teas'
import { steepSeconds, brewCheck } from '@/lib/steep'
import { loadSetup, saveSetup, loadSession, saveSession, clearSession } from '@/lib/storage'
import { unlockAudio, ringBell } from '@/lib/bell'
import { keepAwake, letSleep } from '@/lib/wake_lock'
import { Teaware, InkFilters } from '@/components/teaware'
import { Steam } from '@/components/steam'
import { LittleMan, pickActivity } from '@/components/little_man'
import { Slider } from '@/components/ui/slider'

// Phases:
//   start   - teaware in the centre, nothing picked
//   list    - teaware on the right, tea list on the left
//   setup   - tea picked, sliders showing, Pour ready (before the first Pour)
//   running - a steep is counting down
//   ready   - timer at 0, waiting for the next Pour (or finish)

function initialState() {
  const session = loadSession()
  if (session && teaById(session.teaId)) {
    return {
      phase: 'ready',
      teaId: session.teaId,
      setup: session.setup,
      steep: session.steep,
      resumed: true,
    }
  }
  return { phase: 'start', teaId: null, setup: loadSetup(), steep: 0, resumed: false }
}

const splitName = (name) => {
  const i = name.indexOf(' ')
  return i < 0 ? [name, ''] : [name.slice(0, i), name.slice(i + 1)]
}

const formatTime = (s) => (s < 60 ? `${s}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`)

export default function App() {
  const [init] = useState(initialState)
  const [phase, setPhase] = useState(init.phase)
  const [teaId, setTeaId] = useState(init.teaId)
  const [setup, setSetup] = useState(init.setup)
  const [steep, setSteep] = useState(init.steep) // steeps poured so far (the current one while running)
  const [activity, setActivity] = useState(null)
  const [timer, setTimer] = useState({ startAt: 0, endAt: 0 })
  const [now, setNow] = useState(() => Date.now())
  const [washKey, setWashKey] = useState(0)
  const [slidersShown, setSlidersShown] = useState(init.phase === 'setup')
  const [flyer, setFlyer] = useState(null)

  const teawareRef = useRef(null)
  const leafRefs = useRef({})
  const prevActivity = useRef(null)

  const tea = teaById(teaId)
  const check = tea ? brewCheck(tea, setup) : null
  const sessionOn = phase === 'running' || phase === 'ready'

  // Screen blue: while steep n runs the screen is the previous blue and the steam brings the
  // next one up; once it's done the screen is blue n. Before any Pour it's the darkest blue.
  const screenBlue = blueFor(phase === 'running' ? steep - 1 : steep)
  const steamBlue = blueFor(steep)

  useEffect(() => {
    document.documentElement.style.setProperty('--steep-bg', screenBlue)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', screenBlue)
  }, [screenBlue])

  // Keep the screen awake while a session is on (also after coming back to a saved one).
  useEffect(() => {
    if (sessionOn) keepAwake()
  }, [sessionOn])

  // ---- the countdown ----
  const finishSteep = useCallback(() => {
    setPhase('ready')
    setWashKey((k) => k + 1)
    ringBell()
  }, [])

  useEffect(() => {
    if (phase !== 'running') return
    let raf = 0
    const tick = () => {
      const t = Date.now()
      setNow(t)
      if (t >= timer.endAt) {
        finishSteep()
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    // backup for when the tab is in the background and animation frames stop
    const backup = setTimeout(() => {
      if (Date.now() >= timer.endAt) finishSteep()
    }, Math.max(0, timer.endAt - Date.now()) + 50)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() >= timer.endAt) finishSteep()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(backup)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [phase, timer, finishSteep])

  // ---- actions ----
  const openList = () => {
    if (phase === 'start') setPhase('list')
  }

  const pickTea = (id, e) => {
    const from = leafRefs.current[id]?.getBoundingClientRect()
    const to = teawareRef.current?.getBoundingClientRect()
    if (from && to) {
      setFlyer({ id, from, to, go: false })
      requestAnimationFrame(() => requestAnimationFrame(() => setFlyer((f) => f && { ...f, go: true })))
      setTimeout(() => setFlyer(null), 1200)
    }
    e?.currentTarget?.blur()
    setTeaId(id)
    setPhase('setup')
    setSlidersShown(false)
    setTimeout(() => setSlidersShown(true), 900)
  }

  const changeTea = () => {
    setTeaId(null)
    setSlidersShown(false)
    setPhase('list')
  }

  const updateSetup = (key, value) => {
    setSetup((s) => {
      const next = { ...s, [key]: value }
      saveSetup(next)
      return next
    })
  }

  const pour = () => {
    if (!tea || phase === 'running') return
    unlockAudio()
    keepAwake()
    const n = steep + 1
    const secs = steepSeconds(tea, setup, n)
    const t = Date.now()
    const act = pickActivity(prevActivity.current)
    prevActivity.current = act
    setActivity(act)
    setSteep(n)
    setTimer({ startAt: t, endAt: t + secs * 1000 })
    setNow(t)
    setPhase('running')
    saveSession({ teaId, setup, steep: n, lastPourAt: t })
  }

  const finish = () => {
    clearSession()
    letSleep()
    setPhase('start')
    setTeaId(null)
    setSteep(0)
    setActivity(null)
    prevActivity.current = null
    setSlidersShown(false)
  }

  // ---- derived view values ----
  const remaining =
    phase === 'running' ? Math.max(0, Math.ceil((timer.endAt - now) / 1000)) : 0
  // when not steeping the steam stays full (same color as the screen), so no edge is left behind
  const progress =
    phase === 'running' ? Math.min(1, (now - timer.startAt) / (timer.endAt - timer.startAt)) : 1

  const glowLevel = !tea ? 'idle' : check.level
  const [nameA, nameB] = tea ? splitName(tea.name) : ['Pick', 'your tea']
  const teawareCentered = phase === 'start'
  const canPour = tea && (phase === 'setup' || phase === 'ready')

  return (
    <div className="screen relative h-[100dvh] w-full overflow-hidden">
      <InkFilters />
      <Steam progress={progress} color={steamBlue} visible={phase === 'running'} />
      <div key={washKey} className={`wash ${washKey ? 'on' : ''}`} />
      <div className="brush" />

      <main
        className="relative z-10 mx-auto flex h-full max-w-[520px] flex-col"
        style={{
          padding:
            'max(var(--edge), env(safe-area-inset-top)) var(--edge) max(var(--edge), env(safe-area-inset-bottom))',
        }}
      >
        {/* tea name, then "change tea" or "finish" */}
        <header className="min-h-[136px]">
          <h1 className="t-name">
            <span className="block text-ink-muted">{nameA}</span>
            <span className="block">{nameB}</span>
          </h1>
          <div className="mt-2 h-8">
            {phase === 'setup' && (
              <button className="t-note text-ink-muted" onClick={changeTea}>
                change tea
              </button>
            )}
            {phase === 'ready' && (
              <button className="t-note text-ink-muted" onClick={finish}>
                finish
              </button>
            )}
          </div>
        </header>

        {/* the stage: teaware, tea list, Pour, timer, little man */}
        <section className="relative flex-1 min-h-[260px]">
          {/* timer */}
          <div className="fade absolute left-0 top-2" data-show={sessionOn}>
            <div className="t-timer">{formatTime(remaining)}</div>
          </div>

          {/* tea list */}
          <ul
            className="fade absolute left-0 top-0 flex flex-col gap-2"
            data-show={phase === 'list'}
            aria-hidden={phase !== 'list'}
          >
            {TEAS.map((t) => (
              <li key={t.id}>
                <button
                  className="flex items-center gap-3 py-[3px] text-[26px] leading-tight text-ink-muted transition-colors duration-500 hover:text-ink focus-visible:text-ink"
                  onClick={(e) => pickTea(t.id, e)}
                  tabIndex={phase === 'list' ? 0 : -1}
                >
                  <svg
                    ref={(el) => (leafRefs.current[t.id] = el)}
                    viewBox="0 0 32 32"
                    className="size-[26px] shrink-0"
                    fill="var(--ink)"
                    stroke="var(--ink)"
                    aria-hidden="true"
                  >
                    {t.leaf}
                  </svg>
                  {t.short}
                </button>
              </li>
            ))}
          </ul>

          {/* the teaware */}
          <button
            ref={teawareRef}
            aria-label={teawareCentered ? 'Pick your tea' : canPour ? 'Pour' : 'Teaware'}
            onClick={teawareCentered ? openList : canPour ? pour : undefined}
            className="absolute"
            style={{
              left: teawareCentered ? '50%' : '74%',
              top: teawareCentered ? '46%' : sessionOn ? '42%' : '36%',
              width: teawareCentered ? 'min(66vw, 280px)' : 'min(46vw, 210px)',
              aspectRatio: '1',
              transform: 'translate(-50%, -50%)',
              transition:
                'left 1.1s var(--slow), top 1.1s var(--slow), width 1.1s var(--slow)',
              cursor: teawareCentered || canPour ? 'pointer' : 'default',
            }}
          >
            <Teaware level={glowLevel} steeping={phase === 'running'} />
          </button>

          {/* Pour, beside the teaware */}
          <button
            className="fade absolute t-name"
            data-show={!!canPour}
            onClick={pour}
            tabIndex={canPour ? 0 : -1}
            style={{
              right: 'calc(26% + min(23vw, 105px) + 4px)',
              top: sessionOn ? '42%' : '36%',
              translate: '0 -50%',
              transition: 'top 1.1s var(--slow), opacity 0.9s var(--slow)',
            }}
          >
            Pour
          </button>

          {/* little man */}
          <div
            className="fade absolute bottom-0 left-[-8px] w-[min(48vw,210px)]"
            data-show={sessionOn}
          >
            <LittleMan activity={activity} turned={phase === 'ready'} className="w-full" />
          </div>
        </section>

        {/* note line and sliders (before the first Pour) */}
        <footer className={phase === 'setup' ? '' : 'hidden'}>
          <p className="t-note fade mb-2 min-h-[58px] text-ink-muted" data-show={!!check?.note}>
            {check?.note ?? ''}
          </p>
          <div className="fade flex flex-col gap-1" data-show={slidersShown}>
            <SetupSlider
              label={`${setup.grams} g`}
              name="grams of leaf"
              values={GRAMS}
              value={setup.grams}
              onChange={(v) => updateSetup('grams', v)}
            />
            <SetupSlider
              label={mlLabel(setup.ml)}
              name="teaware ml"
              values={MLS}
              value={setup.ml}
              onChange={(v) => updateSetup('ml', v)}
            />
            <SetupSlider
              label={`${setup.temp}°`}
              name="water temperature"
              values={TEMPS}
              value={setup.temp}
              onChange={(v) => updateSetup('temp', v)}
            />
          </div>
        </footer>
      </main>

      {/* the silhouette flying into the teaware */}
      {flyer && (
        <svg
          className="flyer"
          viewBox="0 0 32 32"
          fill="var(--ink)"
          stroke="var(--ink)"
          style={{
            left: flyer.from.left,
            top: flyer.from.top,
            width: flyer.from.width,
            height: flyer.from.height,
            transform: flyer.go
              ? `translate(${flyer.to.left + flyer.to.width / 2 - flyer.from.left - flyer.from.width / 2}px, ${
                  flyer.to.top + flyer.to.height * 0.45 - flyer.from.top - flyer.from.height / 2
                }px) scale(0.7) rotate(40deg)`
              : 'none',
            opacity: flyer.go ? 0 : 1,
          }}
        >
          {teaById(flyer.id).leaf}
        </svg>
      )}
    </div>
  )
}

function SetupSlider({ label, name, values, value, onChange }) {
  const index = Math.max(0, values.indexOf(value))
  return (
    <div className="flex items-center gap-4">
      <span className="t-note w-[150px] shrink-0">{label}</span>
      <Slider
        aria-label={name}
        min={0}
        max={values.length - 1}
        step={1}
        value={[index]}
        onValueChange={([i]) => onChange(values[i])}
      />
    </div>
  )
}
