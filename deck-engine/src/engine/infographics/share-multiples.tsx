import { useEffect, useId, useState, type CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Panel, Plinth, tag } from '../figkit'
import { useIg, type P } from './common'

/** an icon name from deck data: `i3d:<name>` (the validator's form) or a bare name */
const i3 = (n: string) => n.replace(/^i3d:/, '') as Ico3DName

/*
 * ig-share-multiples · SMALL MULTIPLES OF A SHARE OVER TIME (infographics skill §1: quantities over time).
 * First deck: Session 26 Deployment Strategies & Rollback (T01: recreate / rolling / blue-green / canary traffic).
 *
 * One small stacked-area chart per item, in a grid (2 x 2 for four items, one row for up to three): the NEW share
 * (blue) rises from the baseline, the OLD share (grey) fills the rest up to 100 %; inside a `gap` neither serves
 * (an empty break). Item k appears on press k and its curve draws itself (860 ms, a one-shot clip); the lit item's
 * card rings orange; once built a quiet time cursor sweeps each chart (an HTML bar, transform only). Held: all built,
 * nothing lit, no cursor.
 *
 * Canvas 566 x 380 (a points frame with pointsW 520).
 *
 * props
 *   steps      presses (one per item)
 *   items      [{ label, icon: Ico3DName, points: [[t, newShare], ...], gap?: [t0, t1] }]
 *              t and newShare in 0..1; two points with the same t make a step (a sudden change)
 *   legend     { old: string, new: string }   the two swatch tags under the grid (TR words)
 */

type Item = { label: string; icon: Ico3DName; points: [number, number][]; gap?: [number, number] }

const W = 566
const H = 380
const PAD = 20
const GAP_X = 14
const GAP_Y = 12
const LEG_H = 18
const OLD_FILL = 'linear-gradient(180deg, #E3E8F0 0%, #CDD5E1 100%)'
const OLD_LINE = '#9AA7BA'
const NEW_LINE = colors.brand

/** the new share at x: the right-hand limit (`right`) or the left-hand limit at a step */
function shareAt(pts: [number, number][], x: number, right: boolean) {
  if (x <= pts[0][0]) return pts[0][1]
  const last = pts[pts.length - 1]
  if (x >= last[0]) return last[1]
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, v0] = pts[i]
    const [t1, v1] = pts[i + 1]
    if (t0 === t1) continue
    const inSeg = right ? t0 <= x && x < t1 : t0 < x && x <= t1
    if (inSeg) return v0 + ((x - t0) / (t1 - t0)) * (v1 - v0)
  }
  return last[1]
}

/** the curve's points inside [a, b], step pairs kept in order */
function piece(pts: [number, number][], a: number, b: number): [number, number][] {
  const out: [number, number][] = [[a, shareAt(pts, a, true)]]
  for (const p of pts) if (p[0] > a && p[0] < b) out.push(p)
  out.push([b, shareAt(pts, b, false)])
  return out
}

function Chart({ item, w, h, on, lit, uid, k, held }: { item: Item; w: number; h: number; on: boolean; lit: boolean; uid: string; k: number; held: boolean }) {
  const instant = useInstant()
  const [go, setGo] = useState(instant || held)
  useEffect(() => {
    if (!on) return setGo(false)
    if (instant || held) return setGo(true)
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGo(true)))
    return () => cancelAnimationFrame(id)
  }, [on, instant, held])
  const X = (t: number) => t * w
  const Y = (v: number) => h - v * h
  const pieces: [number, number][] = item.gap ? [[0, item.gap[0]], [item.gap[1], 1]] : [[0, 1]]
  const newD: string[] = []
  const oldD: string[] = []
  const newTop: string[] = []
  const oldTop: string[] = []
  for (const [a, b] of pieces) {
    const c = piece(item.points, a, b)
    const curve = c.map(([t, v]) => `${X(t).toFixed(1)} ${Y(v).toFixed(1)}`)
    newD.push(`M ${X(a)} ${h} L ${curve.join(' L ')} L ${X(b)} ${h} Z`)
    oldD.push(`M ${curve.join(' L ')} L ${X(b)} 0 L ${X(a)} 0 Z`)
    newTop.push(`M ${curve.join(' L ')}`)
    oldTop.push(`M ${X(a)} 0 L ${X(b)} 0`)
  }
  const clip: CSSProperties = {
    position: 'absolute', inset: 0,
    clipPath: go && on ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
    transition: instant || held ? 'none' : `clip-path 860ms ${EASE} 260ms`,
  }
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      {/* the baseline, the 100 % line, and the gap's empty break */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, borderRadius: 2, background: colors.line }} />
      {item.gap && (
        <div style={{ position: 'absolute', left: X(item.gap[0]) + 2, width: X(item.gap[1]) - X(item.gap[0]) - 4, top: 0, bottom: 2, borderRadius: 6, border: `1.5px dashed ${colors.line}` }} />
      )}
      <div style={clip}>
        <svg width={w} height={h} style={{ display: 'block', overflow: 'visible' }} aria-hidden>
          <defs>
            <linearGradient id={`${uid}-n`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5C86FF" />
              <stop offset="1" stopColor={colors.brand} />
            </linearGradient>
            <linearGradient id={`${uid}-o`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E6EAF1" />
              <stop offset="1" stopColor="#CBD3DF" />
            </linearGradient>
          </defs>
          {oldD.map((d, i) => <path key={`o${i}`} d={d} fill={`url(#${uid}-o)`} />)}
          {newD.map((d, i) => <path key={`n${i}`} d={d} fill={`url(#${uid}-n)`} opacity={0.92} />)}
          {oldTop.map((d, i) => <path key={`ot${i}`} d={d} fill="none" stroke={OLD_LINE} strokeWidth={2} strokeLinecap="round" />)}
          {newTop.map((d, i) => <path key={`nt${i}`} d={d} fill="none" stroke={lit ? '#FFFFFF' : NEW_LINE} strokeWidth={lit ? 3 : 2.4} strokeLinejoin="round" strokeLinecap="round" />)}
        </svg>
      </div>
      {/* the time cursor: a quiet sweep, transform only, on an HTML element */}
      {!held && on && (
        <span aria-hidden className={`${uid}-cur`} style={{ position: 'absolute', left: -1, top: -4, bottom: -4, width: 2, borderRadius: 2, background: lit ? colors.accent : colors.brandDark, opacity: 0, animationDelay: `${-k * 1.3}s` }} />
      )}
    </div>
  )
}

