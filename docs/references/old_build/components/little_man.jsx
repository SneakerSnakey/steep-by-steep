// The little man: a small ink figure, bottom left, who does one slow activity per steep.
//
// He's a simple rig drawn facing right: hip -> torso -> head and two arms, hip -> two legs.
// Angles are in degrees. Limbs: 0 points straight down, negative swings forward (to the right).
// Forearm / shin angles are relative to the upper limb. Torso: 0 is upright, positive leans forward.
// A joint can be a number (still) or [from, to] (slowly back and forth). During an activity he
// faces away from the teaware (flipped); at pour time he stops and turns to face it.

import { useEffect, useMemo, useState } from 'react'

export const ACTIVITIES = [
  'read', 'film', 'laptop', 'tea', 'rope', 'squat', 'bench', 'beer', 'clothes', 'board',
  'console', 'syrnyky', 'noodles', 'music', 'kpop', 'bun', 'volleyball', 'creami', 'haircut',
]

// Pick one at random, never the same as last time.
export function pickActivity(previous) {
  const choices = ACTIVITIES.filter((a) => a !== previous)
  return choices[Math.floor(Math.random() * choices.length)]
}

const GROUND = 116
const STAND = { hip: [80, 86], thB: 4, shB: 0, thF: -4, shF: 0, uaB: 6, faB: -6, uaF: -6, faF: -8 }
const SEATED = { hip: [80, 101], thB: -86, shB: 86, thF: -92, shF: 92 }

const Stool = () => <path d="M68 103 H92 M72 103 L70 116 M88 103 L90 116" />
const Muted = ({ children }) => <g opacity="0.6">{children}</g>

