import { useEffect, useId, useState, type CSSProperties } from 'react'
import { colors, fonts } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Badge, type Ico3DName } from '../icons3d'
import { EASE, keyframes, ORANGE, Plinth, Show, tag, Token, Wire, type Pt } from '../figkit'
import { Node, useIg, type P } from './common'

/** an icon name from deck data: `i3d:<name>` (the validator's form) or a bare name */
const i3 = (n: string) => n.replace(/^i3d:/, '') as Ico3DName

/*
 * ig-timeline · A TIME AXIS (infographics skill §1: timeline). One pattern, two modes, everything from props.
 * First deck: Session 26 Deployment Strategies & Rollback (T02, T02-B recreate: `spans`; T09, T09-B the bad green
 * release: `events`).
 *
 * mode 'spans'   a row of users above, a bar of SPANS on the axis (old grey / new blue / gap orange hatch: a break with
 *                nothing serving), brackets under the axis with an icon under each, a bottom row of nodes wired up to
 *                the bar. A user above a shown gap is greyed. Quiet loop: a time cursor walks the bar.
 * mode 'events'  a value line in proportion over the axis (an area under it), a threshold band, tick labels on the
 *                axis, event nodes under their ticks, bands and brackets lower down. Quiet loop: a pulse rides the line.
 *
 * Every element has `at` (the press it appears on, 0 = from the start; the B frame of a split lists the A frame's
 * elements at 0) and `lit` (the 1-based point it lights with; one element group lit at a time, following `litAt`).
 * Held (?still): all built, nothing lit, nothing moving. Canvas 566 x 380 (points frame, pointsW 520).
 *
 * props (both modes)
 *   steps, mode: 'spans' | 'events'
 *   axis       { from, to }                      the time domain
 *   brackets   [{ from, to, at?, lit?, icon?, label? }]   a span marked under the axis; spans mode: icon + tag under it
 * spans mode
 *   users      { count, icon?: 'user' }          a row of user tiles spread over the axis (greyed above a shown gap)
 *   spans      [{ from, to, tone: 'old' | 'new' | 'gap', label?, icon?, at?, lit?, cut?: { at, to }, tool?: { icon, at?, lit? } }]
 *              `cut`: on press `at` the span ends at `to` (a rollback cutting the new version short);
 *              `tool`: a small icon drawn on the bar (an internal tool)
 *   windows    [{ from, to, at?, lit? }]         a shaded window over the bar (a maintenance window)
 *   nodes      [{ t, icon? | mark?, label, badge?, at?, lit?, wires?: number[] }]   bottom row; `wires`: times it
 *              wires up to (the bar's underside)
 * events mode
 *   ticks      [{ t, label }]                    tick labels on the axis (the TR's times)
 *   series     { max, points: [[t, v]], marks?: [{ v, text }], more?: { points, at?, lit? } }  the value line (v in
 *              the axis unit, drawn in proportion 0..max); `more` extends it on a later press; `marks` label the y axis
 *   threshold  { v, label, at?, lit? }           a red dashed line (a limit), a soft band behind it while lit, a ring
 *              where the line first crosses it
 *   events     [{ t, icon, over?, tag?, mono?, at?, lit? }]   nodes under the axis (`over`: a second icon on the tile's
 *              corner; `tag`: a word or a code value under the tile)
 *   bands      [{ from, to, icon, label, at?, lit? }]   a long band at the foot (an environment kept running)
 */

type At = { at?: number; lit?: number }
type Span = At & { from: number; to: number; tone: 'old' | 'new' | 'gap'; label?: string; icon?: Ico3DName; cut?: { at: number; to: number }; tool?: At & { icon: Ico3DName } }
type Bracket = At & { from: number; to: number; icon?: Ico3DName; label?: string }
type Win = At & { from: number; to: number }
type NodeT = At & { t: number; icon?: Ico3DName; mark?: string; label: string; badge?: Badge; wires?: number[] }
type Ev = At & { t: number; icon: Ico3DName; over?: Ico3DName; tag?: string; mono?: boolean }
type Band = At & { from: number; to: number; icon: Ico3DName; label: string }
type Series = { max: number; points: [number, number][]; marks?: { v: number; text: string }[]; more?: At & { points: [number, number][] } }
type Thr = At & { v: number; label: string }

