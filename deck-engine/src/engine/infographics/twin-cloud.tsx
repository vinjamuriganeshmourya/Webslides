import { useState, type CSSProperties, type ReactNode } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, ORANGE, Panel, Show, Token, Wire, heading, keyframes, loopCls, loopVars, tag, useHeld, type Pt } from '../figkit'
import { Node, box, useIg, type P } from './common'

/**
 * ig-twin-cloud · TWO LIVE SIDES (active-active). Users at the top feed ONE router (DNS / a global load balancer) at
 * the centre, which splits the requests evenly, one left, one right, into two provider panels that mirror each other:
 * each holds the workload, its capacity meter and its data. The two data tiles are joined at the foot by a sync loop
 * drawn from the shape library (`slide-kit/assets/infographics/brand/infinity-loop-2.svg`, its two parts in the
 * library's two blues), a dot running round both halves while the sync is live.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T13, T13-B; the small drawings on T14 are `MiniTwin`, below).
 * Canvas 566 x 380 (a points frame with pointsW 520).
 *
 * Props (all the tags are the slide's words, written in the slide's props):
 *   users      { icon, label }        the traffic source at the top (users / Users)
 *   router     { icon, label }        the splitter at the centre (globe / DNS)
 *   providers  [{ label }, { label }]  the two panel heads (Provider A / Provider B)
 *   live       string                 the status pill on each panel (Live), shown with part `live`
 *   workload   { icon, label }        in each panel, fed by the router (server / Workload)
 *   capacity   string                 the tag under each panel's capacity meter (Capacity)
 *   data       { icon, label }        each panel's data tile, joined to the loop (database / Data)
 *   sync       string                 the tag over the sync loop (Live Sync)
 *   fail       { icon }               the failure mark on provider A (warn)
 *   base       parts built when the frame opens (a split frame's B half lists the A half's parts)
 *   adds       parts, one per press, in order; the lit item i (the slide's lit point) lights adds[i]
 * Parts: 'split' (the router and its even split, lit: router + both wires), 'live' (Live pills, requests landing in
 *        both workloads, lit: both panels), 'fail' (provider A greys with the orange failure mark, every request goes
 *        to B and B's capacity meter rises and holds; lit: the mark + B's meter), 'sync' (lit: the loop, its dot and
 *        the two sync stubs; A is live again while it is lit, because the sync needs both sides).
 * Held frames: everything in base + adds built (a built 'fail' shows A failed), nothing lit, nothing moving.
 * Loops: request dots (one left, the next right: an even split), workload ↔ data dots, the loop's dot, icon bobs,
 *        the Live dots blinking; all on HTML elements.
 */

const ic = (v: unknown, d: Ico3DName) => (v ? String(v).replace(/^i3d:/, '') : d) as Ico3DName
type It = { icon?: string; label?: string }

const W = 566
const H = 380
const PW = 196
const LX = 20
const RX = W - 20 - PW // 350
const PY = 20
const PH = H - 40 // 340
const MX = W / 2
const UY = 50 // users
const RY = 160 // router, and the workload row
const RS = 56 // router tile
const WS = 48 // workload tile
const WXA = LX + PW - 20 - 16 - WS / 2 // 156: the workload, on the panel's inner side
const WXB = W - WXA
const MXA = LX + 56 // the capacity meter, on the outer side
const MXB = W - MXA
const MH = 48 // meter height
const DY = 288 // the data row, and the loop's centre
const DS = 44
/* the loop: infinity-loop-2 (153 x 84) scaled into the centre column */
const LS = 0.72
const LW = 153 * LS
const LH = 84 * LS
const L0: Pt = [MX - LW / 2, DY - LH / 2]
const lp = (x: number, y: number): Pt => [L0[0] + x * LS, L0[1] + y * LS]

