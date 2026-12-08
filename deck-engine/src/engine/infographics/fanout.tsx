import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, ORANGE, Panel, Token, Wire, keyframes, loopCls, loopVars, tag, type Pt } from '../figkit'
import { Node, useIg, type P } from './common'
import { ImageFan } from './image-fan'

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare name */
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

/**
 * ig-fanout · HUB AND SPOKES: one source fanning out to 2-4 targets, each target holding its own config card
 * (rows of icon + BLURRED value: values are never invented), fed from one or two store tiles at the side.
 *
 * Canvas 566 x 380 (a points frame with pointsW 520). Left: the source tile (x 55) and an orthogonal fan of wires into
 * the target rows. Middle: one white row per target (x 120..446): its tile + tag, its config card, a runtime slot.
 * Right: the store column (x 508): `store` above, `store2` below it, both joined to one bus into the rows.
 *
 * Props (all the words, icons and marks are the slide's):
 *   source   { icon, label }                    the one artifact (e.g. package / Artifact)
 *   targets  [{ icon, label }] (2-4)            the environments (e.g. laptop Dev, flask Staging, server Production)
 *   rows     [{ icon }]                         the config rows each card holds (values drawn as blurred pills)
 *   store    { mark, label }                    the store the cards are pulled from (a session image, `img:images/…`)
 *   store2   { mark, label, row }               optional second store that holds row `row` separately (padlocked)
 *   startup  { icon, label? }                   optional runtime that boots in each target and takes the values in
 *   base     part names built from the start    parts: 'rows' | 'store' | 'store2' | 'startup'
 *   adds     part names, one per press, in order; the lit item i (the slide's lit point) lights adds[i]
 * Held frames: everything in base + adds built, nothing lit, nothing moving.
 *
 * form: 'columns' (Session 27 Multi-Cloud Deployment, T07, T07-B) draws the TOP-DOWN fan instead: one artifact at the
 *   top, a bus into three platform columns, each with its store under it, a rider and a local file joining the bus
 *   corners, a settings tray per column. Its props and drawing are in `image-fan.tsx` (`ig-image-fan`); without
 *   `form` this pattern renders exactly as before.
 *
 * First deck: Session 26 Deployment Strategies & Rollback (T20, T20-B).
 */

type Item = { icon: Ico3DName; label?: string }
type Store = { mark: string; label: string; row?: number }

const W = 566
const H = 380
const SX = 55 // source tile centre
const BUS = 101 // the fan's vertical bus
const RX = 120 // row panels
const RW = 326
const TX = 160 // target tile centre
const CX = 232 // config card
const CW = 118
const CH = 66
/** the card centred between the target tile and the row's right padding while no runtime slot is shown */
const CX_SOLO = Math.round((TX + 42 + RX + RW - 20) / 2 - CW / 2)
const UX = 394 // runtime slot centre (its tag keeps 20 px to the row's right edge)
const STX = 508 // store column centre
const SBUS = 465 // the stores' bus
const STORE_Y = [118, 262]

const rowTops = (n: number) => {
  const rh = (H - 40 - (n - 1) * 14) / n
  return { rh, tops: Array.from({ length: n }, (_, k) => 20 + k * (rh + 14)) }
}
const centres = (n: number) => {
  const { rh, tops } = rowTops(n)
  return tops.map((t) => t + rh / 2)
}

/* wires, computed once per target count (2-4) so their flow-dot keyframes exist at module level */
const K = keyframes('igfan')
const GEO: Record<number, { fan: Pt[][]; store: Pt[][]; store2: Pt[]; ev: Pt[][]; rides: { fan: string[]; store: string[]; ev: string[]; store2: string } }> = {}
for (const n of [2, 3, 4]) {
  const cy = centres(n)
  const fan: Pt[][] = cy.map((y) => (Math.abs(y - H / 2) < 1 ? [[SX + 28, y], [RX, y]] : [[SX + 28, H / 2], [BUS, H / 2], [BUS, y], [RX, y]]))
  const store: Pt[][] = cy.map((y) => (Math.abs(y - STORE_Y[0]) < 1 ? [[STX - 26, y], [RX + RW, y]] : [[STX - 26, STORE_Y[0]], [SBUS, STORE_Y[0]], [SBUS, y], [RX + RW, y]]))
  const store2: Pt[] = [[STX - 26, STORE_Y[1]], [SBUS + 5, STORE_Y[1]]]
  const ev: Pt[][] = cy.map((y) => [[CX + CW + 2, y - 11], [UX - 22, y - 11]])
  GEO[n] = {
    fan, store, store2, ev,
    rides: {
      fan: fan.map((pts, k) => K.ride(`f${n}${k}`, pts, 0.2 + k * 0.5, 1.6 + k * 0.5, 3.6)),
      store: store.map((pts, k) => K.ride(`s${n}${k}`, pts, 0.1 + k * 0.45, 1.4 + k * 0.45, 3.2)),
      ev: ev.map((_, k) => K.ride(`e${n}${k}`, ev[k], 0.3 + k * 0.3, 1.1 + k * 0.3, 2.4)),
      store2: K.ride(`t${n}`, store2, 0.2, 0.9, 2.6),
    },
  }
}

