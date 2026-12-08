import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Badge, type Ico3DName } from '../icons3d'
import { EASE, Frame, MarkTile, ORANGE, Panel, Plinth, Show, TILE_BG, TILE_RIM, Token, Wire, keyframes, tag, useHeld, type Pt } from '../figkit'
import { src, useIg, type P } from './common'

/*
 * ig-chain · SEQUENCE WITH A RETURN, or a ROAD of stations (infographics skill §1: sequence).
 * First deck: Session 26 Deployment Strategies & Rollback (T16, T16-B alarm chain; T18, T18-B environment road).
 * Canvas 566 x 380 (a points frame with pointsW 520).
 *
 * props
 *   mode      'chain' (default): stage tiles in a row joined by chevron wires, tags ABOVE the tiles, the last link
 *             ending on the target row of a `stack` panel at the right (the return to a previous revision).
 *             'road': stations standing on a road seen from above, a gate tile between neighbours, a package token
 *             riding the lane and pausing at each gate and station.
 *   stages    [{ id, label, icon? (Ico3D name), mark? ('img:images/x.svg'), over? (a second Ico3D on the tile's
 *             corner), badge?, at? (press it appears on, 0 = from the start) }]
 *   stack     chain mode: { id, label, at, target (row index the last wire lands on), rows: [{ badge?, dim? }] }:
 *             a panel of version cards (Ico3D `version`), the target row lit with the point.
 *   race      chain mode: { id, at, fast: {icon, label}, slow: {icon, label}, frac? (0.3) }: two time bars above the
 *             chain filling at the SAME speed, so the short one finishes first (no numbers: the TR says "faster").
 *   trigger   chain mode: { id, at, into (stage index), nodes: [{icon, label}] }: a row under the chain wired into
 *             that stage's tile.
 *   gates     road mode: [{ id, at?, label?, badge?, stampAt? }], one per gap between stations (gate i sits ON the
 *             road between station i and i + 1, its tag under the road; the token pauses before it, then passes);
 *             `stampAt` adds the approval stamp + tick from that press.
 *   above     road mode: [{ id, station, icon, at, kind }]: `badge` (default) a second icon on the station tile's
 *             top-left corner (a cost, a stamp); `fold` a bare icon above the station sliding down into its tile and
 *             fading (a retirement). Both light with the station's id.
 *   lit       string[][]: for each point (0-based), the ids lit together while it is the lit point. Wire ids in chain
 *             mode: `w<i>` is the wire INTO stage i, `wstack` the wire into the stack.
 *
 * Exports Road, StationTile, laneToken for ig-barriers (the same road, zoomed into its gates).
 */

export const W = 566
export const H = 380
/* the road, shared with ig-barriers: road band, lane, station row */
export const ROAD = { top: 236, bottom: 292, lane: 264, sy: 156, ts: 64 }

type Stage = { id: string; label: string; icon?: Ico3DName; mark?: string; over?: Ico3DName; badge?: Badge; at?: number }
type Row = { badge?: Badge; dim?: boolean }
type Stack = { id: string; label?: string; at?: number; target?: number; rows: Row[] }
type Who = { icon: Ico3DName; label: string }
type Race = { id: string; at?: number; fast: Who; slow: Who; frac?: number }
type Trigger = { id: string; at?: number; into: number; nodes: Who[] }
type Gate = { id: string; at?: number; label?: string; badge?: Badge; stampAt?: number }
type Above = { id: string; station: number; icon: Ico3DName; at?: number; kind?: 'badge' | 'fold' }

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare Ico3D name */
export const i3 = (n?: string) => (n ? n.replace(/^i3d:/, '') : undefined) as Ico3DName

export const litOf = (p: P, lit: number) => {
  const L = (p.lit as string[][] | undefined) ?? []
  return (id: string) => lit >= 0 && (L[lit] ?? []).includes(id)
}

/* ------------------------------------------------------------------ parts */

/** a stage / station tile centred on (x, y): an icon or an official mark on its white plinth, an optional second icon
 *  on its corner, its tag above or below */
