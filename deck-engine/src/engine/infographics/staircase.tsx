import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Badge, type Ico3DName } from '../icons3d'
import { EASE, ORANGE, Junction, Panel, Plinth, Show, TILE_BG_WARM, Token, Wire, keyframes, tag, type Pt } from '../figkit'
import { HL_MS, Node, box, useIg, type P } from './common'

/** an icon name from deck.json (`i3d:<name>`, the validator's form) */
const ico = (s: unknown) => String(s ?? '').replace(/^i3d:/, '') as Ico3DName

/*
 * ig-staircase · A SEQUENCE WITH QUANTITIES, drawn as steps. One pattern, three forms (`form`):
 *
 *  'rise'     steps whose heights are IN PROPORTION to `values` (e.g. 5, 25, 50, 100 %), each labelled with its value,
 *             the remainder above each step a pale column (the share not yet moved); a watcher mark (top left) and a
 *             watch icon on every landing; a dot climbs the stairs. (Session 26 T12)
 *  'lines'    two (or more) step lines side by side in panels under one mark, each a step function of `levels`
 *             (equal x segments), an optional wait icon on a plateau, an optional rollback: a breached threshold and
 *             a drop to zero on one line. (Session 26 T12-B)
 *  'descend'  a teardown: a `from` box at the top left, a reverse arrow down three treads into a `to` box at the
 *             bottom right, a step icon on each tread, tool marks over the arrow; optional data branch into the first
 *             step and an optional cost-leak group beside the stairs. (Session 26 T22, T22-B)
 *
 * Canvas 566 x 380 (a points frame with pointsW 520). First deck: Session 26 (T12, T12-B, T22, T22-B).
 *
 * Props, every word / number / icon the slide's:
 *   form       'rise' | 'lines' | 'descend'
 *   lits       string[]   what lights while point i is lit, one thing at a time:
 *                         rise: 'steps' | 'watch';  lines: 'line0' | 'line1' | … | 'rollback';
 *                         descend: 'tools' | 'treads' (walks the treads) | 'data' | 'leak'
 *   rise:      values number[], unit string ('%'), stepsAt number, watcher { mark, tag }, watchIcon Ico3DName,
 *              watchAt number, climber boolean
 *   lines:     mark { mark, tag }, lines [{ tag, levels number[], at, wait?: { icon, from, to } }],
 *              rollback? { line, seg, icon, at }  (the drop is in segment `seg` of line `line`)
 *   descend:   from { tag, icons[] }, to { tag, icons[], badge? }, tools [{ mark, tag }], toolsAt,
 *              treads [{ icon, tag, badge? }], treadsAt, data? { at }, leak? { at, calendar, calTag, stack, stackTag,
 *              coin, coinTag }
 */

const W = 566
const H = 380
const RIM = 'inset 0 0 0 1.5px #D3DEF6, 0 10px 20px -14px rgba(31,64,140,0.45)'
const BLUE = 'linear-gradient(180deg, #4A7DFF 0%, #2D63FB 100%)'
const PALE = 'linear-gradient(180deg, #F3F5F9 0%, #E6EAF1 100%)'
const LITRIM = `inset 0 0 0 2.5px ${ORANGE}, 0 0 18px -4px rgba(255,138,61,0.65)`

type Mark = { mark: string; tag: string }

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

function Ring({ boxes, i, radius }: { boxes: [number, number, number, number][]; i: number; radius: number }) {
  const instant = useInstant()
  if (i < 0 || !boxes[i]) return null
  const [x, y, w, h] = boxes[i]
  return <span aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: w + 10, height: h + 10, borderRadius: radius + 5, boxShadow: LITRIM, transform: `translate(${x - 5}px, ${y - 5}px)`, transition: instant ? 'none' : `transform 520ms ${EASE}`, zIndex: 7, pointerEvents: 'none' }} />
}

const Stage = ({ children, kcss }: { children: ReactNode; kcss?: string }) => (
  <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
    <div style={{ position: 'relative', width: W, height: H }}>
      {kcss ? <style>{kcss}</style> : null}
      {children}
    </div>
  </div>
)

export function Staircase(p: P) {
  const form = String(p.form ?? 'rise')
  if (form === 'lines') return <Lines p={p} />
  if (form === 'descend') return <Descend p={p} />
  return <Rise p={p} />
}

/* ------------------------------------------------------------------ rise */

const R = { X0: 136, CW: 98, GAP: 4, BASE: 340, MAXH: 222 }