/* blurred value widths, varied per target and row so no two cards look alike (no value is ever written) */
const PILL = [[62, 46, 68], [52, 66, 44], [68, 54, 60], [48, 64, 66]]

function Pill({ w, locked }: { w: number; locked: boolean }) {
  const instant = useInstant()
  return (
    <span style={{ position: 'relative', display: 'block', width: w, height: 12 }}>
      <span style={{ position: 'absolute', inset: 0, borderRadius: 6, background: locked ? 'linear-gradient(90deg, #6F8FD6, #9DB4E8)' : 'linear-gradient(90deg, #9DB4E8, #C9D7F4)', filter: 'blur(1.6px)', transition: instant ? 'none' : `background 420ms ${EASE}` }} />
    </span>
  )
}

/** `form: 'columns'` → the top-down image fan (`image-fan.tsx`); otherwise the Session 26 rows */
export function Fanout(p: P) {
  return p.form === 'columns' ? <ImageFan {...p} /> : <FanoutRows {...p} />
}

function FanoutRows(p: P) {
  const { lit, held, step } = useIg(p)
  const instant = useInstant()
  const source = (p.source ?? { icon: 'package', label: 'Artifact' }) as Item
  const targets = ((p.targets ?? []) as Item[]).slice(0, 4)
  const rows = (p.rows ?? []) as Item[]
  const store = p.store as Store | undefined
  const store2 = p.store2 as Store | undefined
  const startup = p.startup as Item | undefined
  const base = (p.base ?? []) as string[]
  const adds = (p.adds ?? []) as string[]
  const n = Math.max(2, targets.length)
  const g = GEO[n]
  const { rh, tops } = rowTops(n)
  const cy = centres(n)
  /** a part is built when it is in `base` or its press has happened */
  const on = (part: string) => base.includes(part) || (adds.indexOf(part) >= 0 && step >= adds.indexOf(part) + 1)
  const isLit = (part: string) => adds.indexOf(part) >= 0 && adds.indexOf(part) === lit
  const live = !held

  const cardShadow = (l: boolean): CSSProperties => ({
    boxShadow: l ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : 'inset 0 0 0 1.5px #D3DEF6, 0 8px 16px -12px rgba(31,64,140,0.4)',
    transition: instant ? 'none' : `box-shadow 420ms ${EASE}, opacity 520ms ${EASE}, transform 520ms ${EASE}, left 520ms ${EASE}`,
  })

  return (
    <Frame w={W} h={H}>
      {/* the source and its fan */}
      <Node x={SX} y={H / 2} icon={ic(source.icon)} label={source.label} size={52} w={80} loop="bob" />
      {g.fan.map((pts, k) => <Wire key={`f${k}`} pts={pts} delay={200 + k * 130} />)}
      {live && g.rides.fan.map((c, k) => <Token key={`tf${k}`} cls={c} size={9} />)}

      {/* one row per target */}
      {targets.map((t, k) => {
        const top = tops[k]
        const y = cy[k]
        const rowsOn = on('rows')
        const locked = !!store2 && on('store2')
        return (
          <div key={t.label}>
            <Panel x={RX} y={top} w={RW} h={rh} delay={120 + k * 130} />
            <Node x={TX} y={y - 11} icon={ic(t.icon)} label={t.label} size={40} w={84} loop="bob" d={k * 0.5} z={5} />
            {/* the config card: the rows, values blurred */}
            <div style={{ position: 'absolute', left: startup && on('startup') ? CX : CX_SOLO, top: y - CH / 2, width: CW, height: CH, borderRadius: 12, background: 'linear-gradient(180deg, #F7FAFF 0%, #EAF1FF 100%)', zIndex: 4, opacity: rowsOn ? 1 : 0, transform: rowsOn ? 'none' : 'translateY(6px)', ...cardShadow(isLit('rows')) }}>
              {rows.slice(0, 3).map((r, i) => {
                const lockRow = locked && store2?.row === i
                return (
                  <div key={i} style={{ position: 'absolute', left: 10, top: 11 + i * 22 - 10, height: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 20, height: 20, display: 'grid', placeItems: 'center' }}>
                      <Ico3D name={ic(r.icon)} size={20} loop="bob" d={k * 0.3 + i * 0.4} badge={lockRow ? 'lock' : undefined} />
                    </span>
                    <Pill w={PILL[k % 4][i % 3]} locked={lockRow} />
                  </div>
                )
              })}
            </div>
            {/* the runtime that boots and takes the values in */}
            {startup && (
              <>
                <Node x={UX} y={y - 11} icon={ic(startup.icon)} label={startup.label} tagSize={13} size={40} w={84} loop="pulse" d={k * 0.4} on={on('startup')} lit={isLit('startup')} z={5}>
                  {live && on('startup') && <span aria-hidden className={loopCls('ripple')} style={{ position: 'absolute', inset: -6, borderRadius: 16, boxShadow: `0 0 0 2px ${colors.brand}55`, ...loopVars(k * 0.5, 2.4) }} />}
                </Node>
                {on('startup') && on('rows') && <div style={{ position: 'absolute', left: 0, top: 0, zIndex: 5 }}><Wire pts={g.ev[k]} head={7} width={2} delay={300 + k * 130} /></div>}
                {live && on('startup') && <Token cls={g.rides.ev[k]} size={8} tone={colors.brandDark} />}
              </>
            )}
          </div>
        )
      })}

      {/* the stores: one bus into every row */}
      {store && (
        <>
          <StoreTile x={STX} y={STORE_Y[0]} s={store} on={on('store')} lit={isLit('store')} />
          {g.store.map((pts, k) => <Wire key={`s${k}`} pts={pts} on={on('store')} lit={isLit('store')} delay={300 + k * 130} />)}
          {live && on('store') && g.rides.store.map((c, k) => <Token key={`ts${k}`} cls={c} size={9} tone={isLit('store') ? ORANGE : colors.brand} />)}
        </>
      )}
      {store2 && (
        <>
          <StoreTile x={STX} y={STORE_Y[1]} s={store2} on={on('store2')} lit={isLit('store2')} />
          <Wire pts={g.store2} on={on('store2')} lit={isLit('store2')} head={0} delay={300} />
          {on('store2') && <span aria-hidden style={{ position: 'absolute', left: SBUS - 5, top: STORE_Y[1] - 5, width: 10, height: 10, borderRadius: 99, background: isLit('store2') ? ORANGE : colors.brand, boxShadow: '0 0 0 3px #FFFFFF', zIndex: 2 }} />}
          {/* the bus reaches down to the second store's junction */}
          {on('store2') && Math.max(...cy) < STORE_Y[1] && <Wire pts={[[SBUS, Math.max(...cy)], [SBUS, STORE_Y[1]]]} head={0} lit={isLit('store2')} />}
          {live && on('store2') && <Token cls={g.rides.store2} size={9} tone={isLit('store2') ? ORANGE : colors.brand} />}
        </>
      )}
    </Frame>
  )
}

function StoreTile({ x, y, s, on, lit }: { x: number; y: number; s: Store; on: boolean; lit: boolean }) {
  const lines = s.label.split(' ')
  return (
    <Node x={x} y={y} mark={s.mark} size={48} w={96} on={on} lit={lit}>
      <span style={{ position: 'absolute', top: 54, left: -24, width: 96, ...tag(13), whiteSpace: 'pre-line', lineHeight: 1.2 }}>{lines.length > 1 ? `${lines.slice(0, -1).join(' ')}\n${lines[lines.length - 1]}` : s.label}</span>
    </Node>
  )
}

export const css = K.css()