const W = 566
const H = 380
const LIT_GLOW = `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -10px rgba(255,138,61,0.75)`
const DANGER = '#E5484D'
const OLD_BG = 'linear-gradient(180deg, #E6EAF1 0%, #CDD5E1 100%)'
const NEW_BG = `linear-gradient(180deg, #5C86FF 0%, ${colors.brand} 100%)`
const GAP_BG = 'repeating-linear-gradient(135deg, #FFF4EA 0 7px, #FFE3CC 7px 14px)'

/** a one-shot left-to-right reveal (a line drawing itself), instant on jumps and held frames */
function useDraw(on: boolean, held: boolean) {
  const instant = useInstant()
  const [go, setGo] = useState(instant || held)
  useEffect(() => {
    if (!on) return setGo(false)
    if (instant || held) return setGo(true)
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGo(true)))
    return () => cancelAnimationFrame(id)
  }, [on, instant, held])
  return {
    clipPath: go && on ? 'inset(-12px -12px -12px -12px)' : 'inset(-12px 100% -12px -12px)',
    transition: instant || held ? 'none' : `clip-path 860ms ${EASE} 120ms`,
  } as CSSProperties
}

/** a bracket under a span: two ticks and a centre tick, orange while lit */
function BracketMark({ x0, x1, y, lit, on, delay = 0 }: { x0: number; x1: number; y: number; lit: boolean; on: boolean; delay?: number }) {
  const instant = useInstant()
  const c = lit ? ORANGE : colors.brand
  const xc = (x0 + x1) / 2
  return (
    <Show on={on} delay={delay} style={{ position: 'absolute', left: 0, top: 0, zIndex: 3 }}>
      <svg aria-hidden width={1} height={1} style={{ position: 'absolute', overflow: 'visible' }}>
        <path d={`M ${x0 + 1} ${y} L ${x0 + 1} ${y + 8} L ${x1 - 1} ${y + 8} L ${x1 - 1} ${y} M ${xc} ${y + 8} L ${xc} ${y + 14}`} fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" style={{ transition: instant ? 'none' : `stroke 420ms ${EASE}` }} />
      </svg>
    </Show>
  )
}