function Rise({ p }: { p: P }) {
  const { step, lit } = useIg(p)
  const instant = useInstant()
  const values = (p.values as number[]) ?? [5, 25, 50, 100]
  const max = Math.max(...values)
  const unit = String(p.unit ?? '%')
  const lits = (p.lits as string[]) ?? []
  const now = lit >= 0 ? lits[lit] : undefined
  const stepsOn = step >= Number(p.stepsAt ?? 1)
  const watchOn = step >= Number(p.watchAt ?? 2)
  const watcher = p.watcher as Mark | undefined
  const watchIcon = ico(p.watchIcon ?? 'eye')
  const colX = (i: number) => R.X0 + i * (R.CW + R.GAP)
  const topY = (i: number) => R.BASE - (values[i] / max) * R.MAXH
  const fullTop = R.BASE - R.MAXH

  /* the climb: along each tread, up each riser */
  const path: Pt[] = useMemo(() => {
    const pts: Pt[] = [[colX(0), topY(0) - 6]]
    values.forEach((_, i) => {
      pts.push([colX(i) + R.CW - 6, topY(i) - 6])
      if (i < values.length - 1) pts.push([colX(i) + R.CW - 6, topY(i + 1) - 6])
    })
    return pts
  }, [values.join(',')])
  const K = useMemo(() => {
    const k = keyframes(`igsr${values.length}`)
    return { cls: k.ride('climb', path, 0.2, 5.6, 6.2), css: k.css() }
  }, [path])

  return (
    <Stage kcss={K.css}>
      {/* the base line */}
      <span style={{ ...box(R.X0 - 6, R.BASE, colX(values.length - 1) + R.CW - R.X0 + 12, 2), background: colors.line, borderRadius: 2, zIndex: 1 }} />
      {values.map((v, i) => {
        const h = (v / max) * R.MAXH
        const t = topY(i)
        return (
          <div key={i}>
            {/* the remainder: the share still on the stable version */}
            <span style={{ ...box(colX(i), fullTop, R.CW, R.BASE - fullTop), borderRadius: 10, background: PALE, boxShadow: RIM, zIndex: 1 }} />
            {/* the step, in proportion */}
            <span style={{ ...box(colX(i), t, R.CW, h), borderRadius: h > 20 ? '10px 10px 0 0' : 4, background: BLUE, zIndex: 2, transformOrigin: 'bottom center', transform: stepsOn ? 'scaleY(1)' : 'scaleY(0)', transition: instant ? 'none' : `transform 860ms ${EASE} ${i * 130}ms`, boxShadow: now === 'steps' ? LITRIM : 'none' }} />
            <Show on={stepsOn} delay={i * 130 + 600} style={{ ...box(colX(i), t - 30, R.CW, 22), zIndex: 3, display: 'grid', placeItems: 'center' }}>
              <span style={{ ...tag(18, now === 'steps' ? ORANGE : colors.brandDeep), fontWeight: 700, transition: instant ? 'none' : `color 420ms ${EASE}` }}>{v}{unit}</span>
            </Show>
            {/* a watch icon on every landing */}
            <Show on={watchOn} delay={i * 130} style={{ ...box(colX(i) + R.CW / 2 - 19, t - 78, 38, 38), zIndex: 4 }}>
              <Plinth size={38} lit={now === 'watch'}><Ico3D name={watchIcon} size={26} loop="pulse" d={i * 0.4} t={2.6} /></Plinth>
            </Show>
          </div>
        )
      })}
      {watcher && <Node x={70} y={70} mark={watcher.mark} label={watcher.tag} size={54} on={watchOn} lit={now === 'watch'} w={120} />}
      {stepsOn && p.climber !== false && <Token cls={K.cls} size={12} tone={colors.brandDark} />}
    </Stage>
  )
}

/* ------------------------------------------------------------------ lines */

const LN = { PY: 100, PH: 260, PW: 253, GAP: 20, MY: 44 }
type Line = { tag: string; levels: number[]; at: number; wait?: { icon: Ico3DName; from: number; to: number } }

