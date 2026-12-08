import { useMemo, type CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, ORANGE, Show, Token, Wire, keyframes, tag, useHeld } from '../figkit'
import { useIg, type P } from './common'
import { H, LaneToken, Road, StationTile, W, litOf } from './chain'

/*
 * ig-barriers · A SEQUENCE WITH GATES, zoomed in (infographics skill §1 sequence; original: boom barriers on the road).
 * First deck: Session 26 Deployment Strategies & Rollback (T19, T19-B: promotion gates). The same road and station
 * tiles as ig-chain's road mode (T18), seen from above: a boom barrier across the road before a station lifts only
 * when its check passes; a package token waits at each barrier, then passes. Canvas 566 x 380.
 *
 * props
 *   stages    [{ id, label, icon?, mark?, over? }] stations along the road (shown from the start)
 *   barriers  [{ id, after (the station index it stands after), at, label?, check: { id, icon, label, over?, at? } }]
 *             the barrier lifts on press `at`; its check tile stands above it, wired down to the barrier's post
 *   pipeline  { id, mark, label, barrier (index into barriers), at }: an official mark wired into that barrier's check
 *             tile (an approval action); the token then waits longer at that barrier
 *   smoke     { id, station, icon, at }: a test badge on a station's tile, a puff rising over it, a tick
 *   lit       string[][] ids lit per point (barrier ids light the barrier post and its check tile)
 * Held frames: every barrier up, nothing lit, nothing moving.
 */

type Stage = { id: string; label: string; icon?: Ico3DName; mark?: string; over?: Ico3DName }
type Check = { id: string; icon: Ico3DName; label: string; over?: Ico3DName; at?: number }
type Barrier = { id: string; after: number; at?: number; label?: string; check?: Check }
type Pipe = { id: string; mark: string; label: string; barrier: number; at?: number }
type Smoke = { id: string; station: number; icon: Ico3DName; at?: number }

/* the zoomed road sits lower than ig-chain's: the check tiles stand above the barriers */
const BR = { top: 252, bottom: 308, lane: 280, sy: 176, ts: 64 }
const POST_Y = BR.top - 10
const ARM = BR.bottom - POST_Y + 4 // the arm crosses the whole road, its tip 4 px past the far edge
const CHECK_Y = 64
const SPEED = 150

