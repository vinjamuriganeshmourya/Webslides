import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D } from '../icons3d'
import { EASE, ORANGE, Plinth, Show, Wire, tag, type Pt } from '../figkit'
import { Node, box, useIg, type P } from './common'

/**
 * ig-batch-wave · SEQUENCE (original: a wave crossing a server row). A rolling update drawn as what it is: a row of
 * servers turning old (grey) → new (blue) one batch at a time, a bracket marking the batch in flight, a wave arrow on
 * top, and a capacity bar that dips while a batch is out but never reaches zero.
 * First deck: Session 26 (T03, T03-B). Canvas 566 x 380.
 *
 * Props (all words are the slide's):
 *   servers    number of servers in the row (default 8, max 8)
 *   batch      servers per batch in the loop (default 2)
 *   batchWide  the wider batch shown while the `batch` feature is lit (default 4)
 *   items      this frame's presses, in order, each a feature id (below); the lit point lights items[lit]
 *   base       features already built when the frame opens (a split frame's B half: the A half's features)
 *   labels     { old, new, capacity, speed, safety, tradeoff, users }  one-word tags
 *   marks      [{ src: 'img:images/x.svg', label }]  official marks wired to the row (feature `marks`)
 * Features:
 *   batch     the bracket widens batch → batchWide; a balance (speed ↔ safety) tips as it does
 *   rollback  a return arrow over the row; while lit the wave runs back right → left, new → old
 *   mixed     a users tile whose requests land on an old AND a new server (the wave holds mid-rollout while lit)
 *   marks     the official marks under the row, each wired up into it
 * Loop: the wave crosses the row one batch at a time (one batch per 2.5 s, see LEAD..TAIL); held frames show it
 *   mid-rollout, nothing lit.
 */

const W = 566
const TILE = 50
const STEP = 66
const RY = 114 // row centre (tiles 89..139)
const FY = 24 // the wave arrow
const BY = 50 // the rollback arrow
const LY = 238 // lower band (balance, users, marks)
const CY = 334 // capacity bar centre
const GREY = '#9AA6B8'
/** a zero-size layer at the canvas origin: its children keep canvas coordinates, and moving it (the balance's tip, the
 *  group's entrance lift) never pushes a full-canvas box past the figure's edge, which made the engine's Fit rescale
 *  the whole figure as the points changed (Session 26 slide 10, 2026-12-02) */
const ZERO: CSSProperties = { position: 'absolute', left: 0, top: 0, width: 0, height: 0 }

const xs = (n: number) => {
  const span = n * TILE + (n - 1) * (STEP - TILE)
  const x0 = (W - span) / 2 + TILE / 2
  return Array.from({ length: n }, (_, i) => x0 + i * STEP)
}

type Mode = 'f' | 'r'
/* The wave's pace (Session 26 review, 2026-12-03: "the slider moves too fast for students to follow"). The lit point
 * changes every 2.5 s once the points loop, and each change restarts the wave, so the pace is set so that ONE batch
 * moves inside such a window and then holds: the bracket sits on it LEAD s, it cross-fades over MOVE s, and the next
 * batch waits GAP s. The capacity bar glides down and back over RAMP s (it snapped in 0.1 s); the bracket and the front
 * glide GLIDE s to the next batch and rest there LEAD s before it moves. A forward wave opens mid-rollout (the held state: the first half new),
 * so a restart after the held / mixed state carries on from what was on screen instead of resetting the row. */