function Lines({ p }: { p: P }) {
  const { step, lit } = useIg(p)
  const instant = useInstant()
  const lines = (p.lines as Line[]) ?? []
  const mark = p.mark as Mark | undefined
  const rb = p.rollback as { line: number; seg: number; icon: Ico3DName; at: number } | undefined
  const lits = (p.lits as string[]) ?? []
  const now = lit >= 0 ? lits[lit] : undefined
  const n = lines.length
  const totalW = n * LN.PW + (n - 1) * LN.GAP
  const px = (i: number) => (W - totalW) / 2 + i * (LN.PW + LN.GAP)
  /* the chart box inside panel i */
  const cx0 = (i: number) => px(i) + 24
  const cx1 = (i: number) => px(i) + LN.PW - 24
  const cyTop = LN.PY + 70
  const cyBase = LN.PY + LN.PH - 30
  const yOf = (v: number) => cyBase - v * (cyBase - cyTop)
  const segW = (i: number) => (cx1(i) - cx0(i)) / lines[i].levels.length
  const ptsOf = (i: number): Pt[] => {
    const L = lines[i].levels
    const pts: Pt[] = [[cx0(i), cyBase], [cx0(i), yOf(L[0])]]
    L.forEach((v, k) => {
      const xe = cx0(i) + (k + 1) * segW(i)
      pts.push([xe, yOf(v)])
      if (k < L.length - 1 && L[k + 1] !== v) pts.push([xe, yOf(L[k + 1])])
    })
    /* merge collinear points so the wire draws clean elbows */
    return pts.filter((q, k) => k === 0 || k === pts.length - 1 || !((pts[k - 1][0] === q[0] && pts[k + 1][0] === q[0]) || (pts[k - 1][1] === q[1] && pts[k + 1][1] === q[1])))
  }
  const mx = W / 2 - 60
  const feeds: Pt[][] = lines.map((_, i) => [[mx, LN.MY + 27], [mx, LN.PY - 16], [px(i) + LN.PW / 2, LN.PY - 16], [px(i) + LN.PW / 2, LN.PY]])
  const key = JSON.stringify(lines.map((l) => l.levels))
  const K = useMemo(() => {
    const k = keyframes(`igsl${n}`)
    const walk = lines.map((_, i) => k.ride(`w${i}`, ptsOf(i), 0.2, 4.2, 4.6))
    const feed = feeds.map((f, i) => k.ride(`f${i}`, f, 0.2 + i * 0.5, 1.4 + i * 0.5, 3.2))
    return { walk, feed, css: k.css() }
  }, [key])
  const rbOn = !!rb && step >= rb.at

  return (
    <Stage kcss={K.css}>
      {mark && (
        <Show on style={{ ...box(mx - 27, LN.MY - 27, 220, 54), zIndex: 4, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Node x={27} y={27} mark={mark.mark} size={54} w={54} />
          <span style={{ ...tag(16, colors.ink), marginLeft: 66 }}>{mark.tag}</span>
        </Show>
      )}
      {lines.map((l, i) => {
        const on = step >= l.at
        const pts = ptsOf(i)
        const lineLit = now === `line${i}`
        const dimRest = rbOn && rb!.line === i // the rolled-back line keeps only its start (drawn by the rollback)
        const area = `M ${pts.map((q) => q.join(' ')).join(' L ')} L ${cx1(i)} ${cyBase} Z`
        return (
          <div key={i}>
            <Wire pts={feeds[i]} on={on} />
            {on && <Token cls={K.feed[i]} size={9} />}
            <Panel x={px(i)} y={LN.PY} w={LN.PW} h={LN.PH} on={on} />
            <Show on={on} delay={120} style={{ ...box(px(i) + 24, LN.PY + 22, 120, 22), zIndex: 3 }}>
              <span style={{ ...tag(17, lineLit ? ORANGE : colors.ink), textAlign: 'left', display: 'block', fontWeight: 700, transition: instant ? 'none' : `color 420ms ${EASE}` }}>{l.tag}</span>
            </Show>
            {/* the 100% guide and the base */}
            <Show on={on} delay={200} style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none' }}>
              <span style={{ ...box(cx0(i), cyTop, cx1(i) - cx0(i), 0), borderTop: `1.5px dashed ${colors.line}` }} />
              <span style={{ ...box(cx0(i), cyBase, cx1(i) - cx0(i), 2), background: colors.line, borderRadius: 2 }} />
              <svg aria-hidden width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                <path d={area} fill={colors.brand} opacity={0.1} />
              </svg>
            </Show>
            <div style={{ position: 'absolute', inset: 0, zIndex: 4, opacity: dimRest ? 0.3 : 1, transition: instant ? 'none' : `opacity 520ms ${EASE}` }}>
              <Wire pts={pts} on={on} head={0} width={3.4} lit={lineLit} delay={260} />
            </div>
            {on && !dimRest && <Token cls={K.walk[i]} size={12} tone={lineLit ? ORANGE : colors.brandDark} />}
            {l.wait && (() => {
              const xm = cx0(i) + ((l.wait.from + l.wait.to) / 2) * segW(i)
              const y = yOf(l.levels[l.wait.from]) - 30
              return (
                <Show on={on} delay={900} style={{ ...box(xm - 19, y - 19, 38, 38), zIndex: 5 }}>
                  <Plinth size={38}><Ico3D name={ico(l.wait.icon)} size={26} loop="swing" t={2.4} /></Plinth>
                </Show>
              )
            })()}
          </div>
        )
      })}
      {rb && (() => {
        const i = rb.line
        const xm = cx0(i) + (rb.seg + 0.5) * segW(i)
        const y0 = yOf(lines[i].levels[rb.seg])
        const rLit = now === 'rollback'
        return (
          <>
            {/* the monitored metric breaching its threshold (red line), in the panel's title row */}
            <Show on={rbOn} style={{ ...box(px(i) + LN.PW - 24 - 92, LN.PY + 18, 92, 30), zIndex: 5 }}>
              <svg aria-hidden width={92} height={30} style={{ display: 'block', overflow: 'visible' }}>
                <line x1={0} y1={10} x2={92} y2={10} stroke={colors.danger} strokeWidth={1.6} strokeDasharray="4 3" />
                <polyline points="0,26 18,24 34,25 50,21 62,14 74,5 92,3" fill="none" stroke={rLit ? ORANGE : colors.brandDark} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round" />
                <circle cx={67} cy={10} r={3.4} fill={colors.danger} />
              </svg>
            </Show>
            <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
              <Wire pts={[[cx0(i), cyBase], [cx0(i), y0], [xm, y0]]} on={rbOn} head={0} width={3.4} lit={rLit} />
              <Wire pts={[[xm, y0], [xm, cyBase - 1]]} on={rbOn} dash="5 4" lit color={ORANGE} head={9} width={2.6} />
            </div>
            <Show on={rbOn} delay={300} style={{ ...box(xm - 46, y0 - 90, 40, 40), zIndex: 6 }}>
              <Plinth size={40} lit={rLit}><Ico3D name={ico(rb.icon)} size={28} loop="spin" t={4} /></Plinth>
            </Show>
          </>
        )
      })()}
    </Stage>
  )
}

/* ------------------------------------------------------------------ descend */

const D = {
  FX: 20, FY: 20, FW: 150, FH: 130,
  BX: [190, 258, 326], BW: 68, BT: [140, 200, 260], BOT: 360,
  TX: 404, TY: 200, TW: 142, TH: 160,
  MY: 46, MX: [250, 380],
}
const D_ARROW: Pt[] = [[170, 124], [274, 124], [274, 184], [342, 184], [342, 244], [D.TX, 244]]
const D_BRANCH: Pt[] = [[224, 124], [224, D.BT[0] + 38 - 19]]
const D_DATA: Pt[] = [[170, 124], [224, 124], [224, D.BT[0] + 38 - 19]]
const LK = { X: 20, Y: 180, W: 156, H: 180 }
const D_LEAK: Pt[] = [[80, 296], [116, 296]]
const DK = keyframes('igsd')
const D_R = [DK.ride('a0', D_ARROW, 0.2, 3.4, 4.2)]
const D_RD = DK.ride('d0', D_DATA, 0.2, 1.6, 2.8)
const D_RL = [DK.ride('l0', D_LEAK, 0.1, 0.9, 1.6, 0.9), DK.ride('l1', D_LEAK, 0.9, 1.5, 1.6, 0.9)]
const D_CSS = DK.css()

type StepItem = { icon: Ico3DName; tag: string; badge?: Badge }

function Descend({ p }: { p: P }) {
  const { step, lit } = useIg(p)
  const lits = (p.lits as string[]) ?? []
  const now = lit >= 0 ? lits[lit] : undefined
  const from = p.from as { tag: string; icons: Ico3DName[] }
  const to = p.to as { tag: string; icons: Ico3DName[]; badge?: Badge }
  const tools = (p.tools as Mark[]) ?? []
  const treads = (p.treads as StepItem[]) ?? []
  const data = p.data as { at: number } | undefined
  const leak = p.leak as { at: number; calendar: Ico3DName; calTag: string; stack: Ico3DName; stackTag: string; coin: Ico3DName; coinTag: string } | undefined
  const toolsOn = step >= Number(p.toolsAt ?? 0)
  const treadsOn = step >= Number(p.treadsAt ?? 0)
  /* one full pass of the treads in the point's 2.5 s highlight (HL_MS) */
  const walk = useWalk(treads.length, now === 'treads', HL_MS / Math.max(1, treads.length))
  const sx = (i: number) => D.BX[i] + D.BW / 2
  const sy = (i: number) => D.BT[i] + 38
  const dataOn = !!data && step >= data.at
  const leakOn = !!leak && step >= leak.at

  return (
    <Stage kcss={D_CSS}>
      {/* from */}
      <Panel x={D.FX} y={D.FY} w={D.FW} h={D.FH} />
      {from.icons.map((ic, i) => <Node key={i} x={D.FX + 42 + i * 66} y={D.FY + 42} icon={ico(ic)} size={42} d={i * 0.5} />)}
      <span style={{ ...box(D.FX, D.FY + 82, D.FW, 18), ...tag(15, colors.ink), zIndex: 3 }}>{from.tag}</span>

      {/* the treads */}
      {D.BX.map((x, i) => (
        <span key={i} style={{ ...box(x, D.BT[i], D.BW, D.BOT - D.BT[i]), borderRadius: '12px 12px 4px 4px', background: 'linear-gradient(180deg, #E9F0FF 0%, #D7E3FF 100%)', boxShadow: RIM, zIndex: 1 }} />
      ))}
      {treads.map((s, i) => (
        <Node key={i} x={sx(i)} y={sy(i)} icon={ico(s.icon)} badge={s.badge} size={38} label={s.tag} tagSize={13} w={D.BW} on={treadsOn} delay={i * 130} d={i * 0.4} lit={now === 'data' && i === 0} />
      ))}

      {/* the reverse arrow down the stairs */}
      <Wire pts={D_ARROW} />
      <Token cls={D_R[0]} size={10} />

      {/* the tools over the arrow */}
      {tools.map((t, i) => <Node key={i} x={D.MX[i]} y={D.MY} mark={t.mark} label={t.tag} size={44} w={130} on={toolsOn} delay={i * 130} lit={now === 'tools'} />)}

      {/* to */}
      <Panel x={D.TX} y={D.TY} w={D.TW} h={D.TH} />
      {to.icons.map((ic, i) => <Node key={i} x={D.TX + 42 + i * 58} y={D.TY + 62} icon={ico(ic)} size={40} badge={to.badge} dim d={i * 0.5} />)}
      <span style={{ ...box(D.TX, D.TY + 106, D.TW, 18), ...tag(14, colors.ink), zIndex: 3 }}>{to.tag}</span>

      {/* data first: a branch off the arrow into the first tread */}
      {data && (
        <>
          <Wire pts={D_BRANCH} on={dataOn} lit={now === 'data'} head={9} />
          <Junction x={D_BRANCH[0][0]} y={D_BRANCH[0][1]} on={dataOn} lit={now === 'data'} />
          {dataOn && <Token cls={D_RD} size={12} square tone={now === 'data' ? ORANGE : colors.brandDark} />}
        </>
      )}

      {/* the forgotten stack: a monthly cost leak beside the stairs */}
      {leak && (
        <>
          <Panel x={LK.X} y={LK.Y} w={LK.W} h={LK.H} on={leakOn} lit={now === 'leak'} tint={TILE_BG_WARM} />
          <Node x={98} y={220} icon={ico(leak.calendar)} label={leak.calTag} size={40} tagSize={13} on={leakOn} delay={120} z={5} />
          <Node x={60} y={296} icon={ico(leak.stack)} label={leak.stackTag} size={40} tagSize={13} badge="alert" on={leakOn} delay={240} z={5} />
          <Node x={136} y={296} icon={ico(leak.coin)} label={leak.coinTag} size={40} tagSize={13} loop="beat" on={leakOn} delay={360} z={5} />
          <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
            <Wire pts={D_LEAK} on={leakOn} color={ORANGE} head={8} delay={400} />
          </div>
          {leakOn && D_RL.map((c, i) => <Token key={i} cls={c} size={9} tone={colors.warning} />)}
        </>
      )}

      <Ring boxes={treads.map((_, i) => [sx(i) - 19, sy(i) - 19, 38, 38])} i={walk} radius={11} />
    </Stage>
  )
}

export const css = ''
