import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, ORANGE, Plinth, Show, Token, Wire, keyframes, tag, type Pt } from '../figkit'
import { HL_MS, box, useIg, type P } from './common'

/** an icon name from deck.json (`i3d:<name>`, the validator's form) */
const ico = (s: unknown) => String(s ?? '').replace(/^i3d:/, '') as Ico3DName

/*
 * ig-share-strips · QUANTITIES OVER STAGES. Stacked 100% strips, one per stage, top to bottom: the new version's share
 * (blue, from the left) grows and the old version's (grey, the rest) shrinks until the last strip is all new. A
 * connector on the right carries the traffic from each stage to the next; optional gates sit on the connectors and an
 * optional toggle sits on one strip.
 *
 * Canvas 566 x 380 (a points frame with pointsW 520). First deck: Session 26 (T11, T11-B).
 *
 * Props (all words / icons are the slide's):
 *   shares     number[]   the NEW share of each stage, 0..1, in order (drawn in proportion)
 *   oldTag     string     legend word for the grey share ('Old');  oldIcon  Ico3DName drawn inside a wide grey share
 *   newTag     string     legend word for the blue share ('New');  newIcon  Ico3DName drawn inside a wide blue share
 *   sliceTag   string?    a tag under the FIRST stage's new slice ('Canary')
 *   rowsAt     number[]   the press on which each strip appears (0 = from the start)
 *   linksAt    number     the press on which the stage-to-stage connectors appear (0 = from the start)
 *   gate       { icon, over?, at }?            a gate tile on every connector, from press `at`
 *   flag       { icon, feature, row, at }?     a toggle (icon) and the feature it switches (feature), on strip `row`
 *   lits       ('slice' | 'rows' | 'gates' | 'flag')[]   what lights while point i is lit (one thing at a time);
 *                                                        'rows' and 'gates' walk their items in stage order
 */

const W = 566
const H = 380
const X0 = 20 // strip left edge
const X1 = 470 // strip right edge
const GX = 513 // connector / gate column
const RH = 44 // strip height
const GAP = 28
const TOP = 90 // first strip's top
const rowTop = (i: number) => TOP + i * (RH + GAP)
const rowMid = (i: number) => rowTop(i) + RH / 2
const GREY = 'linear-gradient(180deg, #EEF1F6 0%, #DCE1E9 100%)'
const BLUE = 'linear-gradient(180deg, #4A7DFF 0%, #2D63FB 100%)'
const RIM = 'inset 0 0 0 1.5px #D3DEF6, 0 10px 20px -14px rgba(31,64,140,0.45)'

type Lit = 'slice' | 'rows' | 'gates' | 'flag'

/** a walking index 0..n-1 while `on` (one item lit at a time), -1 otherwise */
function useWalk(n: number, on: boolean, ms = 900) {
  const [i, setI] = useState(0)
  useEffect(() => {
    setI(0)
    if (!on || n < 1) return
    const id = window.setInterval(() => setI((v) => (v + 1) % n), ms)
    return () => window.clearInterval(id)
  }, [n, on, ms])
  return on ? i : -1
}

/** a moving orange ring over a list of boxes (transform only) */
function Ring({ boxes, i, radius }: { boxes: [number, number, number, number][]; i: number; radius: number }) {
  const instant = useInstant()
  if (i < 0) return null
  const [x, y, w, h] = boxes[i]
  return (
    <span aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: w + 10, height: h + 10, borderRadius: radius + 5, boxShadow: `inset 0 0 0 2.5px ${ORANGE}, 0 0 18px -4px rgba(255,138,61,0.65)`, transform: `translate(${x - 5}px, ${y - 5}px)`, transition: instant ? 'none' : `transform 520ms ${EASE}`, zIndex: 6, pointerEvents: 'none' }} />
  )
}

