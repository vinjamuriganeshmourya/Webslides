import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Panel, Plinth, Token, Wire, elbowD, heading, keyframes, type Pt } from '../figkit'
import { Node, box, useIg, type P } from './common'

/**
 * ig-rail-switch · BEFORE AND AFTER (original: railway points). Whatever directs traffic is drawn as a track switch:
 * one track in from the users, a switch tile, a blade that pivots, and two tracks out to two targets. Re-pointing is
 * the blade flipping; a weighted (DNS) switch is the blade gone and both tracks carrying traffic.
 * First deck: Session 26 (T08, T08-B: blue-green traffic switching). Canvas 566 x 380.
 *
 * Props (all words are the slide's):
 *   from      { icon, label }  the traffic source                         default users / Users
 *   switch    { icon, label }  the switch tile                            default router / Listener
 *   targets   [{ label, tone }, { label, tone }]  upper, lower target     default Blue (blue) / Green (green)
 *   marks     { alb: { src, label }, dns: { src, label } }  the two things that can drive the switch (features)
 *   cutover   { icon, label }  default stopwatch / Cutover
 *   records   { icon, label }  default doc / Records    (cached records, with an hourglass and a countdown)
 *   routing   { icon, label }  default toggle / Routing
 *   items     this frame's presses (feature ids); the lit point lights items[lit]
 *   base      features built when the frame opens (a split frame's B half)
 * Features and what their lit loop shows:
 *   alb       the first mark wired to the switch; the blade flips upper → lower after a health tick on the lower target
 *   dns       the second mark; the blade gives way to a weighted pair of tracks, traffic shifting upper → lower
 *   cutover   a stopwatch; the blade flips at once
 *   records   cached records counting down; traffic keeps to the upper track until they expire, then follows
 *   routing   a toggle; the switch flips whole, then splits its traffic across both tracks
 * Built and unlit: re-pointed (blade on the lower target, the old path dotted, traffic on the new). Held: the same,
 * nothing moving.
 */

const W = 566
const TY = 190 // the track line
const UX = 52
const SWX = 250
const PIV = 300
const BL = 46
const ANG = 28.8
const TX = 420 // targets' left edge
const TW = 126
const UPY = 111
const DNY = 269
const MY = 44
const BOT = 312
const IN: Pt[] = [[UX + 26, TY], [PIV, TY]]
const UP: Pt[] = [...IN, [340, 168], [372, 168], [372, UPY], [TX, UPY]]
const DN: Pt[] = [...IN, [340, 212], [372, 212], [372, DNY], [TX, DNY]]
const UP_OUT: Pt[] = [[340, 168], [372, 168], [372, UPY], [TX, UPY]]
const DN_OUT: Pt[] = [[340, 212], [372, 212], [372, DNY], [TX, DNY]]
const TONE: Record<string, string> = { blue: colors.brand, green: '#16A34A', brand: colors.brand }