const K = keyframes('igtc')
const IN: Pt[] = [[MX, UY + 46], [MX, RY - RS / 2]]
const OUT_L: Pt[] = [[MX - RS / 2, RY], [WXA + WS / 2, RY]]
const OUT_R: Pt[] = [[MX + RS / 2, RY], [WXB - WS / 2, RY]]
const DOWN_A: Pt[] = [[WXA, RY + WS / 2 + 26], [WXA, DY - DS / 2]]
const DOWN_B: Pt[] = [[WXB, RY + WS / 2 + 26], [WXB, DY - DS / 2]]
const STUB_A: Pt[] = [[WXA + DS / 2, DY], [L0[0], DY]]
const STUB_B: Pt[] = [[WXB - DS / 2, DY], [L0[0] + LW, DY]]
/* the loop's centre line: round the left half, then round the right half the other way (a figure of eight) */
const EIGHT: Pt[] = (() => {
  const r = 34.6
  const cl: Pt = [41.7, 41.8]
  const cr: Pt = [111.5, 41.8]
  const out: Pt[] = []
  const n = 28
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2 // from the waist (angle 0 on the left circle) round the left half
    out.push(lp(cl[0] + r * Math.cos(a), cl[1] - r * Math.sin(a)))
  }
  for (let i = 1; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI * 2 // from the waist (angle pi on the right circle), the other way round
    out.push(lp(cr[0] + r * Math.cos(-a + 2 * Math.PI), cr[1] - r * Math.sin(-a + 2 * Math.PI)))
  }
  return out
})()
const R = {
  in0: K.ride('in0', IN, 0, 0.5, 2.6),
  in1: K.ride('in1', IN, 1.3, 1.8, 2.6),
  l0: K.ride('l0', OUT_L, 0.55, 1.15, 2.6),
  r1: K.ride('r1', OUT_R, 1.85, 2.45, 2.6),
  r0: K.ride('r0', OUT_R, 0.55, 1.15, 2.6),
  da: K.ride('da', DOWN_A, 0.2, 1.0, 3.2),
  db: K.ride('db', DOWN_B, 1.8, 2.6, 3.2),
  sa: K.ride('sa', STUB_A, 0.1, 0.7, 3.6),
  sb: K.ride('sb', STUB_B, 1.9, 2.5, 3.6),
  eight: K.ride('eight', EIGHT, 0, 3.4, 3.6, 1),
}

const LOOP = `
@keyframes igtc-land { 0%, 40% { transform: scale(0.92); opacity: 0 } 46% { opacity: 0.85 } 100% { transform: scale(1.12); opacity: 0 } }
.igtc-land { animation: igtc-land 2.6s ease-out infinite }
.igtc-ph span[class] { animation-delay: var(--igtc-d) !important }
.cc-still .igtc, .deck-thumb .igtc { animation: none !important; opacity: 0 !important }
@media (prefers-reduced-motion: reduce) { .igtc { animation: none !important; opacity: 0 !important } }
`

/** the shape library's infinity loop (brand/infinity-loop-2.svg), its two parts in the library's blues, orange when lit */
export function SyncLoop({ x, y, scale, lit = false, on = true }: { x: number; y: number; scale: number; lit?: boolean; on?: boolean }) {
  const instant = useInstant()
  const t = instant ? 'none' : `fill 420ms ${EASE}`
  return (
    <svg aria-hidden width={153 * scale} height={84 * scale} viewBox="0 0 153 84" style={{ position: 'absolute', left: x, top: y, overflow: 'visible', zIndex: 3, opacity: on ? 1 : 0, transition: instant ? 'none' : `opacity 520ms ${EASE}` }}>
      <path fill={lit ? '#FFC09A' : '#8AABFD'} style={{ transition: t }} d="M82.6364 37.4091C82.6364 27.4091 77.0227 17.6333 70.2985 11.316C63.5743 4.99864 54.946 1.088 45.763 0.195672C36.58 -0.696661 27.3602 1.47963 19.5456 6.38418C11.7309 11.2887 5.76211 18.645 2.57263 27.3024C-0.616841 35.9598 -0.847105 45.4301 1.91785 54.2323C4.68281 63.0345 10.2871 70.6721 17.8541 75.9507C25.4212 81.2292 34.5243 83.851 43.7398 83.406C52.9553 82.9611 64.6364 78.5455 72 69.9545C68.0556 66.1662 66.497 63.333 64.6364 57.2727C56.0455 66.6818 49.0549 68.6371 43.0407 68.9275C37.0265 69.2179 31.0857 67.5069 26.1473 64.062C21.2089 60.6171 17.5515 55.6327 15.747 49.8883C13.9426 44.1438 14.0929 37.9633 16.1744 32.3134C18.2559 26.6634 22.1512 21.8626 27.2512 18.6618C32.3511 15.4611 38.3681 14.0408 44.3611 14.6231C50.354 15.2055 55.985 17.7576 60.3733 21.8804C64.7616 26.0032 67.6598 31.4641 68.6146 37.4091L82.6364 37.4091Z" />
      <path fill={lit ? ORANGE : colors.brand} style={{ transition: t }} d="M69.5449 45C70.4497 54.4039 74.7107 63.9461 81.2786 70.7368C87.8464 77.5275 96.5243 81.8884 105.893 83.1064C115.261 84.3243 124.766 82.3271 132.851 77.4415C140.937 72.5559 147.126 65.071 150.405 56.2111C153.684 47.3512 153.86 37.6408 150.903 28.6681C147.947 19.6955 142.033 11.9917 134.129 6.81685C126.225 1.64201 116.799 -0.697563 107.393 0.180803C97.9862 1.05917 86.9904 6.54221 80.1813 13.091C84.824 17.2353 86.3549 20.0929 87.1358 26.1819C96.1358 16.3637 102.272 15.08 108.728 14.4772C114.897 13.9011 121.08 15.4356 126.264 18.8297C131.448 22.2239 135.327 27.2768 137.266 33.1619C139.205 39.047 139.09 45.416 136.939 51.2272C134.788 57.0383 130.729 61.9476 125.426 65.1521C120.122 68.3565 113.889 69.6665 107.744 68.8676C101.599 68.0688 95.9074 65.2085 91.5995 60.7545C87.2917 56.3005 85.9086 52.7728 84.2722 45H69.5449Z" />
    </svg>
  )
}