export function StationTile({ x, y, size, label, icon, mark, over, corner, badge, lit = false, on = true, delay = 0, tagPos = 'below', gap = 8, w = 130, d = 0, z = 4, children }: { x: number; y: number; size: number; label?: string; icon?: Ico3DName; mark?: string; over?: Ico3DName; corner?: { icon: Ico3DName; on: boolean }; badge?: Badge; lit?: boolean; on?: boolean; delay?: number; tagPos?: 'above' | 'below'; gap?: number; w?: number; d?: number; z?: number; children?: ReactNode }) {
  const o = Math.round(size * 0.44)
  const tile = mark ? <MarkTile src={src(mark)} size={size} lit={lit} /> : (
    <Plinth size={size} lit={lit}><Ico3D name={i3(icon) ?? 'doc'} size={Math.round(size * 0.72)} loop="bob" d={d} badge={badge} /></Plinth>
  )
  const t = label ? <span style={{ ...tag(14), lineHeight: '18px', height: 18 }}>{label}</span> : null
  return (
    <Show on={on} delay={delay} style={{ position: 'absolute', left: x - w / 2, width: w, top: y - size / 2 - (tagPos === 'above' && t ? 18 + gap : 0), zIndex: z, display: 'flex', flexDirection: 'column', alignItems: 'center', gap }}>
      {tagPos === 'above' && t}
      <div style={{ position: 'relative', width: size, height: size, display: 'grid', placeItems: 'center' }}>
        {tile}
        {over && (
          <span style={{ position: 'absolute', right: -Math.round(o * 0.4), top: -Math.round(o * 0.35), width: o + 6, height: o + 6, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center', zIndex: 5 }}>
            <Ico3D name={i3(over)} size={o} loop="pulse" d={d + 0.5} t={2.6} />
          </span>
        )}
        {corner && (
          <Show on={corner.on} style={{ position: 'absolute', left: -Math.round(o * 0.4), top: -Math.round(o * 0.35), width: o + 6, height: o + 6, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center', zIndex: 5 }}>
            <Ico3D name={i3(corner.icon)} size={o} loop="beat" d={d + 0.2} t={2.4} />
          </Show>
        )}
        {children}
      </div>
      {tagPos === 'below' && t}
    </Show>
  )
}

/** the road seen from above: a soft blue band with a dashed centre line (static) */
export function Road({ x0 = 20, x1 = W - 20, on = true, top = ROAD.top, bottom = ROAD.bottom }: { x0?: number; x1?: number; on?: boolean; top?: number; bottom?: number }) {
  const h = bottom - top
  return (
    <Show on={on} style={{ position: 'absolute', left: x0, top, width: x1 - x0, height: h, zIndex: 1 }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: h / 2, background: `linear-gradient(180deg, ${colors.surface2} 0%, #DCE7FF 100%)`, boxShadow: 'inset 0 0 0 1.5px #C7D6F5, 0 10px 20px -14px rgba(31,64,140,0.45)' }} />
      <div style={{ position: 'absolute', left: h / 2, right: h / 2, top: h / 2 - 1.5, height: 3, borderRadius: 2, background: 'repeating-linear-gradient(90deg, #FFFFFF 0 16px, transparent 16px 30px)' }} />
    </Show>
  )
}

/**
 * The build token riding the lane: a package on a white disc, moving at `speed` px/s through `stops`, holding
 * `hold` seconds at each; it fades in at the first stop and out at the last, so the loop restarts at once (R8.1).
 * One `<style>` per figure; nothing on held frames.
 */
export function laneToken(name: string, stops: { x: number; hold: number }[], speed = 150) {
  const segs: { t: number; x: number }[] = []
  let t = 0.25
  stops.forEach((s, i) => {
    if (i > 0) t += Math.abs(s.x - stops[i - 1].x) / speed
    segs.push({ t, x: s.x })
    t += s.hold
    segs.push({ t, x: s.x })
  })
  const period = t + 0.25
  const pc = (v: number) => `${((v / period) * 100).toFixed(2)}%`
  const tr = (x: number) => `translateX(${x - 16}px)`
  const lines = [`0% { transform: ${tr(stops[0].x)}; opacity: 0 }`, `${pc(0.25)} { opacity: 1 }`]
  segs.forEach((s) => lines.push(`${pc(s.t)} { transform: ${tr(s.x)} }`))
  lines.push(`${pc(period - 0.05)} { transform: ${tr(stops[stops.length - 1].x)}; opacity: 0 }`)
  lines.push(`100% { transform: ${tr(stops[stops.length - 1].x)}; opacity: 0 }`)
  const cls = `igc-${name.replace(/[^a-zA-Z0-9]/g, '')}`
  return { cls, period, css: `@keyframes ${cls} { ${lines.join(' ')} }\n.${cls} { animation: ${cls} ${period.toFixed(2)}s linear infinite; }` }
}

export function LaneToken({ cls, y, on = true }: { cls: string; y: number; on?: boolean }) {
  const held = useHeld()
  if (held || !on) return null
  return (
    <span aria-hidden className={cls} style={{ position: 'absolute', left: 0, top: y - 16, width: 32, height: 32, borderRadius: 99, background: '#FFFFFF', boxShadow: `0 0 0 3px ${colors.brand}33, 0 6px 14px -6px rgba(31,64,140,0.6)`, display: 'grid', placeItems: 'center', zIndex: 3, opacity: 0, pointerEvents: 'none' }}>
      <Ico3D name="package" size={22} loop="none" />
    </span>
  )
}

/** a small timed bar that fills at a fixed speed, so a shorter bar finishes first; held frames: full */
function RaceBar({ x, y, w, frac, period, name }: { x: number; y: number; w: number; frac: number; period: number; name: string }) {
  const held = useHeld()
  const fill = w * frac
  const cls = `igc-race-${name}`
  const done = Math.min(90, frac * 90)
  const css = `@keyframes ${cls} { 0% { transform: scaleX(0); opacity: 1 } ${done.toFixed(1)}% { transform: scaleX(1); opacity: 1 } 94% { transform: scaleX(1); opacity: 1 } 100% { transform: scaleX(1); opacity: 0 } }\n.${cls} { animation: ${cls} ${period}s linear infinite; transform-origin: 0 50%; }`
  return (
    <>
      {!held && <style>{css}</style>}
      <div style={{ position: 'absolute', left: x, top: y - 6, width: w, height: 12, borderRadius: 6, background: colors.surface2, boxShadow: 'inset 0 0 0 1px #D3DEF6' }} />
      <div className={held ? undefined : cls} style={{ position: 'absolute', left: x, top: y - 6, width: fill, height: 12, borderRadius: 6, background: `linear-gradient(90deg, ${colors.brand}AA, ${colors.brand})` }} />
      <span style={{ position: 'absolute', left: x + fill + 6, top: y - 14, width: 28, height: 28, display: 'grid', placeItems: 'center' }}>
        <Ico3D name="stopwatch" size={26} loop="tilt" t={2.4} />
      </span>
    </>
  )
}

/* ------------------------------------------------------------------ chain mode */

function ChainView({ p }: { p: P }) {
  const { lit, held, s } = useIg(p)
  const isLit = litOf(p, lit)
  const instant = useInstant()
  const stages = (p.stages as Stage[]) ?? []
  const stack = p.stack as Stack | undefined
  const race = p.race as Race | undefined
  const trig = p.trigger as Trigger | undefined
  const n = stages.length
  const TS = 60
  const CY = 204
  const PX = 396
  const PW = 150
  const right = stack ? PX - 86 : W - 70
  const xs = stages.map((_, i) => (n === 1 ? 70 : 70 + (i * (right - 70)) / (n - 1)))
  const sOn = (at?: number) => s(at ?? 0)

  /* the stack: rows of version cards, the target row's centre on the chain line */
  const target = stack?.target ?? 1
  const rowY = (k: number) => CY + (k - target) * 80
  const RX = PX + 20
  const RW = PW - 40

  const flow = useMemo(() => {
    const K = keyframes(`igc-${String(p.variant ?? 'x').replace(/[^a-zA-Z0-9]/g, '')}`)
    const end = stack ? RX : xs[n - 1] - TS / 2
    const pts: Pt[] = [[xs[0] + TS / 2, CY], [end, CY]]
    const ride = K.ride('main', pts, 0.2, 2.4, 3.2)
    const trigRide = trig ? (() => {
      const tx = (trig.nodes.length - 1)
      const nx = (j: number) => 70 + (j * (xs[trig.into] - 80 - 70)) / Math.max(1, tx)
      return K.ride('trig', [[nx(tx) + 24, 300], [xs[trig.into], 300], [xs[trig.into], CY + TS / 2]], 0.3, 1.8, 3.2)
    })() : ''
    return { ride, trigRide, css: K.css() }
  }, [p.variant, n, stack, trig, xs.join(',')]) // eslint-disable-line react-hooks/exhaustive-deps

  const allWires = stages.every((st) => sOn(st.at)) && (!stack || sOn(stack.at))
  return (
    <Frame w={W} h={H}>
      {!held && <style>{flow.css}</style>}
      {/* the chain */}
      {stages.map((st, i) => (
        <StationTile key={st.id} x={xs[i]} y={CY} size={TS} label={st.label} icon={st.icon} mark={st.mark} over={st.over} badge={st.badge} lit={isLit(st.id)} on={sOn(st.at)} delay={i * 130} tagPos="above" w={112} d={i * 0.4} />
      ))}
      {stages.slice(1).map((st, i) => (
        <Wire key={`w${i + 1}`} pts={[[xs[i] + TS / 2 + 4, CY], [xs[i + 1] - TS / 2 - 4, CY]]} on={sOn(st.at)} lit={isLit(`w${i + 1}`)} delay={(i + 1) * 130} />
      ))}
      {stack && (
        <>
          <Panel x={PX} y={rowY(0) - 32 - 52} w={PW} h={(stack.rows.length - 1) * 80 + 64 + 52 + 24} on={sOn(stack.at)} delay={200} />
          <Show on={sOn(stack.at)} delay={260} style={{ position: 'absolute', left: PX, width: PW, top: rowY(0) - 32 - 52 + 20, zIndex: 3, display: 'grid', placeItems: 'center' }}>
            <span style={{ ...tag(14), lineHeight: '18px' }}>{stack.label ?? 'Revision'}</span>
          </Show>
          {stack.rows.map((r, k) => {
            const on = sOn(stack.at)
            const lt = k === target && isLit(stack.id)
            return (
              <Show key={k} on={on} delay={320 + k * 130} style={{ position: 'absolute', left: RX, top: rowY(k) - 32, width: RW, height: 64, zIndex: 4 }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: TILE_BG, boxShadow: lt ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : TILE_RIM, opacity: r.dim ? 0.5 : 1, transition: instant ? 'none' : `box-shadow 420ms ${EASE}` }} />
                <div className={lt && !held ? 'fk fk-press' : undefined} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: r.dim ? 0.5 : 1, ['--fk-t' as string]: '2.4s' } as CSSProperties}>
                  <Ico3D name="version" size={40} loop="bob" d={k * 0.5} badge={r.badge} />
                </div>
              </Show>
            )
          })}
          <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 5 }}><Wire pts={[[xs[n - 1] + TS / 2 + 4, CY], [RX - 2, CY]]} on={sOn(stack.at)} lit={isLit('wstack')} delay={420} /></div>
        </>
      )}
      <Token cls={flow.ride} on={allWires} />

      {/* above: two time bars racing at the same speed */}
      {race && (
        <Show on={sOn(race.at)} style={{ position: 'absolute', left: 0, top: 0, width: W, height: 130, zIndex: 3 }}>
          {[race.fast, race.slow].map((who, k) => {
            const y = 52 + k * 52
            const lt = isLit(race.id)
            return (
              <div key={k}>
                <span style={{ position: 'absolute', left: 40, top: y - 20 }}><Plinth size={40} lit={lt}><Ico3D name={i3(who.icon)} size={28} loop="bob" d={k * 0.6} /></Plinth></span>
                <span style={{ ...tag(14), position: 'absolute', left: 90, top: y - 9, lineHeight: '18px', textAlign: 'left' }}>{who.label}</span>
                <RaceBar x={150} y={y} w={168} frac={k === 0 ? race.frac ?? 0.3 : 1} period={4} name={`${String(p.variant ?? '').replace(/[^a-zA-Z0-9]/g, '')}${k}`} />
              </div>
            )
          })}
        </Show>
      )}

      {/* below: the manual trigger wired into a stage */}
      {trig && (() => {
        const m = trig.nodes.length
        const nx = (j: number) => 70 + (j * (xs[trig.into] - 80 - 70)) / Math.max(1, m - 1)
        const lt = isLit(trig.id)
        return (
          <>
            {trig.nodes.map((who, j) => (
              <StationTile key={j} x={nx(j)} y={300} size={48} icon={who.icon} label={who.label} lit={lt} on={sOn(trig.at)} delay={j * 130} w={84} d={j * 0.5} />
            ))}
            {trig.nodes.slice(1).map((_, j) => (
              <Wire key={j} pts={[[nx(j) + 28, 300], [nx(j + 1) - 28, 300]]} on={sOn(trig.at)} lit={lt} head={8} delay={(j + 1) * 130} />
            ))}
            <Wire pts={[[nx(m - 1) + 28, 300], [xs[trig.into], 300], [xs[trig.into], CY + TS / 2 + 4]]} on={sOn(trig.at)} lit={lt} delay={m * 130} />
            <Token cls={flow.trigRide} on={sOn(trig.at)} />
          </>
        )
      })()}
    </Frame>
  )
}