/* ---------------------------------------------------------------- the loops, one timeline per lit feature */
type Mode = 'pre' | 'post' | 'alb' | 'dns' | 'cutover' | 'records' | 'routing'
type Stops = [number, string][]
type TL = { per: number; blade?: Stops; up?: Stops; dn?: Stops; old?: Stops; tick?: Stops; count?: Stops; rides: [Pt[], number][] }
const B = 'transform: rotate(-28.8deg); opacity: 1'
const G = 'transform: rotate(28.8deg); opacity: 1'
const OFF = 'opacity: 0'
const ON = 'opacity: 1'
const TLS: Record<Mode, TL> = {
  pre: { per: 2.4, rides: [[UP, 0.1], [UP, 1.3]] },
  post: { per: 2.4, rides: [[DN, 0.1], [DN, 1.3]] },
  alb: {
    per: 5, blade: [[0, B], [1.8, B], [2.15, G], [4.6, G], [4.85, B], [5, B]],
    up: [[0, ON], [1.95, ON], [2.15, OFF], [4.6, OFF], [4.85, ON]], dn: [[0, OFF], [1.95, OFF], [2.15, ON], [4.6, ON], [4.85, OFF]],
    old: [[0, OFF], [1.95, OFF], [2.15, ON], [4.6, ON], [4.85, OFF]], tick: [[0, OFF], [1.3, OFF], [1.6, ON], [4.6, ON], [4.85, OFF]],
    rides: [[UP, 0.0], [DN, 2.3], [DN, 3.1]],
  },
  cutover: {
    per: 4, blade: [[0, B], [1.3, B], [1.42, G], [3.6, G], [3.85, B], [4, B]],
    up: [[0, ON], [1.32, ON], [1.42, OFF], [3.6, OFF], [3.85, ON]], dn: [[0, OFF], [1.32, OFF], [1.42, ON], [3.6, ON], [3.85, OFF]],
    old: [[0, OFF], [1.32, OFF], [1.42, ON], [3.6, ON], [3.85, OFF]], tick: [[0, OFF], [1.0, OFF], [1.2, ON], [3.6, ON], [3.85, OFF]],
    rides: [[UP, 0.0], [DN, 1.5], [DN, 2.2]],
  },
  dns: {
    per: 4.8, blade: [[0, OFF], [4.8, OFF]], up: [[0, ON], [4.8, ON]], dn: [[0, ON], [4.8, ON]],
    rides: [[UP, 0.0], [UP, 0.8], [DN, 1.6], [DN, 2.4], [DN, 3.2]],
  },
  records: {
    per: 5, blade: [[0, OFF], [5, OFF]], up: [[0, ON], [2.6, ON], [2.9, OFF], [4.7, OFF], [5, ON]], dn: [[0, ON], [5, ON]],
    count: [[0, 'transform: scaleX(1)'], [2.6, 'transform: scaleX(0)'], [4.7, 'transform: scaleX(0)'], [5, 'transform: scaleX(1)']],
    rides: [[UP, 0.0], [UP, 0.9], [UP, 1.7], [DN, 2.8], [DN, 3.5]],
  },
  routing: {
    per: 6, blade: [[0, B], [0.6, B], [0.9, G], [2.8, G], [3.1, 'transform: rotate(28.8deg); opacity: 0'], [5.6, 'transform: rotate(-28.8deg); opacity: 0'], [5.9, B], [6, B]],
    up: [[0, ON], [0.7, ON], [0.9, OFF], [2.9, OFF], [3.1, ON], [6, ON]], dn: [[0, OFF], [0.7, OFF], [0.9, ON], [5.6, ON], [5.9, OFF]],
    old: [[0, OFF], [0.7, OFF], [0.9, ON], [2.9, ON], [3.1, OFF]],
    rides: [[DN, 1.0], [DN, 1.8], [UP, 3.2], [DN, 3.7], [UP, 4.2], [DN, 4.6]],
  },
}
const K = keyframes('igrs')
const pc = (t: number, per: number) => `${((t / per) * 100).toFixed(2)}%`
const CSS: string[] = []
const CLS: Record<string, Record<string, string>> = {}
const RIDES: Record<string, string[]> = {}
for (const [m, tl] of Object.entries(TLS) as [Mode, TL][]) {
  CLS[m] = {}
  for (const part of ['blade', 'up', 'dn', 'old', 'tick', 'count'] as const) {
    const st = tl[part]
    if (!st) continue
    const c = `igrs-${m}-${part}`
    CSS.push(`@keyframes ${c} { ${st.map(([t, v]) => `${pc(t, tl.per)} { ${v} }`).join(' ')} } .${c} { animation: ${c} ${tl.per}s ${EASE} infinite }`)
    CLS[m][part] = c
  }
  RIDES[m] = tl.rides.map(([pts, t0], i) => K.ride(`${m}${i}`, pts, t0, t0 + 1.35, tl.per))
}
const LOOP = `
.cc-still .igrs, .deck-thumb .igrs { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igrs { animation: none !important } }
`

/* ---------------------------------------------------------------- pieces */
const track = (pts: Pt[]) => (
  <svg aria-hidden width={W} height={380} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 1, pointerEvents: 'none' }}>
    <path d={elbowD(pts, 12)} fill="none" stroke="#DCE6FA" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    <path d={elbowD(pts, 12)} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeDasharray="3 7" strokeLinejoin="round" />
  </svg>
)
/** the live overlay of one track, its own root svg so its opacity loop stays on the compositor */
const overlay = (pts: Pt[], color: string, cls: string | undefined, style: CSSProperties, dash?: string) => (
  <svg aria-hidden width={W} height={380} className={cls ? `igrs ${cls}` : undefined} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 2, pointerEvents: 'none', ...style }}>
    <path d={elbowD(pts, 12)} fill="none" stroke={color} strokeWidth={dash ? 3 : 4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
  </svg>
)