/** a status pill: a blinking green dot and the word (grey when the side is down or on standby) */
export function LivePill({ x, y, label, on = true, down = false, w = 74 }: { x: number; y: number; label: string; on?: boolean; down?: boolean; w?: number }) {
  const held = useHeld()
  const instant = useInstant()
  const tone = down ? '#9AA8BC' : colors.success
  return (
    <Show on={on} style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 24, zIndex: 4 }}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, height: 24, borderRadius: 99, background: down ? '#EEF1F6' : '#E9F8EF', boxShadow: `inset 0 0 0 1.5px ${down ? '#D5DCE6' : '#BFE8CF'}`, transition: instant ? 'none' : `background 420ms ${EASE}, box-shadow 420ms ${EASE}` }}>
        <span style={{ position: 'relative', width: 8, height: 8 }}>
          <span className={!held && !down ? loopCls('blink') : undefined} style={{ position: 'absolute', inset: 0, borderRadius: 99, background: tone, transition: instant ? 'none' : `background 420ms ${EASE}`, ...loopVars(0, 1.8) }} />
        </span>
        <span style={{ ...tag(13, down ? '#7D8BA0' : colors.ink) }}>{label}</span>
      </span>
    </Show>
  )
}

/** a vertical capacity meter: a pale track filled from the foot (scaleY, so the change is composited) */
function Meter({ x, y, level, lit, dim }: { x: number; y: number; level: number; lit: boolean; dim: boolean }) {
  const instant = useInstant()
  return (
    <div style={{ position: 'absolute', left: x - 10, top: y - MH / 2, width: 20, height: MH, borderRadius: 7, background: '#E8F0FF', boxShadow: 'inset 0 0 0 1.5px #D3DEF6', overflow: 'hidden', zIndex: 4, opacity: dim ? 0.42 : 1, transition: instant ? 'none' : `opacity 520ms ${EASE}` }}>
      <div style={{ position: 'absolute', left: 3, right: 3, bottom: 3, height: MH - 6, borderRadius: 5, transformOrigin: '50% 100%', transform: `scaleY(${level})`, background: lit ? `linear-gradient(180deg, #FFB27A, ${ORANGE})` : `linear-gradient(180deg, #6F95FF, ${colors.brand})`, transition: instant ? 'none' : `transform 860ms ${EASE}, background 420ms ${EASE}` }} />
    </div>
  )
}

/** a layer over the panels (an svg wire under a Panel is hidden by its z-index, Session 26) */
const Up = ({ children }: { children: ReactNode }) => <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 3 }}>{children}</div>