const POSES = {
  // reading a book
  read: {
    dur: 7,
    ...SEATED,
    torso: 8,
    head: [16, 22],
    uaB: -28, faB: -102,
    uaF: -34, faF: [-94, -104],
    props: (
      <>
        <Stool />
        <path d="M91 79 Q96 74 101 78 Q106 74 111 79 L110 86 Q105 82 101 86 Q97 82 92 86 Z" />
        <Muted><path d="M101 78 V86" /></Muted>
      </>
    ),
  },
  // watching a film
  film: {
    dur: 6,
    ...SEATED,
    torso: -6,
    head: [-4, 2],
    uaB: 14, faB: -70,
    uaF: [-18, -32], faF: [-96, -132],
    props: (
      <>
        <Stool />
        <path d="M114 52 H152 V78 H114 Z" />
        <Muted><path d="M120 60 H142 M120 66 H136 M133 78 L131 88 M133 78 L136 88" /></Muted>
        <path d="M86 92 L88 100 H98 L100 92 Z" />
      </>
    ),
  },
  // working on a laptop
  laptop: {
    dur: 2.6,
    ...SEATED,
    torso: 12,
    head: [14, 18],
    uaB: -52, faB: [-46, -52],
    uaF: -56, faF: [-50, -42],
    props: (
      <>
        <Stool />
        <path d="M98 92 H142 M136 92 V116" />
        <path d="M104 90.5 H126 M126 90.5 L131 73" />
      </>
    ),
  },
  // drinking tea
  tea: {
    dur: 6,
    ...SEATED,
    torso: 4,
    head: [6, -8],
    uaB: 8, faB: -84,
    uaF: [-24, -46], faF: [-96, -142],
    handF: <path d="M-3 1 H4 L3 6 H-2 Z" />,
    props: <Stool />,
  },
  // jump roping
  rope: {
    dur: 1.8,
    hip: [[80, 86], [80, 79]],
    torso: 0,
    head: [0, 3],
    thB: [4, -12], shB: [0, 24], thF: [-4, -14], shF: [0, 22],
    uaB: 26, faB: -40,
    uaF: -26, faF: -40,
    props: (
      <ellipse className="lm-rope" cx="80" cy="76" rx="19" ry="45" strokeDasharray="100 300" />
    ),
    extraCss: (id) =>
      `.lm-${id} .lm-rope{animation:lm-rope 1.8s linear infinite}@keyframes lm-rope{to{stroke-dashoffset:-400}}`,
  },
  // squatting
  squat: {
    dur: 3.6,
    hip: [[80, 86], [76, 99]],
    torso: [0, 28],
    head: [0, -16],
    thB: [4, -72], shB: [0, 108], thF: [-4, -76], shF: [0, 112],
    uaB: [6, -78], faB: [-6, 0],
    uaF: [-6, -82], faF: [-8, 0],
  },
  // bench press (lying on a bench; the whole rig is turned on its back)
  bench: {
    dur: 3.4,
    hip: [92, 93],
    rot: -90,
    torso: 0,
    head: 0,
    thB: 16, shB: 76, thF: 20, shF: 70,
    uaB: [-55, -88], faB: [-70, -2],
    uaF: [-58, -90], faF: [-66, 0],
    handF: (
      <>
        <circle cx="0" cy="2" r="6" />
        <path d="M-9 2 H9" />
      </>
    ),
    props: <path d="M52 96 H104 M58 96 V116 M98 96 V116" />,
  },
  // brewing beer
  beer: {
    dur: 4,
    ...STAND,
    torso: [6, 14],
    head: [8, 14],
    uaB: -30, faB: -60,
    uaF: [-36, -58], faF: [-52, -26],
    props: (
      <>
        <path d="M100 86 H132 V114 Q116 118 100 114 Z" />
        <Muted><path d="M104 82 Q107 76 104 70 M114 82 Q117 74 114 66 M124 82 Q127 77 124 72" /></Muted>
        <g className="lm-paddle" style={{ transformBox: 'fill-box', transformOrigin: '50% 90%' }}>
          <path d="M108 66 L114 104" />
        </g>
      </>
    ),
    anim: { 'lm-paddle': ['rotate(-10deg)', 'rotate(10deg)'] },
  },
  // styling clothes
  clothes: {
    dur: 5,
    ...STAND,
    torso: [-2, 2],
    head: [-12, -4],
    uaB: 8, faB: -20,
    uaF: [-108, -128], faF: [-14, 6],
    props: (
      <>
        <path d="M104 48 H152 M108 48 V116 M148 48 V116 M102 116 H114 M142 116 H154" />
        <path d="M118 48 V52 L110 58 H126 L118 52" />
        <path d="M111 58 L109 82 H127 L125 58" />
        <path d="M138 48 V52 L131 57 H145 L138 52" />
        <Muted><path d="M132 57 L130 76 H146 L144 57" /></Muted>
      </>
    ),
  },
  // playing a board game
  board: {
    dur: 5,
    ...SEATED,
    torso: [14, 22],
    head: [18, 26],
    uaB: 10, faB: -80,
    uaF: [-38, -66], faF: [-44, -8],
    handF: <circle cx="0" cy="2" r="2.2" />,
    props: (
      <>
        <Stool />
        <path d="M98 98 H142 M104 98 V116 M136 98 V116" />
        <path d="M104 96 H134" strokeWidth="4" />
        <path d="M112 93 v-3 M120 93 v-4 M128 93 v-3" strokeWidth="3.4" />
      </>
    ),
  },
  // playing a game console
  console: {
    dur: 3,
    ...SEATED,
    torso: [-2, 6],
    head: [0, 6],
    uaB: -24, faB: -88,
    uaF: -30, faF: [-80, -88],
    handF: <path d="M-5 0 Q0 -3 5 0 Q6 4 3 4 L0 2 L-3 4 Q-6 4 -5 0 Z" />,
    props: (
      <>
        <Stool />
        <path d="M118 52 H154 V76 H118 Z" />
        <Muted><path d="M124 62 L130 58 L136 64 L142 60 M128 70 H146 M136 76 V88 M128 88 H144" /></Muted>
      </>
    ),
  },
  // cooking syrnyky
  syrnyky: {
    dur: 3.6,
    ...STAND,
    torso: [8, 12],
    head: [14, 20],
    uaB: -20, faB: -50,
    uaF: [-46, -66], faF: [-36, -64],
    props: (
      <>
        <path d="M100 92 H140 V116 H100 Z" />
        <Muted><path d="M106 100 H134" /></Muted>
        <path d="M104 89 H128 M104 89 L98 86" />
        <path d="M108 87 q3 -2.5 6 0 M120 87 q3 -2.5 6 0" />
        <g className="lm-flip" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
          <ellipse cx="117" cy="80" rx="4" ry="1.8" />
        </g>
      </>
    ),
    anim: { 'lm-flip': ['translate(0px, 6px) rotate(0deg)', 'translate(0px, -10px) rotate(180deg)'] },
  },
  // eating instant noodles
  noodles: {
    dur: 4.2,
    ...SEATED,
    torso: [10, 4],
    head: [14, 8],
    uaB: -34, faB: -86,
    uaF: [-34, -22], faF: [-104, -138],
    handF: <path d="M0 0 L9 -4 M0 2 L9 -1" />,
    props: (
      <>
        <Stool />
        <path d="M92 82 H108 Q107 92 100 92 Q93 92 92 82 Z" />
        <Muted><path d="M96 78 Q98 74 96 70 M103 78 Q105 73 103 68" /></Muted>
      </>
    ),
  },
  // listening to music
  music: {
    dur: 2.8,
    ...STAND,
    hip: [[79, 86], [81, 86]],
    torso: [-3, 3],
    head: [-4, 12],
    uaB: [4, 10], faB: -10,
    uaF: -10, faF: -70,
    handF: <path d="M-2 -1 H3 V7 H-2 Z" />,
    headProp: (
      <>
        <path d="M-7 -9 Q0 -22 7 -9" />
        <path d="M-1 -11 V-5" strokeWidth="4" />
      </>
    ),
  },
  // K-pop dancing
  kpop: {
    dur: 2.4,
    hip: [[76, 86], [84, 85]],
    torso: [-6, 6],
    head: [-8, 8],
    thB: [8, -10], shB: [0, 14], thF: [-14, 6], shF: [14, 0],
    uaB: [24, -150], faB: [-70, -10],
    uaF: [-160, -24], faF: [-16, -66],
  },
  // eating a poppy-seed bun
  bun: {
    dur: 5.5,
    ...SEATED,
    torso: [4, 0],
    head: [8, -4],
    uaB: 10, faB: -80,
    uaF: [-22, -42], faF: [-98, -140],
    handF: (
      <>
        <ellipse cx="2" cy="2" rx="5.5" ry="4" />
        <path d="M0 1 h0.1 M3 3 h0.1 M4 0 h0.1" strokeWidth="1.6" />
      </>
    ),
    props: <Stool />,
  },
  // playing volleyball
  volleyball: {
    dur: 3,
    hip: [[80, 87], [80, 90]],
    torso: [10, 14],
    head: [-18, -28],
    thB: [-4, -16], shB: [8, 26], thF: [-8, -20], shF: [10, 28],
    uaB: [-38, -60], faB: 0,
    uaF: [-40, -62], faF: 0,
    props: (
      <g className="lm-ball" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
        <circle cx="108" cy="58" r="6" />
        <path d="M102 58 Q108 54 114 58 M108 52 Q105 58 108 64" strokeWidth="1.4" />
      </g>
    ),
    anim: { 'lm-ball': ['translate(0px, 14px) rotate(0deg)', 'translate(4px, -30px) rotate(120deg)'] },
  },
  // making ice cream in an ice cream maker
  creami: {
    dur: 4,
    ...STAND,
    torso: [2, 6],
    head: [6, 10],
    uaB: 6, faB: -14,
    uaF: [-84, -96], faF: [-52, -64],
    props: (
      <>
        <path d="M98 90 H152 M146 90 V116" />
        <path d="M112 90 V52 Q122 48 132 52 V90" />
        <path d="M110 52 H134" />
        <Muted><path d="M116 66 H128 M116 66 V84 H128 V66" /></Muted>
        <path className="lm-spin" d="M118 74 H126" strokeDasharray="3 3" />
      </>
    ),
    extraCss: (id) =>
      `.lm-${id} .lm-spin{animation:lm-spin 1.2s linear infinite}@keyframes lm-spin{to{stroke-dashoffset:-12}}`,
  },
  // giving a haircut
  haircut: {
    dur: 3,
    ...STAND,
    torso: [6, 10],
    head: [10, 16],
    uaB: -30, faB: -70,
    uaF: [-72, -86], faF: [-40, -60],
    handF: (
      <g className="lm-snip" style={{ transformBox: 'fill-box', transformOrigin: '20% 50%' }}>
        <path d="M0 0 L7 -3 M0 0 L7 2" />
      </g>
    ),
    anim: { 'lm-snip': ['rotate(-8deg)', 'rotate(8deg)'] },
    props: (
      <>
        <path d="M112 100 H132 M116 100 L114 116 M128 100 L130 116" />
        <circle cx="122" cy="66" r="6.5" fill="var(--ink)" />
        <path d="M122 73 L112 98 H132 Z" />
      </>
    ),
  },
}