type Feature = 'alb' | 'dns' | 'cutover' | 'records' | 'routing'
type It = { icon?: Ico3DName; label?: string }
type Mark = { src: string; label: string }

export function RailSwitch(p: P) {
  const { step, lit, held } = useIg(p)
  const items = (p.items as Feature[]) ?? []
  const base = (p.base as Feature[]) ?? []
  const has = (f: Feature) => base.includes(f) || items.slice(0, step).includes(f)
  const hot: Feature | undefined = lit >= 0 ? items[lit] : undefined
  const it = (k: string, icon: Ico3DName, label: string) => (((o: It) => ({ icon: (o.icon ? String(o.icon).replace(/^i3d:/, '') : icon) as Ico3DName, label: o.label ?? label }))((p[k] as It) ?? {})) as Required<It>
  const from = it('from', 'users', 'Users')
  const sw = it('switch', 'router', 'Listener')
  const cut = it('cutover', 'stopwatch', 'Cutover')
  const rec = it('records', 'doc', 'Records')
  const rout = it('routing', 'toggle', 'Routing')
  const targets = (p.targets as { label: string; tone?: string }[]) ?? [{ label: 'Blue', tone: 'blue' }, { label: 'Green', tone: 'green' }]
  const marks = (p.marks as { alb?: Mark; dns?: Mark }) ?? {}
  const flipped = has('alb') || has('cutover') || has('routing') || has('dns')
  const mode: Mode = held ? 'post' : hot ?? (flipped ? 'post' : 'pre')
  const cls = CLS[mode] ?? {}
  const live = mode === 'pre' ? 'up' : 'dn'
  /* static fallbacks for the parts a mode does not animate */
  const sBlade: CSSProperties = { transform: `rotate(${mode === 'pre' ? -ANG : ANG}deg)`, opacity: 1 }
  const sUp: CSSProperties = { opacity: live === 'up' ? 1 : 0 }
  const sDn: CSSProperties = { opacity: live === 'dn' ? 1 : 0 }
  const sOld: CSSProperties = { opacity: mode === 'post' ? 1 : 0 }
  const tone = (k: number) => TONE[targets[k]?.tone ?? (k === 0 ? 'blue' : 'green')]
  const loopCls = (part: string) => (cls[part] ? `igrs ${cls[part]}` : undefined)

  const target = (k: 0 | 1) => {
    const y = (k === 0 ? UPY : DNY) - 53
    return (
      <Panel x={TX} y={y} w={TW} h={106} edge={tone(k)} radius={18}>
        {[0, 1].map((i) => (
          <div key={i} style={{ ...box(TW / 2 - 44 + i * 48, 20, 40, 40), display: 'grid', placeItems: 'center' }}>
            <Plinth size={40}><Ico3D name="server" size={29} loop="bob" d={i * 0.5 + k * 0.3} /></Plinth>
          </div>
        ))}
        <span style={{ ...box(0, 68, TW, 18), ...heading(15, tone(k)), textAlign: 'center' }}>{targets[k].label}</span>
      </Panel>
    )
  }

  return (
    <div style={{ position: 'relative', width: W, height: 380 }}>
      <style>{CSS.join('\n') + LOOP + K.css()}</style>
      {/* the rails */}
      {track([IN[0], [PIV, TY]])}
      {track([[PIV, TY], ...UP_OUT])}
      {track([[PIV, TY], ...DN_OUT])}
      {/* live overlays: inbound always, the two outbound by mode; the old path dotted once re-pointed */}
      {overlay(IN, colors.brand, undefined, {})}
      {overlay(UP_OUT, tone(0), loopCls('up'), cls.up ? {} : sUp)}
      {overlay(DN_OUT, tone(1), loopCls('dn'), cls.dn ? {} : sDn)}
      {overlay(UP_OUT, tone(0), loopCls('old'), cls.old ? {} : sOld, '2 7')}
      {/* the blade, pivoting where the tracks part */}
      <div className={loopCls('blade')} style={{ position: 'absolute', left: PIV, top: TY - 4, width: BL, height: 8, borderRadius: 99, background: `linear-gradient(90deg, ${colors.brandDark}, ${colors.brand})`, boxShadow: '0 4px 10px -4px rgba(1,70,199,0.6)', transformOrigin: '0 50%', zIndex: 3, ...(cls.blade ? {} : sBlade) }} />
      <span aria-hidden style={{ position: 'absolute', left: PIV - 7, top: TY - 7, width: 14, height: 14, borderRadius: 99, background: '#FFFFFF', boxShadow: `inset 0 0 0 3px ${colors.brandDark}`, zIndex: 4 }} />
      {/* traffic */}
      {!held && RIDES[mode].map((c) => <Token key={c} cls={c} />)}
      {/* source, switch, targets */}
      <Node x={UX} y={TY} icon={from.icon} label={from.label} size={52} w={90} tagSize={13} z={5} />
      <Node x={SWX} y={TY} icon={sw.icon} label={sw.label} size={52} w={90} tagSize={13} z={5} />
      {target(0)}
      {target(1)}
      {/* the health tick on the new target before the blade moves */}
      <span aria-hidden className={loopCls('tick')} style={{ position: 'absolute', left: TX + TW - 14, top: DNY - 53 - 10, width: 24, height: 24, borderRadius: 99, background: '#16A34A', color: '#FFFFFF', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 800, boxShadow: '0 0 0 3px #FFFFFF', zIndex: 6, ...(cls.tick ? {} : { opacity: flipped || held ? 1 : 0 }) }}>✓</span>
      {/* what drives the switch: the two marks, wired down to it */}
      {marks.alb && <Wire pts={[[SWX - 36, MY], [SWX, MY], [SWX, TY - 27]]} head={9} width={2.4} on={has('alb')} lit={hot === 'alb'} />}
      {marks.dns && <Wire pts={[[SWX + 36, MY], [SWX, MY], [SWX, TY - 27]]} head={9} width={2.4} on={has('dns')} lit={hot === 'dns'} />}
      {marks.alb && <Node x={SWX - 64} y={MY} mark={marks.alb.src} label={marks.alb.label} size={50} w={100} tagSize={13} on={has('alb')} lit={hot === 'alb'} />}
      {marks.dns && <Node x={SWX + 64} y={MY} mark={marks.dns.src} label={marks.dns.label} size={50} w={100} tagSize={13} on={has('dns')} lit={hot === 'dns'} />}
      {/* T08-B: cutover speed, cached records, routing method */}
      <Node x={UX} y={BOT} icon={rec.icon} label={rec.label} size={48} w={90} tagSize={13} on={has('records')} lit={hot === 'records'}>
        <span style={{ position: 'absolute', right: -12, top: -8, width: 26, height: 26, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center', zIndex: 5 }}>
          <Ico3D name="hourglass" size={18} loop="swing" t={2.5} />
        </span>
      </Node>
      <div style={{ ...box(UX + 36, BOT - 4, 50, 8), borderRadius: 99, background: colors.surface2, boxShadow: `inset 0 0 0 1px ${colors.line}`, overflow: 'hidden', opacity: has('records') ? 1 : 0, transition: `opacity 520ms ${EASE}` }}>
        <div className={loopCls('count')} style={{ position: 'absolute', inset: 0, transformOrigin: 'left center', borderRadius: 99, background: hot === 'records' ? '#FF8A3D' : colors.brand, ...(cls.count ? {} : { transform: 'scaleX(0.35)' }) }} />
      </div>
      <Node x={176} y={BOT} icon={cut.icon} label={cut.label} size={48} w={90} tagSize={13} on={has('cutover')} lit={hot === 'cutover'} loop={hot === 'cutover' ? 'spin' : 'bob'} />
      <Node x={300} y={BOT} icon={rout.icon} label={rout.label} size={48} w={90} tagSize={13} on={has('routing')} lit={hot === 'routing'} loop="pulse" />
    </div>
  )
}

export const css = ''