/* ------------------------------------------------------------------ road mode */

function RoadView({ p }: { p: P }) {
  const { lit, held, s } = useIg(p)
  const isLit = litOf(p, lit)
  const stages = (p.stages as Stage[]) ?? []
  const gates = (p.gates as Gate[]) ?? []
  const above = (p.above as Above[]) ?? []
  const n = stages.length
  const xs = stages.map((_, i) => 75 + (i * (W - 150)) / Math.max(1, n - 1))
  const gx = (i: number) => (xs[i] + xs[i + 1]) / 2
  const sOn = (at?: number) => s(at ?? 0)
  const GS = 40
  const GY = ROAD.lane
  const tok = useMemo(() => {
    const stops: { x: number; hold: number }[] = [{ x: xs[0], hold: 0.5 }]
    for (let i = 0; i < n - 1; i++) {
      stops.push({ x: gx(i) - 50, hold: 0.6 })
      stops.push({ x: xs[i + 1], hold: 0.5 })
    }
    return laneToken(`road${String(p.variant ?? '')}`, stops, 150)
  }, [p.variant, n]) // eslint-disable-line react-hooks/exhaustive-deps
  const allOn = stages.every((st) => sOn(st.at))
  return (
    <Frame w={W} h={H}>
      {!held && <style>{tok.css}</style>}
      <Road />
      {stages.map((st, i) => {
        const cb = above.find((a) => a.station === i && (a.kind ?? 'badge') === 'badge')
        return <StationTile key={st.id} x={xs[i]} y={ROAD.sy} size={ROAD.ts} label={st.label} icon={st.icon} mark={st.mark} over={st.over} corner={cb ? { icon: cb.icon, on: sOn(cb.at) } : undefined} badge={st.badge} lit={isLit(st.id) || (!!cb && isLit(cb.id))} on={sOn(st.at)} delay={i * 130} w={128} d={i * 0.4} />
      })}
      {gates.slice(0, n - 1).map((g, i) => {
        const stamped = g.stampAt !== undefined && s(g.stampAt)
        return (
          <StationTile key={g.id} x={gx(i)} y={GY} size={GS} label={g.label} icon="gate" badge={stamped ? 'check' : g.badge} lit={isLit(g.id)} on={sOn(g.at)} delay={200 + i * 130} gap={ROAD.bottom - GY - GS / 2 + 10} w={80} d={i * 0.3}>
            {g.stampAt !== undefined && (
              <Show on={stamped} style={{ position: 'absolute', left: GS + 6, top: GS / 2 - 13, width: 26, height: 26, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center', zIndex: 6 }}>
                <Ico3D name="stamp" size={20} loop="beat" t={2.4} />
              </Show>
            )}
          </StationTile>
        )
      })}
      {above.filter((a) => a.kind === 'fold').map((a) => (
        <Fold key={a.id} x={xs[a.station]} icon={a.icon} on={sOn(a.at)} lit={isLit(a.id)} name={`${String(p.variant ?? '')}${a.id}`} />
      ))}
      <LaneToken cls={tok.cls} y={ROAD.lane} on={allOn} />
    </Frame>
  )
}

/* the icon starts resting on the station tile (its box overlapping the tile's top edge by 8 px) and sinks into it */
const FOLD_TOP = ROAD.sy - ROAD.ts / 2 - 60 + 8
const FOLD_DROP = 44

/** a bare icon over a station that slides down into the station tile and fades (a retirement); held: parked above */
function Fold({ x, icon, on, name }: { x: number; icon: Ico3DName; on: boolean; lit?: boolean; name: string }) {
  const held = useHeld()
  if (held) return null // the end state: the server is gone into the station
  const cls = `igc-fold-${name.replace(/[^a-zA-Z0-9]/g, '')}`
  const css = `@keyframes ${cls} { 0% { transform: translateY(0) scale(1); opacity: 0 } 12% { opacity: 1 } 45% { transform: translateY(0) scale(1); opacity: 1 } 86% { transform: translateY(${FOLD_DROP}px) scale(0.45); opacity: 0 } 100% { transform: translateY(${FOLD_DROP}px) scale(0.45); opacity: 0 } }\n.${cls} { animation: ${cls} 3.2s cubic-bezier(0.45,0,0.55,1) infinite; }`
  return (
    <Show on={on} style={{ position: 'absolute', left: x - 30, top: FOLD_TOP, width: 60, height: 60, zIndex: 3 }}>
      <style>{css}</style>
      <div className={cls} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
        <Ico3D name={i3(icon)} size={44} loop="none" />
      </div>
    </Show>
  )
}

export function Chain(p: P) {
  return p.mode === 'road' ? <RoadView p={p} /> : <ChainView p={p} />
}

export const css = ''