const JOINTS = ['hip', 'torso', 'head', 'uaB', 'faB', 'uaF', 'faF', 'thB', 'shB', 'thF', 'shF']

// The hip is a point: [x, y] is still, [[x, y], [x, y]] moves. Other joints: n is still, [a, b] moves.
const isAnim = (k, v) => Array.isArray(v) && (k === 'hip' ? Array.isArray(v[0]) : true)
const hipTransform = (xy, rot = 0) => `translate(${xy[0]}px, ${xy[1]}px) rotate(${rot}deg)`
const first = (k, v, rot) => {
  if (k === 'hip') return hipTransform(isAnim(k, v) ? v[0] : v, rot)
  return `rotate(${isAnim(k, v) ? v[0] : v ?? 0}deg)`
}

function buildCss(id, pose) {
  const ease = 'cubic-bezier(0.45,0,0.55,1)'
  let css = ''
  for (const k of JOINTS) {
    const v = pose[k]
    if (!isAnim(k, v)) continue
    const [a, b] =
      k === 'hip' ? v.map((xy) => hipTransform(xy, pose.rot)) : v.map((d) => `rotate(${d}deg)`)
    css += `.lm-${id} .j-${k}{animation:lm-${id}-${k} ${pose.dur}s ${ease} infinite alternate}`
    css += `@keyframes lm-${id}-${k}{from{transform:${a}}to{transform:${b}}}`
  }
  for (const [cls, [a, b]] of Object.entries(pose.anim ?? {})) {
    css += `.lm-${id} .${cls}{animation:lm-${id}-${cls} ${pose.dur}s ${ease} infinite alternate}`
    css += `@keyframes lm-${id}-${cls}{from{transform:${a}}to{transform:${b}}}`
  }
  if (pose.extraCss) css += pose.extraCss(id)
  return css
}