const LEAD = 0.5
const MOVE = 1.3
const GAP = 2.5
const RAMP = 0.45
const GLIDE = 0.7
const TAIL = 1.6
const SOFT = 'cubic-bezier(0.45,0,0.55,1)'
/** the batch index a wave opens at: forward waves mid-rollout, rollback from the start */
const startBatch = (n: number, batch: number, base: number, mode: Mode) => (mode === 'f' ? Math.min(Math.ceil(n / batch) - 1, Math.floor((Math.ceil(n / 2 / base) * base) / batch)) : 0)
/** one wave's keyframes: blue-layer opacity per server, the out-of-service dim, the bracket and the capacity bar */
function waveCss(id: string, n: number, batch: number, mode: Mode, sb: number) {
  const nb = Math.ceil(n / batch)
  const gap = GAP
  const d = MOVE
  const t0 = LEAD
  const PER = t0 + nb * gap + TAIL
  const pc = (t: number) => `${Math.max(0, Math.min(100, (t / PER) * 100)).toFixed(2)}%`
  const order = (k: number) => (mode === 'f' ? k : nb - 1 - k) // the k-th batch to move
  const startOf = (b: number) => t0 + Array.from({ length: nb }, (_, k) => k).findIndex((k) => order(k) === b) * gap
  /* open LEAD s before the start batch moves (its bracket already in place), the earlier batches done (negative delay) */
  const skip = Math.max(0, startOf(order(sb)) - LEAD)
  const anim = (name: string, ease: string) => `animation: ${name} ${PER.toFixed(2)}s ${ease} ${(-skip).toFixed(2)}s infinite`
  const out: string[] = []
  const from = mode === 'f' ? 0 : 1
  const to = 1 - from
  for (let i = 0; i < n; i++) {
    const b = Math.floor(i / batch)
    const s = startOf(b)
    out.push(`@keyframes ${id}-n${i} { 0%, ${pc(s)} { opacity: ${from} } ${pc(s + d)}, ${pc(PER - 0.6)} { opacity: ${to} } 100% { opacity: ${from} } }`)
    out.push(`@keyframes ${id}-o${i} { 0%, ${pc(s)} { opacity: 1 } ${pc(s + 0.3)}, ${pc(s + d - 0.3)} { opacity: 0.42 } ${pc(s + d)}, 100% { opacity: 1 } }`)
    out.push(`.${id}-n${i} { ${anim(`${id}-n${i}`, SOFT)} } .${id}-o${i} { ${anim(`${id}-o${i}`, SOFT)} }`)
  }
  /* bracket: glides to each batch before it moves */
  const bx: string[] = [`0% { transform: translateX(${order(0) * batch * STEP}px) }`]
  for (let k = 0; k < nb; k++) {
    const s = t0 + k * gap
    bx.push(`${pc(s - GLIDE - LEAD)} { transform: translateX(${order(Math.max(0, k - 1)) * batch * STEP}px) }`)
    bx.push(`${pc(s - LEAD)} { transform: translateX(${order(k) * batch * STEP}px) }`)
  }
  bx.push(`${pc(PER - 0.6)} { transform: translateX(${order(nb - 1) * batch * STEP}px) } 100% { transform: translateX(${order(0) * batch * STEP}px) }`)
  out.push(`@keyframes ${id}-br { ${bx.join(' ')} } .${id}-br { ${anim(`${id}-br`, SOFT)} }`)
  /* capacity: glides down while a batch is out, and back */
  const live = (n - Math.min(batch, n)) / n
  const cs: string[] = ['0% { transform: scaleX(1) }']
  for (let k = 0; k < nb; k++) {
    const s = t0 + k * gap
    cs.push(`${pc(s)} { transform: scaleX(1) } ${pc(s + RAMP)}, ${pc(s + d - RAMP)} { transform: scaleX(${live.toFixed(3)}) } ${pc(s + d)} { transform: scaleX(1) }`)
  }
  cs.push('100% { transform: scaleX(1) }')
  out.push(`@keyframes ${id}-cap { ${cs.join(' ')} } .${id}-cap { ${anim(`${id}-cap`, SOFT)} }`)
  /* the wave front: a dot on the arrow over the moving batch, gliding with the bracket */
  const fx = (b: number) => b * batch * STEP + ((Math.min(batch, n - b * batch) - 1) * STEP) / 2
  const fs: string[] = [`0% { transform: translateX(${fx(order(0))}px); opacity: 0 }`]
  for (let k = 0; k < nb; k++) {
    const s = t0 + k * gap
    fs.push(`${pc(s - GLIDE - LEAD)} { transform: translateX(${fx(order(Math.max(0, k - 1)))}px); opacity: 1 } ${pc(s - LEAD)} { transform: translateX(${fx(order(k))}px); opacity: 1 } ${pc(s + d)} { transform: translateX(${fx(order(k))}px); opacity: 1 }`)
  }
  fs.push(`${pc(PER - 0.6)} { opacity: 0 } 100% { transform: translateX(${fx(order(0))}px); opacity: 0 }`)
  out.push(`@keyframes ${id}-fr { ${fs.join(' ')} } .${id}-fr { ${anim(`${id}-fr`, SOFT)} }`)
  return out.join('\n')
}