export function ShareStrips(p: P) {
  const { step, lit, held } = useIg(p)
  const instant = useInstant()
  const shares = (p.shares as number[]) ?? [0.08, 0.35, 0.65, 1]
  const rowsAt = (p.rowsAt as number[]) ?? shares.map(() => 0)
  const linksAt = Number(p.linksAt ?? 0)
  const gate = p.gate as { icon: Ico3DName; over?: Ico3DName; at: number } | undefined
  const flag = p.flag as { icon: Ico3DName; feature: Ico3DName; row: number; at: number } | undefined
  const lits = ((p.lits as Lit[]) ?? []) as Lit[]
  const now: Lit | undefined = lit >= 0 ? lits[lit] : undefined
  const n = shares.length
  const L = X1 - X0
  const linksOn = step >= linksAt

  /* a walk inside one lit point: one full pass in the point's 2.5 s highlight (HL_MS) */
  const rowWalk = useWalk(n, now === 'rows', HL_MS / n)
  const gateWalk = useWalk(n - 1, now === 'gates', HL_MS / (n - 1))

  /* the connectors: from a strip's right end, out to the gate column, down, back into the next strip */
  const links: Pt[][] = useMemo(() => Array.from({ length: n - 1 }, (_, i) => [[X1, rowMid(i)], [GX, rowMid(i)], [GX, rowMid(i + 1)], [X1, rowMid(i + 1)]] as Pt[]), [n])
  const K = useMemo(() => {
    const k = keyframes(`igss${n}`)
    const rides = links.map((pts, i) => k.ride(`l${i}`, pts, 0.2 + i * 1.3, 1.4 + i * 1.3, 4.4))
    return { css: k.css(), rides }
  }, [links, n])

  const legend = (word: string, bg: string, icon?: Ico3DName) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 34, height: 22, borderRadius: 7, background: bg, boxShadow: RIM, display: 'grid', placeItems: 'center' }}>
        {icon && <Ico3D name={icon} size={16} loop="none" />}
      </span>
      <span style={tag(15, colors.ink)}>{word}</span>
    </span>
  )

  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
      <div style={{ position: 'relative', width: W, height: H }}>
        <style>{K.css}</style>
        {/* legend */}
        <div style={{ ...box(0, 30, W, 36), display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, zIndex: 3 }}>
          {legend(String(p.oldTag ?? 'Old'), GREY)}
          {legend(String(p.newTag ?? 'New'), BLUE)}
        </div>

        {/* connectors (behind the gates) */}
        {links.map((pts, i) => (
          <Wire key={i} pts={pts} on={linksOn && step >= Math.max(rowsAt[i + 1], linksAt)} delay={i * 130} />
        ))}
        {linksOn && K.rides.map((cls, i) => <Token key={i} cls={cls} on={step >= rowsAt[i + 1]} />)}

        {/* the strips */}
        {shares.map((s, i) => {
          const on = step >= rowsAt[i]
          const wNew = Math.max(0, Math.min(1, s)) * L
          const full = s >= 0.999
          const sliceLit = now === 'slice' && i === 0
          return (
            <Show key={i} on={on} delay={i * 130} style={{ ...box(X0, rowTop(i), L, RH), zIndex: 2 }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: GREY, boxShadow: RIM, overflow: 'hidden' }}>
                {/* the new share grows from the left (one-shot) */}
                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: wNew, borderRadius: full ? 12 : '12px 0 0 12px', background: BLUE, transformOrigin: 'left center', transform: on ? 'scaleX(1)' : 'scaleX(0)', transition: instant ? 'none' : `transform 860ms ${EASE} ${i * 130 + 120}ms`, overflow: 'hidden' }}>
                  <div aria-hidden style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, #FFB37A 0%, ${ORANGE} 100%)`, opacity: sliceLit ? 1 : 0, transition: instant ? 'none' : `opacity 420ms ${EASE}` }} />
                  {!held && <span aria-hidden className="igss-shim" style={{ animationDelay: `${-i * 0.7}s` }} />}
                </div>
                {wNew >= 64 && p.newIcon ? (
                  <span style={{ position: 'absolute', left: Math.min(wNew, L) / 2 - 15, top: RH / 2 - 15, width: 30, height: 30, display: 'grid', placeItems: 'center', opacity: on ? 1 : 0, transition: instant ? 'none' : `opacity 420ms ${EASE} ${i * 130 + 700}ms` }}>
                    <Ico3D name={ico(p.newIcon)} size={26} loop="bob" d={i * 0.3} />
                  </span>
                ) : null}
                {L - wNew >= 64 && p.oldIcon ? (
                  <span style={{ position: 'absolute', left: wNew + (L - wNew) / 2 - 15, top: RH / 2 - 15, width: 30, height: 30, display: 'grid', placeItems: 'center' }}>
                    <Ico3D name={ico(p.oldIcon)} size={26} loop="bob" d={i * 0.3 + 0.5} />
                  </span>
                ) : null}
              </div>
            </Show>
          )
        })}

        {/* the slice tag under the first stage's new share */}
        {p.sliceTag ? (
          <Show on={step >= rowsAt[0]} delay={600} style={{ ...box(X0, rowTop(0) + RH + 5, 120, 18), zIndex: 3 }}>
            <span style={{ ...tag(14, now === 'slice' ? ORANGE : colors.brandDeep), textAlign: 'left', display: 'block', transition: instant ? 'none' : `color 420ms ${EASE}` }}>{String(p.sliceTag)}</span>
          </Show>
        ) : null}

        {/* gates on the connectors */}
        {gate &&
          links.map((_, i) => {
            const cy = (rowMid(i) + rowMid(i + 1)) / 2
            return (
              <Show key={i} on={step >= gate.at} delay={i * 130} style={{ ...box(GX - 22, cy - 22, 44, 44), zIndex: 4 }}>
                <span style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
                  <Plinth size={44}>
                    <Ico3D name={ico(gate.icon)} size={30} loop="pulse" d={i * 0.4} t={2.4} />
                  </Plinth>
                  {gate.over && (
                    <span style={{ position: 'absolute', right: -8, bottom: -6, width: 22, height: 22, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center' }}>
                      <Ico3D name={ico(gate.over)} size={16} loop="none" />
                    </span>
                  )}
                </span>
              </Show>
            )
          })}

        {/* the toggle on one strip, switching a feature while the strips stay still */}
        {flag && <Flag flag={flag} on={step >= flag.at} lit={now === 'flag'} held={held} />}

        <Ring boxes={shares.map((_, i) => [X0, rowTop(i), L, RH])} i={rowWalk} radius={12} />
        <Ring boxes={links.map((_, i) => [GX - 22, (rowMid(i) + rowMid(i + 1)) / 2 - 22, 44, 44])} i={gateWalk} radius={13} />
      </div>
    </div>
  )
}