const jointStyle = (k, pose) => ({
  transform: first(k, pose[k], pose.rot),
  transformOrigin: '0 0',
})

function Limb({ upper, lower, l1, l2, pose, end, foot }) {
  return (
    <g className={`j-${upper}`} style={jointStyle(upper, pose)}>
      <line x1="0" y1="0" x2="0" y2={l1} />
      <g transform={`translate(0 ${l1})`}>
        <g className={`j-${lower}`} style={jointStyle(lower, pose)}>
          <line x1="0" y1="0" x2="0" y2={l2} />
          {foot && <line x1="0" y1={l2} x2="4.5" y2={l2} />}
          {end && <g transform={`translate(0 ${l2})`}>{end}</g>}
        </g>
      </g>
    </g>
  )
}

function Figure({ pose, id, flipped }) {
  return (
    <g
      className={`lm-${id}`}
      style={{
        transform: flipped ? 'translateX(160px) scaleX(-1)' : 'none',
      }}
    >
      {pose.props}
      <g className="j-hip" style={jointStyle('hip', pose)}>
        {/* back limbs, a little lighter */}
        <g opacity="0.7">
          <Limb upper="thB" lower="shB" l1={15} l2={15} pose={pose} foot />
        </g>
        <Limb upper="thF" lower="shF" l1={15} l2={15} pose={pose} foot />
        <g className="j-torso" style={jointStyle('torso', pose)}>
          <line x1="0" y1="0" x2="0" y2="-24" strokeWidth="4" />
          <g transform="translate(0 -24)">
            <g opacity="0.7">
              <Limb upper="uaB" lower="faB" l1={12} l2={11} pose={pose} end={pose.handB} />
            </g>
            <g className="j-head" style={jointStyle('head', pose)}>
              <line x1="0" y1="0" x2="0" y2="-3" />
              <circle cx="0" cy="-9" r="6" fill="var(--ink)" stroke="none" />
              {pose.headProp && <g transform="translate(0 0)">{pose.headProp}</g>}
            </g>
            <Limb upper="uaF" lower="faF" l1={12} l2={11} pose={pose} end={pose.handF} />
          </g>
        </g>
      </g>
    </g>
  )
}

// Standing still, facing the teaware, chin lifted a little.
const TURNED = { ...STAND, torso: -2, head: -10, dur: 1 }

export function LittleMan({ activity, turned, className = '', style }) {
  const [showStanding, setShowStanding] = useState(turned || !activity)

  useEffect(() => {
    if (!turned && activity) {
      setShowStanding(false)
      return
    }
    // stop first, then slowly turn toward the teaware
    const t = setTimeout(() => setShowStanding(true), 700)
    return () => clearTimeout(t)
  }, [turned, activity])

  const pose = activity ? POSES[activity] : null
  const css = useMemo(() => (pose ? buildCss(activity, pose) : ''), [activity, pose])

  return (
    <svg
      viewBox="0 26 160 96"
      className={className}
      style={style}
      aria-hidden="true"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <style>{css + '.lm-paused *{animation-play-state:paused !important}'}</style>
      <g filter="url(#ink)">
        {pose && (
          <g
            className={turned ? 'lm-paused' : ''}
            style={{ opacity: showStanding ? 0 : 1, transition: 'opacity 1.8s var(--slow)' }}
          >
            <Figure pose={pose} id={activity} flipped />
          </g>
        )}
        <g style={{ opacity: showStanding ? 1 : 0, transition: 'opacity 1.8s var(--slow) 0.3s' }}>
          <Figure pose={TURNED} id="turned" />
        </g>
        <Muted>
          <path d={`M4 ${GROUND + 1} H156`} strokeWidth="1.5" />
        </Muted>
      </g>
    </svg>
  )
}

// For checking the drawings: every activity side by side.
export function AllActivities() {
  return (
    <div className="grid grid-cols-3 gap-4 p-4">
      {ACTIVITIES.map((a) => (
        <div key={a}>
          <LittleMan activity={a} turned={false} className="w-full" />
          <div className="t-note text-center">{a}</div>
        </div>
      ))}
      <div>
        <LittleMan activity={null} turned className="w-full" />
        <div className="t-note text-center">turned</div>
      </div>
    </div>
  )
}