/** an event tile: a 3D icon on its plinth, a second icon on its corner when given */
function EventTile({ x, y, ev, on, lit, d }: { x: number; y: number; ev: Ev; on: boolean; lit: boolean; d: number }) {
  const size = 44
  return (
    <Show on={on} style={{ position: 'absolute', left: x - 60, width: 120, top: y - size / 2, zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <Plinth size={size} lit={lit}>
          <Ico3D name={i3(ev.icon)} size={31} loop={lit ? 'pulse' : 'bob'} d={d} />
        </Plinth>
        {ev.over && (
          <span style={{ position: 'absolute', right: -9, bottom: -7, width: 24, height: 24, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center', zIndex: 5 }}>
            <Ico3D name={i3(ev.over)} size={17} loop="tilt" d={d + 0.4} t={2.6} />
          </span>
        )}
      </div>
      {ev.tag && <span style={{ ...tag(14), marginTop: 7, ...(ev.mono ? { fontFamily: fonts.mono, fontVariantLigatures: 'none', fontWeight: 600 } : {}) }}>{ev.tag}</span>}
    </Show>
  )
}

function Cursor({ uid, x0, x1, y0, y1 }: { uid: string; x0: number; x1: number; y0: number; y1: number }) {
  return <span aria-hidden className={`${uid}-cur`} style={{ position: 'absolute', left: x0 - 1, top: y0, height: y1 - y0, width: 2.5, borderRadius: 2, background: colors.brandDark, opacity: 0, zIndex: 6, ['--x' as string]: `${x1 - x0}px` }} />
}

export function Timeline(p: P) {
  const { lit, held, s } = useIg(p)
  const uid = 'igtl' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const mode = (p.mode as string) === 'events' ? 'events' : 'spans'
  const axis = (p.axis as { from: number; to: number }) ?? { from: 0, to: 10 }
  const on = (e: At) => s(e.at ?? 0)
  const isLit = (e: At) => e.lit !== undefined && lit === e.lit - 1
  const brackets = (p.brackets as Bracket[]) ?? []
  const loopCss = (dur: number) => `.cc-still .${uid}-cur, .deck-thumb .${uid}-cur, .cc-still .${uid}-dot, .deck-thumb .${uid}-dot { animation: none !important; opacity: 0 !important; }
@media (prefers-reduced-motion: reduce) { .${uid}-cur, .${uid}-dot { animation: none !important; opacity: 0 !important; } }
@keyframes ${uid}-cur { 0% { transform: translateX(0); opacity: 0 } 5% { opacity: 0.6 } 95% { opacity: 0.6 } 100% { transform: translateX(var(--x)); opacity: 0 } }
.${uid}-cur { animation: ${uid}-cur ${dur}s linear infinite; }`

  if (mode === 'spans') {
    const X0 = 40
    const X1 = 526
    const tx = (t: number) => X0 + ((t - axis.from) / (axis.to - axis.from)) * (X1 - X0)
    const USERS_Y = 44
    const BAR_Y = 84
    const BAR_H = 44
    const AXIS_Y = 146
    const BR_Y = 154
    const ICON_Y = 204
    const NODE_Y = 304
    const spans = (p.spans as Span[]) ?? []
    const users = (p.users as { count: number; icon?: Ico3DName }) ?? { count: 0 }
    const windows = (p.windows as Win[]) ?? []
    const nodes = (p.nodes as NodeT[]) ?? []
    const endOf = (sp: Span) => (sp.cut && s(sp.cut.at) ? sp.cut.to : sp.to)
    const gapsShown = spans.filter((sp) => sp.tone === 'gap' && on(sp))
    const userTs = Array.from({ length: users.count }, (_, i) => axis.from + ((i + 0.5) / users.count) * (axis.to - axis.from))
    /* every wire carries a flow dot from its node up to the bar */
    const KW = keyframes(uid + 'w')
    const wirePts = nodes.map((nd) => (nd.wires ?? []).map((wt): Pt[] => {
      const x = tx(wt)
      const side = x < tx(nd.t) ? -1 : 1
      return [[tx(nd.t) + side * 25, NODE_Y], [x, NODE_Y], [x, BAR_Y + BAR_H + 2]]
    }))
    const rides = wirePts.map((ws, i) => ws.map((pts, k) => KW.ride(`n${i}w${k}`, pts, 0.2 + k * 0.5, 1.8 + k * 0.5, 3.4)))
    return (
      <div style={{ position: 'relative', width: W, height: H }}>
        <style>{loopCss(6.4) + '\n' + KW.css()}</style>
        {/* users above the bar: greyed where nothing serves them */}
        {userTs.map((t, i) => {
          const down = gapsShown.some((g) => t > g.from && t < endOf(g))
          return (
            <div key={i} style={{ position: 'absolute', left: tx(t) - 17, top: USERS_Y - 17, zIndex: 3, opacity: down ? 0.32 : 1, filter: down ? 'grayscale(1)' : 'none', transition: held ? 'none' : `opacity 520ms ${EASE}, filter 520ms ${EASE}` }}>
              <Plinth size={34}><Ico3D name={i3(users.icon ?? 'user')} size={24} loop={down ? 'none' : 'bob'} d={i * 0.37} /></Plinth>
            </div>
          )
        })}
        {/* windows behind the bar */}
        {windows.map((wd, i) => (
          <Show key={`w${i}`} on={on(wd)} style={{ position: 'absolute', left: tx(wd.from) - 6, width: tx(wd.to) - tx(wd.from) + 12, top: BAR_Y - 8, height: BAR_H + 16, zIndex: 1 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: 'rgba(45,99,251,0.09)', border: `1.5px dashed ${isLit(wd) ? ORANGE : '#9DB6F5'}`, transition: held ? 'none' : `border-color 420ms ${EASE}` }} />
          </Show>
        ))}
        {/* the bar of spans */}
        {spans.map((sp, i) => {
          const x0 = tx(sp.from)
          const x1 = tx(endOf(sp))
          const l = isLit(sp)
          const bg = sp.tone === 'old' ? OLD_BG : sp.tone === 'new' ? NEW_BG : GAP_BG
          const ink = sp.tone === 'new' ? '#FFFFFF' : sp.tone === 'gap' ? '#C2561A' : colors.ink
          const rim = sp.tone === 'gap' ? 'inset 0 0 0 1.5px #FFC79E' : sp.tone === 'old' ? 'inset 0 0 0 1px #B9C3D2' : 'inset 0 0 0 1px #1F4FD8'
          return (
            <Show key={`s${i}`} on={on(sp)} delay={(sp.at ?? 0) === 0 ? i * 130 : 0} style={{ position: 'absolute', left: x0 + 2, top: BAR_Y, height: BAR_H, width: Math.max(0, x1 - x0 - 4), zIndex: 2, transition: held ? 'none' : `width 860ms ${EASE}, opacity 520ms ${EASE}, transform 520ms ${EASE}` }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: bg, boxShadow: l ? LIT_GLOW : `${rim}, 0 8px 16px -12px rgba(31,64,140,0.45)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden', transition: held ? 'none' : `box-shadow 420ms ${EASE}` }}>
                {sp.tool && (
                  <Show on={on(sp.tool)} style={{ display: 'grid', placeItems: 'center' }}>
                    <span style={{ width: 30, height: 30, borderRadius: 9, background: '#FFFFFF', boxShadow: isLit(sp.tool) ? `inset 0 0 0 2px ${ORANGE}` : 'inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center' }}>
                      <Ico3D name={i3(sp.tool.icon)} size={22} loop="bob" d={0.3} />
                    </span>
                  </Show>
                )}
                {sp.icon && <Ico3D name={i3(sp.icon)} size={22} loop="bob" d={i * 0.4} />}
                {sp.label && <span style={{ ...tag(14, ink), fontWeight: 700 }}>{sp.label}</span>}
              </div>
            </Show>
          )
        })}
        {!held && <Cursor uid={uid} x0={X0} x1={X1} y0={BAR_Y - 6} y1={BAR_Y + BAR_H + 6} />}
        {/* the axis */}
        <svg aria-hidden width={1} height={1} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 2 }}>
          <path d={`M ${X0} ${AXIS_Y} L ${X1 + 8} ${AXIS_Y}`} stroke={colors.line} strokeWidth={2.4} strokeLinecap="round" />
          <polygon points={`${X1 + 16},${AXIS_Y} ${X1 + 6},${AXIS_Y - 6} ${X1 + 6},${AXIS_Y + 6}`} fill={colors.line} />
        </svg>
        {/* brackets, each with its icon and tag under it */}
        {brackets.map((b, i) => {
          const l = isLit(b)
          const xc = (tx(b.from) + tx(b.to)) / 2
          return (
            <div key={`b${i}`}>
              <BracketMark x0={tx(b.from) + 2} x1={tx(b.to) - 2} y={BR_Y} lit={l} on={on(b)} />
              {b.icon && <Node x={xc} y={ICON_Y} size={42} icon={i3(b.icon)} label={b.label} on={on(b)} lit={l} delay={260} loop={l ? 'pulse' : 'bob'} d={i * 0.5} w={110} />}
            </div>
          )
        })}
        {/* the bottom row, wired up to the bar */}
        {nodes.map((nd, i) => {
          const l = isLit(nd)
          return (
            <div key={`n${i}`}>
              {wirePts[i].map((pts, k) => (
                <div key={k}>
                  <Wire pts={pts} on={on(nd)} lit={l} delay={200} head={9} width={2.4} />
                  <Token cls={rides[i][k]} on={on(nd)} tone={l ? ORANGE : colors.brand} size={9} />
                </div>
              ))}
              <Node x={tx(nd.t)} y={NODE_Y} size={50} icon={nd.icon && i3(nd.icon)} mark={nd.mark} badge={nd.badge} label={nd.label} on={on(nd)} lit={l} loop={l ? 'pulse' : 'bob'} d={i * 0.6} w={120} />
            </div>
          )
        })}
      </div>
    )
  }

  /* ───────────── events mode */
  const CX0 = 78
  const CX1 = 522
  const CT = 30
  const CB = 184
  const series = (p.series as Series) ?? { max: 10, points: [] }
  const thr = p.threshold as Thr | undefined
  const ticks = (p.ticks as { t: number; label: string }[]) ?? []
  const events = (p.events as Ev[]) ?? []
  const bands = (p.bands as Band[]) ?? []
  const tx = (t: number) => CX0 + ((t - axis.from) / (axis.to - axis.from)) * (CX1 - CX0)
  const ty = (v: number) => CB - (v / series.max) * (CB - CT)
  const EV_Y = 246
  const BR_Y2 = 290
  const BAND_Y = 314
  const BAND_H = 46
  const toXY = (pts: [number, number][]) => pts.map(([t, v]) => [tx(t), ty(v)] as Pt)
  const base = toXY(series.points)
  const more = series.more ? toXY([series.points[series.points.length - 1], ...series.more.points]) : []
  const path = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = (pts: Pt[]) => `${path(pts)} L ${pts[pts.length - 1][0].toFixed(1)} ${CB} L ${pts[0][0].toFixed(1)} ${CB} Z`
  /* where the line first climbs through the threshold */
  let cross: Pt | null = null
  if (thr) {
    const all = series.points
    for (let i = 0; i < all.length - 1 && !cross; i++) {
      const [t0, v0] = all[i]
      const [t1, v1] = all[i + 1]
      if (v0 < thr.v && v1 >= thr.v) cross = [tx(t0 + ((thr.v - v0) / (v1 - v0)) * (t1 - t0)), ty(thr.v)]
    }
  }
  const baseDraw = useDraw(true, held)
  const moreOn = series.more ? on(series.more) : false
  const moreDraw = useDraw(moreOn, held)
  const moreLit = series.more ? isLit(series.more) : false
  const thrLit = thr ? isLit(thr) : false
  /* the pulse riding the drawn line */
  const ridePts = moreOn ? [...base, ...more.slice(1)] : base
  const lens = ridePts.slice(1).map((q, i) => Math.hypot(q[0] - ridePts[i][0], q[1] - ridePts[i][1]))
  const total = lens.reduce((a, b) => a + b, 0) || 1
  let acc = 0
  const frames = ridePts.map((q, i) => {
    if (i) acc += lens[i - 1]
    return `${((acc / total) * 88 + 4).toFixed(2)}% { transform: translate(${q[0].toFixed(1)}px, ${q[1].toFixed(1)}px) }`
  })
  const dotCss = `@keyframes ${uid}-dot${moreOn ? 'm' : ''} { 0% { transform: translate(${ridePts[0][0]}px, ${ridePts[0][1]}px); opacity: 0 } ${frames.join(' ')} 4% { opacity: 1 } 92% { opacity: 1 } 100% { transform: translate(${ridePts[ridePts.length - 1][0]}px, ${ridePts[ridePts.length - 1][1]}px); opacity: 0 } }
.${uid}-dot { animation: ${uid}-dot${moreOn ? 'm' : ''} 5.6s cubic-bezier(0.45,0,0.55,1) infinite; }`
  const gradId = `${uid}-a`
  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <style>{loopCss(6) + '\n' + dotCss}</style>
      {/* y axis labels (the TR's values) */}
      {[...(series.marks ?? []), ...(thr ? [{ v: thr.v, text: thr.label }] : [])].map((m) => {
        const isThr = thr && m.v === thr.v
        const show = !isThr || on(thr!)
        return (
          <Show key={m.text} on={show} style={{ position: 'absolute', left: 20, width: CX0 - 30, top: ty(m.v) - 9, height: 18, textAlign: 'right', zIndex: 3 }}>
            <span style={{ ...tag(14, isThr ? DANGER : colors.brandDeep), fontWeight: 700 }}>{m.text}</span>
          </Show>
        )
      })}
      {/* threshold band (while lit) and its dashed line */}
      {thr && (
        <Show on={on(thr)} style={{ position: 'absolute', left: CX0, width: CX1 - CX0, top: ty(thr.v) - 9, height: 18, zIndex: 1 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 6, background: 'rgba(255,138,61,0.16)', opacity: thrLit ? 1 : 0, transition: held ? 'none' : `opacity 420ms ${EASE}` }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 8, height: 0, borderTop: `2.4px dashed ${DANGER}` }} />
        </Show>
      )}
      {/* the value line: an area under it, drawn once */}
      <svg aria-hidden width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 2, pointerEvents: 'none' }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={colors.brand} stopOpacity="0.28" />
            <stop offset="1" stopColor={colors.brand} stopOpacity="0.03" />
          </linearGradient>
        </defs>
        {/* the chart's frame: the y axis */}
        <path d={`M ${CX0} ${CT - 6} L ${CX0} ${CB}`} stroke={colors.line} strokeWidth={2} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', ...baseDraw }}>
        <svg aria-hidden width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
          <path d={area(base)} fill={`url(#${gradId})`} />
          <path d={path(base)} fill="none" stroke={colors.brand} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
      {series.more && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none', opacity: moreOn ? 1 : 0, ...moreDraw }}>
          <svg aria-hidden width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
            <path d={area(more)} fill={`url(#${gradId})`} />
            <path d={path(more)} fill="none" stroke={moreLit ? ORANGE : colors.brand} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" style={{ transition: held ? 'none' : `stroke 420ms ${EASE}` }} />
          </svg>
        </div>
      )}
      {/* the crossing ring */}
      {cross && thr && (
        <Show on={on(thr)} style={{ position: 'absolute', left: cross[0] - 9, top: cross[1] - 9, width: 18, height: 18, zIndex: 4 }}>
          <span style={{ display: 'block', width: 18, height: 18, borderRadius: 99, background: '#FFFFFF', boxShadow: `inset 0 0 0 3px ${thrLit ? ORANGE : DANGER}, 0 4px 10px -4px rgba(31,64,140,0.5)` }} />
        </Show>
      )}
      {/* the pulse on the line */}
      {!held && (
        <span aria-hidden style={{ position: 'absolute', left: -6, top: -6, width: 12, height: 12, zIndex: 5, pointerEvents: 'none' }}>
          <span className={`${uid}-dot`} key={moreOn ? 'm' : 'b'} style={{ display: 'block', width: 12, height: 12, borderRadius: 99, background: colors.brand, boxShadow: `0 0 0 4px ${colors.brand}2e, 0 4px 10px -4px ${colors.brand}`, opacity: 0 }} />
        </span>
      )}
      {/* the time axis (the chart's baseline) and its ticks */}
      <svg aria-hidden width={1} height={1} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', zIndex: 3 }}>
        <path d={`M ${CX0} ${CB} L ${CX1 + 10} ${CB}`} stroke={colors.line} strokeWidth={2.4} strokeLinecap="round" />
        <polygon points={`${CX1 + 18},${CB} ${CX1 + 8},${CB - 6} ${CX1 + 8},${CB + 6}`} fill={colors.line} />
        {ticks.map((k) => <circle key={k.label} cx={tx(k.t)} cy={CB} r={4.5} fill="#FFFFFF" stroke={colors.brand} strokeWidth={2.4} />)}
      </svg>
      {ticks.map((k) => (
        <span key={k.label} style={{ position: 'absolute', left: tx(k.t) - 40, width: 80, top: CB + 9, ...tag(14, colors.ink), zIndex: 3 }}>{k.label}</span>
      ))}
      {/* events under their ticks */}
      {events.map((ev, i) => <EventTile key={i} x={tx(ev.t)} y={EV_Y} ev={ev} on={on(ev)} lit={isLit(ev)} d={i * 0.5} />)}
      {/* brackets under the events */}
      {brackets.map((b, i) => <BracketMark key={`b${i}`} x0={tx(b.from)} x1={tx(b.to)} y={BR_Y2} lit={isLit(b)} on={on(b)} />)}
      {/* bands at the foot */}
      {bands.map((b, i) => {
        const l = isLit(b)
        return (
          <Show key={`band${i}`} on={on(b)} style={{ position: 'absolute', left: tx(b.from) - 22, width: tx(b.to) - tx(b.from) + 44, top: BAND_Y, height: BAND_H, zIndex: 3 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: 'linear-gradient(90deg, #EAF0FF 0%, #DCE6FF 100%)', boxShadow: l ? LIT_GLOW : 'inset 0 0 0 1.5px #A9C0F8, 0 8px 16px -12px rgba(31,64,140,0.45)', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', transition: held ? 'none' : `box-shadow 420ms ${EASE}` }}>
              <Plinth size={34}><Ico3D name={i3(b.icon)} size={24} loop="bob" d={0.2} /></Plinth>
              <span style={{ ...tag(15, colors.brandDark), fontWeight: 700 }}>{b.label}</span>
              <span aria-hidden style={{ flex: 1, height: 4, borderRadius: 4, background: `repeating-linear-gradient(90deg, ${colors.brand}66 0 10px, transparent 10px 18px)` }} />
            </div>
          </Show>
        )
      })}
    </div>
  )
}

export const css = ''