/** keeps a looping dot mounted (its phase stays tied to the others) and only shows or hides it */
/** the page clock's phase in a `period`-second loop, read once when the element mounts: a dot mounted later (a split
 *  frame's failure re-routes a dot) runs in step with the ones already riding, so only the dots shown are mounted */
const usePhase = (period: number) => useState(() => -(((document.timeline?.currentTime as number | null) ?? performance.now()) % (period * 1000)))[0]
const Sync = ({ period, children }: { period: number; children: ReactNode }) => {
  const d = usePhase(period)
  return <span className="igtc-ph" style={{ position: 'absolute', left: 0, top: 0, zIndex: 5, ['--igtc-d' as string]: `${d}ms` } as CSSProperties}>{children}</span>
}
function Land({ lit, late }: { lit: boolean; late: boolean }) {
  const d = usePhase(2.6) - (late ? 1300 : 0)
  return <span aria-hidden className="igtc igtc-land" style={{ position: 'absolute', inset: -4, borderRadius: 18, boxShadow: `0 0 0 2.5px ${lit ? ORANGE : colors.brand}`, animationDelay: `${d}ms`, pointerEvents: 'none' }} />
}

export function TwinCloud(p: P) {
  const { step, lit, held } = useIg(p)
  const instant = useInstant()
  const base = (p.base ?? []) as string[]
  const adds = (p.adds ?? []) as string[]
  const on = (part: string) => base.includes(part) || (adds.indexOf(part) >= 0 && step >= adds.indexOf(part) + 1)
  const hot = (part: string) => adds.indexOf(part) >= 0 && adds.indexOf(part) === lit
  const g = (k: string, icon: Ico3DName, label: string) => { const o = (p[k] ?? {}) as It; return { icon: ic(o.icon, icon), label: o.label ?? label } }
  const users = g('users', 'users', 'Users')
  const router = g('router', 'globe', 'DNS')
  const work = g('workload', 'server', 'Workload')
  const data = g('data', 'database', 'Data')
  const failIcon = ic((p.fail as It | undefined)?.icon, 'warn')
  const providers = (p.providers as { label: string }[]) ?? [{ label: 'Provider A' }, { label: 'Provider B' }]
  const liveWord = String(p.live ?? 'Live')
  const capWord = String(p.capacity ?? 'Capacity')
  const syncWord = String(p.sync ?? 'Live Sync')

  const split = on('split')
  const live = on('live')
  /* A is down while the failure is built, except while the sync is the lit point (the sync needs both sides) */
  const down = on('fail') && !hot('sync')
  const failLit = hot('fail')
  const syncLit = hot('sync')
  const run = !held

  const panel = (k: 0 | 1) => {
    const x = k === 0 ? LX : RX
    const isDown = k === 0 && down
    const isLit = hot('live')
    const fade: CSSProperties = { opacity: isDown ? 0.42 : 1, transition: instant ? 'none' : `opacity 520ms ${EASE}` }
    return (
      <Panel key={k} x={x} y={PY} w={PW} h={PH} lit={isLit} radius={20} tint={isDown ? 'linear-gradient(180deg, #F7F8FB 0%, #EDF0F5 100%)' : undefined}>
        <div style={{ ...box(20, 20, PW - 40, 30), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, ...fade }}>
          <Ico3D name="cloud" size={30} loop="float" d={k * 0.7} />
          <span style={{ ...heading(17, colors.ink), whiteSpace: 'nowrap' }}>{providers[k]?.label}</span>
        </div>
      </Panel>
    )
  }

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      {panel(0)}
      {panel(1)}
      {([0, 1] as const).map((k) => (
        <LivePill key={`p${k}`} x={k === 0 ? LX + PW / 2 : RX + PW / 2} y={PY + 60} label={liveWord} on={live} down={k === 0 && down} />
      ))}

      {/* each side: the workload, its capacity meter, its data */}
      {([0, 1] as const).map((k) => {
        const wx = k === 0 ? WXA : WXB
        const mx = k === 0 ? MXA : MXB
        const isDown = k === 0 && down
        const level = down ? (k === 0 ? 0 : 0.92) : 0.5
        return (
          <div key={`s${k}`}>
            <Node x={wx} y={RY} icon={work.icon} label={work.label} size={WS} w={96} tagSize={13} loop="bob" d={k * 0.6} dim={isDown} z={5}>
              {run && live && !isDown && <Land lit={hot('live')} late={k === 1} />}
            </Node>
            <Meter x={mx} y={RY} level={level} lit={k === 1 && failLit} dim={isDown} />
            <span style={{ position: 'absolute', left: mx - 40, width: 80, top: RY + WS / 2 + 6, ...tag(13), opacity: isDown ? 0.42 : 1, transition: instant ? 'none' : `opacity 520ms ${EASE}`, zIndex: 4 }}>{capWord}</span>
            <Up><Wire pts={k === 0 ? DOWN_A : DOWN_B} head={0} width={2.2} opacity={isDown ? 0.4 : 1} /></Up>
            {run && !isDown && <Sync period={3.2}><Token cls={k === 0 ? R.da : R.db} size={8} /></Sync>}
            <Node x={wx} y={DY} icon={data.icon} label={data.label} size={DS} w={80} tagSize={13} loop="bob" d={0.4 + k * 0.5} dim={isDown} z={5} />
          </div>
        )
      })}

      {/* the failure mark on provider A */}
      <Show on={on('fail') && down} style={{ position: 'absolute', left: WXA + WS / 2 - 14, top: RY - WS / 2 - 20, width: 34, height: 34, zIndex: 7 }}>
        <span style={{ display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: 11, background: '#FFFFFF', boxShadow: failLit ? `inset 0 0 0 2.5px ${ORANGE}, 0 8px 16px -8px rgba(255,138,61,0.8)` : 'inset 0 0 0 1.5px #FFD2B0, 0 8px 16px -10px rgba(31,64,140,0.5)' }}>
          <Ico3D name={failIcon} size={26} loop="pulse" t={1.6} />
        </span>
      </Show>

      {/* users and the router at the centre, its even split into both workloads */}
      <Node x={MX} y={UY} icon={users.icon} label={users.label} size={44} w={90} tagSize={13} loop="bob" />
      <Up><Wire pts={IN} head={9} on={split} lit={hot('split')} /></Up>
      <Node x={MX} y={RY} icon={router.icon} label={router.label} size={RS} w={90} tagSize={14} loop="spin" t={14} on={split} lit={hot('split')} z={6} />
      <Up><Wire pts={OUT_L} head={down ? 0 : 10} on={split} lit={hot('split')} dash={down ? '5 6' : undefined} color={down ? '#AEB9CA' : colors.brand} /></Up>
      <Up><Wire pts={OUT_R} head={10} on={split} lit={hot('split')} /></Up>
      {down && (
        <span aria-hidden style={{ position: 'absolute', left: (OUT_L[0][0] + LX + PW) / 2 - 2.5, top: RY - 11, width: 5, height: 22, borderRadius: 3, background: ORANGE, zIndex: 3 }} />
      )}
      {run && split && (
        <>
          <Sync key="in0" period={2.6}><Token cls={R.in0} size={9} tone={hot('split') ? ORANGE : colors.brand} /></Sync>
          <Sync key="in1" period={2.6}><Token cls={R.in1} size={9} tone={hot('split') ? ORANGE : colors.brand} /></Sync>
          {down ? <Sync key="r0" period={2.6}><Token cls={R.r0} size={9} tone={failLit ? ORANGE : colors.brand} /></Sync> : <Sync key="l0" period={2.6}><Token cls={R.l0} size={9} tone={hot('split') ? ORANGE : colors.brand} /></Sync>}
          <Sync key="r1" period={2.6}><Token cls={R.r1} size={9} tone={hot('split') || failLit ? ORANGE : colors.brand} /></Sync>
        </>
      )}

      {/* the sync loop between the two data tiles */}
      <span style={{ position: 'absolute', left: MX - 60, width: 120, top: L0[1] - 30, ...tag(13), color: syncLit ? colors.accentDark : colors.brandDeep, transition: instant ? 'none' : `color 420ms ${EASE}`, zIndex: 4 }}>{syncWord}</span>
      <SyncLoop x={L0[0]} y={L0[1]} scale={LS} lit={syncLit} />
      <Up><Wire pts={STUB_A} head={0} width={2.2} lit={syncLit} opacity={down ? 0.4 : 1} /></Up>
      <Up><Wire pts={STUB_B} head={0} width={2.2} lit={syncLit} /></Up>
      {run && !down && (
        <Sync period={3.6}>
          <Token cls={R.eight} size={9} tone={syncLit ? colors.brandDark : '#FFFFFF'} />
          <Token cls={R.sa} size={8} tone={syncLit ? ORANGE : colors.brand} />
          <Token cls={R.sb} size={8} tone={syncLit ? ORANGE : colors.brand} />
        </Sync>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ the small drawing (T14) */

/**
 * MiniTwin · the same picture at a small size, for a comparison panel: provider A, the router, provider B in one row.
 * mode 'both': both providers live, requests riding to each. mode 'standby': A live, B greyed on standby, the router's
 * way to B a dashed arrow with `arrow` (a two-line tag) under it. Box MW x MH2, placed at (x, y).
 */
export const MW = 385
export const MH2 = 72
const MY = 28
const MA = 50
const MR = 175
const MB = 335
const MT = 38
const MK = keyframes('igtm')
const MRIDE = {
  a: MK.ride('a', [[MR - MT / 2 - 4, MY], [MA + MT / 2, MY]], 0.1, 0.9, 2.4),
  b: MK.ride('b', [[MR + MT / 2 + 4, MY], [MB - MT / 2, MY]], 1.3, 2.1, 2.4),
  a2: MK.ride('a2', [[MR - MT / 2 - 4, MY], [MA + MT / 2, MY]], 1.3, 2.1, 2.4),
}

export function MiniTwin({ x, y, mode, labels, router, arrow }: { x: number; y: number; mode: 'both' | 'standby'; labels: [string, string]; router: { icon: Ico3DName; label: string }; arrow?: string }) {
  const held = useHeld()
  const standby = mode === 'standby'
  const dot = (on: boolean) => (
    <span aria-hidden style={{ position: 'absolute', right: -4, top: -4, width: 12, height: 12, borderRadius: 99, background: '#FFFFFF', display: 'grid', placeItems: 'center', boxShadow: '0 2px 6px -2px rgba(31,64,140,0.5)' }}>
      <span className={!held && on ? loopCls('blink') : undefined} style={{ width: 7, height: 7, borderRadius: 99, background: on ? colors.success : '#B5C0D0', ...loopVars(0.3, 1.8) }} />
    </span>
  )
  const lines = (arrow ?? '').split(' ')
  const half = Math.ceil(lines.length / 2) - (lines.length > 2 ? 1 : 0)
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: MW, height: MH2, zIndex: 4 }}>
      <Wire pts={[[MR - MT / 2 - 4, MY], [MA + MT / 2, MY]]} head={8} width={2.2} />
      {standby ? (
        <Wire pts={[[MR + MT / 2 + 4, MY], [MB - MT / 2, MY]]} head={8} width={2.2} dash="5 5" color="#8FA3C4" />
      ) : (
        <Wire pts={[[MR + MT / 2 + 4, MY], [MB - MT / 2, MY]]} head={8} width={2.2} />
      )}
      {!held && <Token cls={MRIDE.a} size={8} />}
      {!held && (standby ? <Token cls={MRIDE.a2} size={8} /> : <Token cls={MRIDE.b} size={8} />)}
      <Node x={MA} y={MY} icon="cloud" label={labels[0]} size={MT} w={96} tagSize={13} loop="float">{dot(true)}</Node>
      <Node x={MR} y={MY} icon={router.icon} label={router.label} size={MT} w={80} tagSize={13} loop="spin" t={14} />
      <Node x={MB} y={MY} icon="cloud" label={labels[1]} size={MT} w={96} tagSize={13} loop="float" d={0.8} dim={standby}>{dot(!standby)}</Node>
      {standby && arrow && (
        <span style={{ position: 'absolute', left: (MR + MB) / 2 - 46, width: 92, top: MY + 9, ...tag(13), whiteSpace: 'pre-line', lineHeight: 1.15 }}>{`${lines.slice(0, half).join(' ')}\n${lines.slice(half).join(' ')}`}</span>
      )}
    </div>
  )
}

export const css = LOOP + K.css() + MK.css()