/** a white switch plate on a strip: the toggle and the feature it turns on and off */
function Flag({ flag, on, lit, held }: { flag: { icon: Ico3DName; feature: Ico3DName; row: number; at: number }; on: boolean; lit: boolean; held: boolean }) {
  const instant = useInstant()
  const cx = (X0 + X1) / 2
  const cy = rowMid(flag.row)
  const plate: CSSProperties = {
    ...box(cx - 74, cy - 18, 148, 36), borderRadius: 11, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)',
    boxShadow: lit ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : RIM,
    transition: instant ? 'none' : `box-shadow 420ms ${EASE}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', boxSizing: 'border-box',
  }
  return (
    <Show on={on} style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
      <div style={plate}>
        <Ico3D name={ico(flag.icon)} size={26} loop="none" />
        {/* the switch: the knob slides (transform), the track's "on" tint fades (opacity) */}
        <span style={{ position: 'relative', width: 44, height: 22, borderRadius: 99, background: '#D5DBE5', overflow: 'hidden' }}>
          <span aria-hidden className={held ? undefined : 'igss-ontint'} style={{ position: 'absolute', inset: 0, borderRadius: 99, background: colors.success, opacity: held ? 1 : undefined }} />
          <span aria-hidden className={held ? undefined : 'igss-knob'} style={{ position: 'absolute', left: 3, top: 3, width: 16, height: 16, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 2px 4px rgba(0,42,75,0.35)', transform: held ? 'translateX(22px)' : undefined }} />
        </span>
        <span className={held ? undefined : 'igss-feat'} style={{ display: 'grid', placeItems: 'center' }}>
          <Ico3D name={ico(flag.feature)} size={26} loop="none" />
        </span>
      </div>
    </Show>
  )
}

export const css = `
.igss-shim { position: absolute; top: 0; bottom: 0; left: 0; width: 30%; background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.34) 50%, rgba(255,255,255,0) 100%); transform: translateX(-110%); animation: igss-shim 3.4s cubic-bezier(0.45,0,0.55,1) infinite; }
@keyframes igss-shim { 0% { transform: translateX(-110%) } 70%, 100% { transform: translateX(360%) } }
@keyframes igss-knob { 0%, 8% { transform: translateX(0) } 18%, 58% { transform: translateX(22px) } 68%, 100% { transform: translateX(0) } }
.igss-knob { animation: igss-knob 3.6s cubic-bezier(0.45,0,0.55,1) infinite; }
@keyframes igss-ontint { 0%, 8% { opacity: 0 } 18%, 58% { opacity: 1 } 68%, 100% { opacity: 0 } }
.igss-ontint { animation: igss-ontint 3.6s cubic-bezier(0.45,0,0.55,1) infinite; }
@keyframes igss-feat { 0%, 8% { opacity: 0.28; transform: scale(0.9) } 18%, 58% { opacity: 1; transform: scale(1.06) } 68%, 100% { opacity: 0.28; transform: scale(0.9) } }
.igss-feat { animation: igss-feat 3.6s cubic-bezier(0.45,0,0.55,1) infinite; }
.cc-still .igss-shim, .deck-thumb .igss-shim { animation: none !important; opacity: 0 !important; }
.cc-still .igss-knob, .deck-thumb .igss-knob, .cc-still .igss-ontint, .deck-thumb .igss-ontint, .cc-still .igss-feat, .deck-thumb .igss-feat { animation: none !important; }
@media (prefers-reduced-motion: reduce) { .igss-shim, .igss-knob, .igss-ontint, .igss-feat { animation: none !important; } }
`