export function ShareMultiples(p: P) {
  const items = (p.items as Item[]) ?? []
  const legend = (p.legend as { old: string; new: string }) ?? { old: 'Old Version', new: 'New Version' }
  const { lit, held, s } = useIg(p)
  const uid = 'igsm' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const n = items.length
  const cols = n <= 3 ? n : 2
  const rows = Math.ceil(n / cols)
  const cw = (W - PAD * 2 - GAP_X * (cols - 1)) / cols
  const ch = (H - PAD * 2 - GAP_Y * (rows - 1) - 10 - LEG_H) / rows
  const IN = 20 // padding inside each card
  const head = 34 // the icon plinth
  const chartTop = IN + head + 12
  const chartW = cw - IN * 2
  const chartH = ch - chartTop - IN
  const css = `@keyframes ${uid}-cur { 0% { transform: translateX(0); opacity: 0 } 6% { opacity: 0.55 } 94% { opacity: 0.55 } 100% { transform: translateX(${chartW.toFixed(1)}px); opacity: 0 } }
.${uid}-cur { animation: ${uid}-cur 5.2s linear infinite; }
.cc-still .${uid}-cur, .deck-thumb .${uid}-cur { animation: none !important; opacity: 0 !important; }
@media (prefers-reduced-motion: reduce) { .${uid}-cur { animation: none !important; opacity: 0 !important; } }`
  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <style>{css}</style>
      {items.map((it, i) => {
        const x = PAD + (i % cols) * (cw + GAP_X)
        const y = PAD + Math.floor(i / cols) * (ch + GAP_Y)
        const on = s(i + 1)
        const isLit = lit === i
        return (
          <Panel key={it.label} x={x} y={y} w={cw} h={ch} on={on} lit={isLit}>
            <div style={{ position: 'absolute', left: IN, top: IN, height: head, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Plinth size={head} lit={false}>
                <Ico3D name={i3(it.icon)} size={24} loop="bob" d={i * 0.5} />
              </Plinth>
              <span style={{ ...tag(15, isLit ? colors.ink : colors.brandDeep), fontWeight: 700 }}>{it.label}</span>
            </div>
            <div style={{ position: 'absolute', left: IN, top: chartTop }}>
              <Chart item={it} w={chartW} h={chartH} on={on} lit={isLit} uid={`${uid}c${i}`} k={i} held={held} />
            </div>
          </Panel>
        )
      })}
      {/* the legend: old grey, new blue */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: H - PAD - LEG_H, height: LEG_H, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
        {[
          { t: legend.old, bg: OLD_FILL, rim: OLD_LINE },
          { t: legend.new, bg: `linear-gradient(180deg, #5C86FF 0%, ${colors.brand} 100%)`, rim: colors.brand },
        ].map((l) => (
          <span key={l.t} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ width: 22, height: 12, borderRadius: 4, background: l.bg, boxShadow: `inset 0 0 0 1px ${l.rim}` }} />
            <span style={tag(14, colors.ink)}>{l.t}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export const css = ''