const DOTS = `
@keyframes igbw-ride { 0% { transform: translateY(0); opacity: 0 } 12% { opacity: 1 } 88% { opacity: 1 } 100% { transform: translateY(var(--igbw-dy)); opacity: 0 } }
@keyframes igbw-tipL { 0%, 100% { transform: translateY(-6px) } 50% { transform: translateY(6px) } }
@keyframes igbw-tipR { 0%, 100% { transform: translateY(6px) } 50% { transform: translateY(-6px) } }
@keyframes igbw-tilt { 0%, 100% { transform: rotate(-7deg) } 50% { transform: rotate(7deg) } }
.igbw-tipL { animation: igbw-tipL 3s cubic-bezier(0.45,0,0.55,1) infinite }
.igbw-tipR { animation: igbw-tipR 3s cubic-bezier(0.45,0,0.55,1) infinite }
.igbw-tilt { animation: igbw-tilt 3s cubic-bezier(0.45,0,0.55,1) infinite }
.cc-still .igbw, .deck-thumb .igbw { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igbw { animation: none !important } }
`

type Feature = 'batch' | 'rollback' | 'mixed' | 'marks'
type Mark = { src: string; label: string }

export function BatchWave(p: P) {
  const { step, lit, held } = useIg(p)
  const instant = useInstant()
  const n = Math.min(8, Number(p.servers ?? 8))
  const batch = Number(p.batch ?? 2)
  const wide = Number(p.batchWide ?? 4)
  const items = (p.items as Feature[]) ?? []
  const base = (p.base as Feature[]) ?? []
  const L = { old: 'Old', new: 'New', capacity: 'Capacity', speed: 'Speed', safety: 'Safety', tradeoff: 'Trade-Off', users: 'Users', ...((p.labels as Record<string, string>) ?? {}) }
  const marks = (p.marks as Mark[]) ?? []
  const has = (f: Feature) => base.includes(f) || items.slice(0, step).includes(f)
  const hot: Feature | undefined = lit >= 0 ? items[lit] : undefined
  const X = xs(n)
  const id = `igbw${String(p.variant ?? '').replace(/[^a-z0-9]/gi, '')}`
  const curB = hot === 'batch' ? wide : batch
  const mode: Mode = hot === 'rollback' ? 'r' : 'f'
  const frozen = held || hot === 'mixed'
  const key = `${id}-${mode}${curB}`
  const css = frozen ? '' : waveCss(key, n, curB, mode, startBatch(n, curB, batch, mode))
  const fade = (on: boolean, d = 0): CSSProperties => ({ opacity: on ? 1 : 0, transition: instant ? 'none' : `opacity 520ms ${EASE} ${on ? d : 0}ms` })

  /* the held / frozen state: the first half new, the next batch out */
  const half = Math.ceil(n / 2 / batch) * batch
  const isNew = (i: number) => i < half
  const bracketB = Math.floor(half / batch) // the batch "in flight" in the held state
  const bw = curB * TILE + (curB - 1) * (STEP - TILE) + 16
  const bx0 = X[0] - TILE / 2 - 8 + (frozen ? bracketB * batch * STEP : 0)
  const bracketCol = hot === 'batch' ? ORANGE : colors.brand
  const leftEnd = X[0] - TILE / 2
  const rightEnd = X[n - 1] + TILE / 2

  /* lower band: balance left, users middle, marks right */
  const uX = (X[Math.floor(n / 2) - 1] + X[Math.floor(n / 2)]) / 2
  const sL = X[0]
  const sM = X[0] + 76
  const sR = X[0] + 152
  const mxs = marks.length === 2 ? [X[n - 3], X[n - 1]] : marks.map((_, i) => X[n - 1 - i])
  const tgt = [Math.floor(n / 2) - 1, Math.floor(n / 2)] // one new, one old server
  const usersTop = LY - 26
  const jY = 176
  const uw: Pt[][] = tgt.map((i) => [[uX, usersTop], [uX, jY], [X[i], jY], [X[i], RY + TILE / 2]])
  const mixedOn = has('mixed')
  const marksOn = has('marks')
  const batchOn = has('batch')
  const capW = 288
  const cx0 = 112
  const minX = cx0 + capW * 0.4

  return (
    <div style={{ position: 'relative', width: W, height: 380 }}>
      <style>{DOTS + css}</style>
      {/* the wave arrow, and the front riding it */}
      <Wire pts={[[leftEnd, FY], [rightEnd, FY]]} head={10} width={2.6} />
      {!frozen && (
        <span aria-hidden className={`igbw ${key}-fr`} style={{ position: 'absolute', left: X[0] - 7, top: FY - 7, width: 14, height: 14, borderRadius: 99, background: colors.brand, boxShadow: `0 0 0 5px ${colors.brand}30`, zIndex: 3 }} />
      )}
      {/* rollback: a second pass, right to left */}
      <Wire pts={[[rightEnd - 32, BY], [leftEnd, BY]]} head={10} width={2.6} on={has('rollback')} lit={hot === 'rollback'} />
      <div style={{ ...box(rightEnd - 26, BY - 14, 28, 28), display: 'grid', placeItems: 'center', ...fade(has('rollback'), 300) }}>
        <Ico3D name="refresh" size={22} loop="spin" t={4} />
      </div>
      {/* the batch bracket */}
      <div className={frozen ? undefined : `igbw ${key}-br`} style={{ position: 'absolute', left: frozen ? bx0 : X[0] - TILE / 2 - 8, top: 70, width: bw, height: 12, zIndex: 3 }}>
        <div style={{ position: 'absolute', inset: 0, borderTop: `3px solid ${bracketCol}`, borderLeft: `3px solid ${bracketCol}`, borderRight: `3px solid ${bracketCol}`, borderRadius: '6px 6px 0 0', transition: instant ? 'none' : `border-color 420ms ${EASE}` }} />
      </div>
      {/* the server row: a grey (old) plinth under a blue (new) one, cross-faded */}
      {X.map((x, i) => {
        const nNew = frozen ? isNew(i) : mode === 'r'
        return (
          <div key={i} className={frozen ? undefined : `igbw ${key}-o${i}`} style={{ ...box(x - TILE / 2, RY - TILE / 2, TILE, TILE), zIndex: 4 }}>
            <div style={{ position: 'absolute', inset: 0, filter: 'grayscale(1) brightness(1.08)', opacity: 0.9 }}>
              <Plinth size={TILE}><Ico3D name="server" size={36} loop="none" /></Plinth>
            </div>
            <div className={frozen ? undefined : `igbw ${key}-n${i}`} style={{ position: 'absolute', inset: 0, opacity: nNew ? 1 : 0 }}>
              <Plinth size={TILE}><Ico3D name="server" size={36} loop="bob" d={i * 0.3} /></Plinth>
            </div>
          </div>
        )
      })}
      {/* balance: speed against safety (feature batch) */}
      <Show on={batchOn} style={{ ...box(0, 0, W, 0), zIndex: 4, pointerEvents: 'none' }}>
        <div className={hot === 'batch' && !held ? 'igbw igbw-tipL' : undefined} style={ZERO}>
          <Node x={sL} y={LY} icon="bolt" label={L.speed} size={46} w={80} tagSize={13} />
        </div>
        <div className={hot === 'batch' && !held ? 'igbw igbw-tipR' : undefined} style={ZERO}>
          <Node x={sR} y={LY} icon="shield" label={L.safety} size={46} w={80} tagSize={13} />
        </div>
        <Node x={sM} y={LY} icon="scale" label={L.tradeoff} size={50} w={90} tagSize={13} lit={hot === 'batch'} loop={hot === 'batch' ? 'swing' : 'bob'} />
      </Show>
      {/* users: requests land on a new and an old server (feature mixed) */}
      {uw.map((pts, k) => (
        <Wire key={k} pts={pts} head={8} width={2.2} on={mixedOn} lit={hot === 'mixed'} delay={200 + k * 130} />
      ))}
      <Node x={uX} y={LY} icon="users" label={L.users} size={50} w={80} tagSize={13} on={mixedOn} lit={hot === 'mixed'} />
      {mixedOn && !held && uw.map((pts, k) => (
        <span key={k} aria-hidden className="igbw" style={{ position: 'absolute', left: pts[3][0] - 5, top: jY - 5, width: 10, height: 10, borderRadius: 99, background: colors.brand, boxShadow: `0 0 0 4px ${colors.brand}2e`, zIndex: 5, animation: `igbw-ride 1.6s ${EASE} ${k * 0.8}s infinite`, ['--igbw-dy' as string]: `${RY + TILE / 2 - jY + 2}px`, opacity: 0 } as CSSProperties} />
      ))}
      {/* official marks wired into the row (feature marks) */}
      {marks.map((m, k) => (
        <Wire key={m.src} pts={[[mxs[k], LY - 26], [mxs[k], RY + TILE / 2]]} head={8} width={2.2} on={marksOn} lit={hot === 'marks'} delay={200 + k * 130} />
      ))}
      {marks.map((m, k) => (
        <Node key={m.src} x={mxs[k]} y={LY} mark={m.src} label={m.label} size={50} w={Math.min(130, 2 * (W - 20 - mxs[k]))} tagSize={13} on={marksOn} lit={hot === 'marks'} delay={k * 130} />
      ))}
      {/* capacity: dips while a batch is out, never to zero */}
      <span style={{ ...box(20, CY - 9, cx0 - 28, 18), ...tag(13), textAlign: 'left', lineHeight: '18px' }}>{L.capacity}</span>
      <div style={{ ...box(cx0, CY - 9, capW, 18), borderRadius: 99, background: colors.surface2, boxShadow: `inset 0 0 0 1px ${colors.line}`, overflow: 'hidden' }}>
        <div className={frozen ? undefined : `igbw ${key}-cap`} style={{ position: 'absolute', inset: 0, transformOrigin: 'left center', background: `linear-gradient(90deg, ${colors.brand}, #5B86FF)`, borderRadius: 99, transform: frozen ? `scaleX(${(n - batch) / n})` : undefined }} />
      </div>
      <div style={{ ...box(minX - 1, CY - 15, 2, 30), background: colors.brandDeep, opacity: 0.55, borderRadius: 2 }} />
      {/* legend */}
      {[[GREY, L.old], [colors.brand, L.new]].map(([c, t], k) => (
        <div key={t} style={{ ...box(cx0 + capW + 26 + k * 66, CY - 10, 62, 20), display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 14, borderRadius: 4, background: c, flexShrink: 0 }} />
          <span style={tag(13)}>{t}</span>
        </div>
      ))}
    </div>
  )
}

export const css = ''