export function Barriers(p: P) {
  const { lit, held, s } = useIg(p)
  const instant = useInstant()
  const isLit = litOf(p, lit)
  const stages = (p.stages as Stage[]) ?? []
  const bars = (p.barriers as Barrier[]) ?? []
  const pipe = p.pipeline as Pipe | undefined
  const smoke = p.smoke as Smoke | undefined
  const n = stages.length
  const xs = stages.map((_, i) => 70 + (i * (W - 140)) / Math.max(1, n - 1))
  const bx = (b: Barrier) => (xs[b.after] + xs[b.after + 1]) / 2
  const sOn = (at?: number) => s(at ?? 0)
  const allUp = bars.every((b) => sOn(b.at))
  const pipeOn = !!pipe && sOn(pipe.at)

  /* one timeline for the token and the arms: the arm drops as the loop starts, lifts while the token waits */
  const tl = useMemo(() => {
    const v = String(p.variant ?? 'x').replace(/[^a-zA-Z0-9]/g, '')
    const stops: { x: number; hold: number; bar?: number }[] = [{ x: xs[0], hold: 0.7 }]
    const sorted = [...bars].sort((a, b) => a.after - b.after)
    for (let i = 0; i < n - 1; i++) {
      const bi = sorted.findIndex((b) => b.after === i)
      if (bi >= 0) stops.push({ x: bx(sorted[bi]) - 34, hold: pipeOn && pipe!.barrier === bars.indexOf(sorted[bi]) ? 1.8 : 1.1, bar: bars.indexOf(sorted[bi]) })
      stops.push({ x: xs[i + 1], hold: 0.5 })
    }
    /* times, as laneToken computes them */
    let t = 0.25
    const arrive: number[] = []
    stops.forEach((st, i) => {
      if (i > 0) t += Math.abs(st.x - stops[i - 1].x) / SPEED
      if (st.bar !== undefined) arrive[st.bar] = t
      t += st.hold
    })
    const period = t + 0.25
    const pc = (x: number) => `${((x / period) * 100).toFixed(2)}%`
    const armCss = bars.map((_b, k) => {
      const a = arrive[k] ?? 0
      const hold = stops.find((st) => st.bar === k)?.hold ?? 1.1
      const cls = `igb-arm-${v}-${k}`
      return { cls, css: `@keyframes ${cls} { 0% { transform: rotate(-90deg) } ${pc(0.6)} { transform: rotate(0deg) } ${pc(a + hold - 0.75)} { transform: rotate(0deg) } ${pc(a + hold - 0.1)} { transform: rotate(-90deg) } 100% { transform: rotate(-90deg) } }\n.${cls} { animation: ${cls} ${period.toFixed(2)}s cubic-bezier(0.45,0,0.55,1) infinite; }` }
    })
    /* the token: laneToken's keyframes, inline so the arm and the token share one period */
    const segs: { t: number; x: number }[] = []
    let u = 0.25
    stops.forEach((st, i) => {
      if (i > 0) u += Math.abs(st.x - stops[i - 1].x) / SPEED
      segs.push({ t: u, x: st.x })
      u += st.hold
      segs.push({ t: u, x: st.x })
    })
    const tr = (x: number) => `translateX(${x - 16}px)`
    const lines = [`0% { transform: ${tr(stops[0].x)}; opacity: 0 }`, `${pc(0.25)} { opacity: 1 }`]
    segs.forEach((sg) => lines.push(`${pc(sg.t)} { transform: ${tr(sg.x)} }`))
    lines.push(`${pc(period - 0.05)} { transform: ${tr(stops[stops.length - 1].x)}; opacity: 0 }`, `100% { transform: ${tr(stops[stops.length - 1].x)}; opacity: 0 }`)
    const tokCls = `igb-tok-${v}`
    const K = keyframes(`igb-${v}`)
    const checkRides = bars.map((b, k) => (b.check ? K.ride(`c${k}`, [[bx(b), CHECK_Y + 54], [bx(b), POST_Y - 10]], 0.2, 1.4, 2.8) : ''))
    const pipeRide = pipe ? K.ride('pipe', [[bx(bars[pipe.barrier]) + 100 - 30, CHECK_Y], [bx(bars[pipe.barrier]) + 28, CHECK_Y]], 0.2, 1.0, 2.8) : ''
    return {
      period,
      arms: armCss,
      tokCls,
      checkRides,
      pipeRide,
      css: [`@keyframes ${tokCls} { ${lines.join(' ')} }\n.${tokCls} { animation: ${tokCls} ${period.toFixed(2)}s linear infinite; }`, ...armCss.map((x) => x.css), K.css()].join('\n'),
    }
  }, [p.variant, n, bars.length, pipeOn]) // eslint-disable-line react-hooks/exhaustive-deps

  const looping = allUp && !held
  const smokeOn = !!smoke && sOn(smoke.at)
  return (
    <Frame w={W} h={H}>
      {!held && <style>{tl.css}</style>}
      <Road top={BR.top} bottom={BR.bottom} />
      {stages.map((st, i) => {
        const sm = smoke && smoke.station === i
        return (
          <StationTile key={st.id} x={xs[i]} y={BR.sy} size={BR.ts} label={st.label} icon={st.icon} mark={st.mark} over={sm && smokeOn ? smoke!.icon : st.over} badge={sm && smokeOn ? 'check' : undefined} lit={isLit(st.id) || (!!sm && isLit(smoke!.id))} delay={i * 130} w={128} d={i * 0.4}>
            {sm && <Puff on={smokeOn} name={`${String(p.variant ?? '')}`} />}
          </StationTile>
        )
      })}

      {bars.map((b, k) => {
        const x = bx(b)
        const up = sOn(b.at)
        const lt = isLit(b.id)
        const armStyle: CSSProperties = {
          position: 'absolute', left: -5, top: 0, width: 10, height: ARM, borderRadius: 5, transformOrigin: '5px 0px',
          background: `repeating-linear-gradient(180deg, ${colors.ink} 0 11px, #FFFFFF 11px 22px)`,
          boxShadow: `0 0 0 1.5px ${colors.ink}, 0 6px 12px -6px rgba(0,42,75,0.6)`,
        }
        return (
          <div key={b.id}>
            {/* the barrier: a post beside the road, the striped arm across it (seen from above) */}
            <Show on style={{ position: 'absolute', left: x, top: POST_Y, width: 0, height: 0, zIndex: 5 }}>
              <div className={looping ? tl.arms[k].cls : undefined} style={{ ...armStyle, transform: looping ? undefined : `rotate(${up || held ? -90 : 0}deg)`, transition: instant || looping ? 'none' : `transform 860ms ${EASE}` }} />
              <span style={{ position: 'absolute', left: -10, top: -10, width: 20, height: 20, borderRadius: 99, background: lt ? ORANGE : colors.brandDeep, boxShadow: '0 0 0 3px #FFFFFF, 0 4px 10px -4px rgba(0,42,75,0.6)', transition: instant ? 'none' : `background 420ms ${EASE}` }} />
            </Show>
            {b.label && (
              <Show on style={{ position: 'absolute', left: x - 70, width: 140, top: BR.bottom + 20, zIndex: 3, display: 'grid', placeItems: 'center' }}>
                <span style={{ ...tag(14), lineHeight: '18px' }}>{b.label}</span>
              </Show>
            )}
            {b.check && (
              <>
                <StationTile x={x} y={CHECK_Y} size={52} icon={b.check.icon} over={b.check.over} label={b.check.label} lit={lt || isLit(b.check.id)} on={sOn(b.check.at ?? b.at)} w={110} d={k * 0.5} badge={b.check.icon.replace(/^i3d:/, '') === 'checklist' && up ? 'check' : undefined} />
                <Wire pts={[[x, CHECK_Y + 54], [x, POST_Y - 12]]} on={sOn(b.check.at ?? b.at)} lit={lt} head={8} delay={200} />
                <Token cls={tl.checkRides[k]} on={sOn(b.check.at ?? b.at)} />
              </>
            )}
          </div>
        )
      })}

      {pipe && (() => {
        const x = bx(bars[pipe.barrier]) + 100
        const lt = isLit(pipe.id)
        return (
          <>
            <StationTile x={x} y={CHECK_Y} size={52} mark={pipe.mark} label={pipe.label} lit={lt} on={pipeOn} w={120}>
              <Show on={pipeOn} delay={300} style={{ position: 'absolute', left: -14, top: -12, width: 26, height: 26, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center', zIndex: 6 }}>
                <Ico3D name="hourglass" size={20} loop="tilt" t={2.4} />
              </Show>
            </StationTile>
            <Wire pts={[[x - 30, CHECK_Y], [x - 100 + 30, CHECK_Y]]} on={pipeOn} lit={lt} head={8} delay={200} />
            <Token cls={tl.pipeRide} on={pipeOn} />
          </>
        )
      })()}

      {looping && <LaneToken cls={tl.tokCls} y={BR.lane} />}
    </Frame>
  )
}

/** a smoke-test puff: three soft discs rising from a tile's top edge (transform / opacity on spans) */
function Puff({ on, name }: { on: boolean; name: string }) {
  const held = useHeld()
  const cls = `igb-puff-${name.replace(/[^a-zA-Z0-9]/g, '')}`
  const css = `@keyframes ${cls} { 0% { transform: translateY(0) scale(0.6); opacity: 0 } 25% { opacity: 0.9 } 100% { transform: translateY(-26px) scale(1.15); opacity: 0 } }\n.${cls} { animation: ${cls} 2.4s ease-out infinite; }`
  if (!on) return null
  return (
    <>
      {!held && <style>{css}</style>}
      {[-14, 0, 14].map((dx, i) => (
        <span key={i} aria-hidden className={held ? undefined : cls} style={{ position: 'absolute', left: '50%', top: -16, marginLeft: dx - 7, width: 14, height: 14, borderRadius: 99, background: 'radial-gradient(circle at 35% 35%, #FFFFFF, #C9D6EE)', boxShadow: '0 2px 6px -2px rgba(31,64,140,0.4)', opacity: held ? 0.85 : 0, transform: held ? `translateY(${-6 - i * 4}px)` : undefined, animationDelay: `${-i * 0.8}s` }} />
      ))}
    </>
  )
}

export const css = ''
