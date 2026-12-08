import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, ORANGE, Plinth, Show, TILE_BG, TILE_RIM, Token, Wire, keyframes, loopCls, loopVars, tag, useHeld, type Pt } from '../figkit'
import { Node, box, src, useIg, type P } from './common'

/**
 * ig-image-fan · HUB AND SPOKES, TOP DOWN: one artifact at the top fanning down an orthogonal bus into three
 * platform columns, each column holding its platform's tile (one or two official marks), an optional settings tray
 * and its own store (registry) tile under it. Optional side inputs join the bus at its corners: one that rides
 * to every column (`rider`, e.g. a Kubernetes manifest) and one that only one column accepts (`local`, e.g. an AWS-only
 * ECS task definition): it reaches its column and a dashed orange path from there stops before the next column.
 * Built for the image → clusters fan because extending `ig-fanout` (left-to-right rows with config cards) would have
 * bent it out of shape; `ig-fanout` is unchanged.
 *
 * Canvas 566 x 380 (a points frame with pointsW 520). Columns centred at x 100 / 283 / 466; the source at (283, 44),
 * the bus at y 100, the platform tiles at y 152, the settings tray at y 228, the store tiles at y 310.
 *
 * Props (all words are tags: product names or one TR word; marks are `img:images/…`, icons `i3d:<name>`):
 *   source    { icon, label }                     the artifact (container / Image); its tag sits to its right
 *   columns   [{ marks: [img, img?], label, store: { mark, label }, tint }] (3)  platform tiles; `tint` = the column's
 *                                                 settings-tray colour (each provider its own)
 *   rider     { mark | icon, label }              joins the bus at the right corner, rides to every column
 *   local     { icon | mark, label, col }         joins at the left corner, reaches column `col` (0) only, then a
 *                                                 dashed orange path from that column stops at a stop mark
 *   settings  { icons: [4 icons], label }         the tray under each platform tile, one tag under each tray
 *   base      part names built from the start     parts: 'fan' | 'store' | 'rider' | 'local' | 'settings' ('local'
 *             optional: listed, the local file and its stop arrive on their own press, else with the rider)
 *   adds      part names, one per press; the lit item i (the slide's lit point) lights adds[i]
 * Parts: fan (the platforms and the bus, the source rides it), store (the store tiles), rider (rider + local and their
 * paths), settings (the trays). Loop: the source rides the bus into every column (plus the rider and the local file
 * once built); every icon a micro-loop; held frames: everything in base + adds built, nothing lit, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T07, T07-B).
 */

type Mark = { icon?: string; mark?: string; label: string }
type Col = { marks: string[]; label: string; store?: Mark; tint?: string }

const W = 566
const H = 380
const COLS = [100, 283, 466]
const SX = 283
const SY = 44
const SRC = 58
const BUS = 100
const CL = 48 // platform tile height
const CY = 152 // platform tile centre
const CTOP = CY - CL / 2 // 128: the fan wires' tips
const TRAY_Y = 228
const TRAY_H = 38
const TILE = 28
const STORE_Y = 310
const STORE = 42
const RIDER_X = 512 // the rider and the local file sit outside the outer columns, joining the bus corners
const LOCAL_X = 54
const SIDE = 44
const STOP_X = 206

const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName
const platW = (n: number) => (n > 1 ? 92 : CL)

/* the source's fan: down to the bus, along it, down into each platform tile's top edge */
const FAN: Pt[][] = COLS.map((x) => (x === SX ? [[SX, SY + SRC / 2], [SX, CTOP]] : [[SX, SY + SRC / 2], [SX, BUS], [x, BUS], [x, CTOP]]))
/* the rider: from its left edge into the bus's right corner, then the same drops */
const RIDE: Pt[][] = [
  [[RIDER_X - SIDE / 2, SY], [COLS[2], SY], [COLS[2], BUS], [COLS[0], BUS], [COLS[0], CTOP]],
  [[RIDER_X - SIDE / 2, SY], [COLS[2], SY], [COLS[2], BUS], [COLS[1], BUS], [COLS[1], CTOP]],
  [[RIDER_X - SIDE / 2, SY], [COLS[2], SY], [COLS[2], CTOP]],
]
/* the local file: from its right edge into the bus's left corner and down into its own column only */
const LOCAL: Pt[] = [[LOCAL_X + SIDE / 2, SY], [COLS[0], SY], [COLS[0], CTOP]]
/* its refused way on: from the right edge of its column's platform tile, dashed, to the stop mark */
const STOP: Pt[] = [[COLS[0] + 92 / 2, CY], [STOP_X - 16, CY]]

const K = keyframes('igif')
const R_FAN = FAN.map((pts, k) => K.ride(`f${k}`, pts, 0.1 + k * 0.35, 1.3 + k * 0.35, 3.2))
const R_RIDE = RIDE.map((pts, k) => K.ride(`r${k}`, pts, 1.6 + k * 0.3, 3.1 + k * 0.3, 4.2))
const R_LOCAL = K.ride('l', LOCAL, 0.4, 1.4, 4.2)
const R_STOP = K.ride('s', STOP, 1.6, 2.5, 4.2, 0.9)

export function ImageFan(p: P) {
  const { lit, step } = useIg(p)
  const held = useHeld()
  const instant = useInstant()
  const source = (p.source ?? { icon: 'container', label: 'Image' }) as Mark
  const cols = ((p.columns ?? []) as Col[]).slice(0, 3)
  const rider = p.rider as Mark | undefined
  const local = p.local as (Mark & { col?: number }) | undefined
  const settings = p.settings as { icons: string[]; label?: string } | undefined
  const base = (p.base ?? []) as string[]
  const adds = (p.adds ?? []) as string[]
  const on = (part: string) => base.includes(part) || (adds.indexOf(part) >= 0 && step >= adds.indexOf(part) + 1)
  const isLit = (part: string) => adds.indexOf(part) >= 0 && adds.indexOf(part) === lit
  /** the local file is its own part (`local`) when the slide lists one, else it arrives with the rider */
  const LP = base.includes('local') || adds.includes('local') ? 'local' : 'rider'
  const live = !held

  const ring = (l: boolean): CSSProperties => ({
    boxShadow: l ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : TILE_RIM,
    transition: instant ? 'none' : `box-shadow 420ms ${EASE}`,
  })

  return (
    <Frame w={W} h={H}>
      {/* the source, its tag to its right so the fan leaves from under the tile */}
      <Node x={SX} y={SY} icon={ic(source.icon)} size={SRC} w={SRC} lit={isLit('fan')} loop="bob" z={5} />
      <span style={{ ...box(SX + SRC / 2 + 10, SY - 10, 120, 20), ...tag(15), textAlign: 'left' }}>{source.label}</span>

      {/* the fan */}
      {FAN.map((pts, k) => <Wire key={`f${k}`} pts={pts} on={on('fan')} lit={isLit('fan')} delay={k * 130} />)}
      {live && on('fan') && R_FAN.map((c) => <Token key={`${c}${isLit('fan')}`} cls={c} size={11} square tone={isLit('fan') ? ORANGE : colors.brand} />)}

      {/* the rider joins the bus's right corner and reaches every column */}
      {rider && (
        <>
          <Node x={RIDER_X} y={SY} mark={rider.mark} icon={rider.icon ? ic(rider.icon) : undefined} label={rider.label} size={SIDE} w={92} on={on('rider')} lit={isLit('rider')} z={5} />
          {RIDE.map((pts, k) => <Wire key={`r${k}`} pts={pts} on={on('rider')} lit={isLit('rider')} head={k === 2 ? 10 : 0} width={2.6} delay={200 + k * 130} />)}
          {live && on('rider') && R_RIDE.map((c) => <Token key={`${c}${isLit('rider')}`} cls={c} size={9} tone={isLit('rider') ? ORANGE : colors.brandDark} />)}
        </>
      )}

      {/* the local file joins the bus's left corner, reaches its own column only, and stops on the way to the next */}
      {local && (
        <>
          <Node x={LOCAL_X} y={SY} mark={local.mark} icon={local.icon ? ic(local.icon) : undefined} size={SIDE} w={SIDE} on={on(LP)} lit={isLit(LP)} z={5} />
          <Show on={on(LP)} style={{ ...box(LOCAL_X - 34, SY + SIDE / 2 + 6, 68, 36), zIndex: 4 }}>
            <span style={{ ...tag(13), display: 'block', whiteSpace: 'pre-line', lineHeight: 1.15 }}>{local.label.replace(' ', '\n')}</span>
          </Show>
          <Wire pts={LOCAL} on={on(LP)} lit={isLit(LP)} head={0} delay={200} />
          <Wire pts={STOP} on={on(LP)} color={ORANGE} dash="5 5" head={0} width={2.4} delay={500} />
          <Show on={on(LP)} delay={600} style={{ ...box(STOP_X - 13, CY - 13, 26, 26), zIndex: 5 }}>
            <Ico3D name="stop" size={26} loop="pulse" t={2.4} />
          </Show>
          {live && on(LP) && <Token cls={R_LOCAL} size={9} tone={isLit(LP) ? ORANGE : colors.brandDark} />}
          {live && on(LP) && <Token cls={R_STOP} size={9} tone={ORANGE} />}
        </>
      )}

      {/* the columns */}
      {cols.map((c, k) => {
        const x = COLS[k]
        const pw = platW(c.marks.length)
        return (
          <div key={k}>
            {/* the platform tile: its official mark(s) on one white tile */}
            <Show on={on('fan')} delay={300 + k * 130} style={{ ...box(x - pw / 2, CY - CL / 2, pw, CL), zIndex: 4 }}>
              <span aria-hidden className={loopCls('halo')} style={{ position: 'absolute', inset: -5, borderRadius: 18, background: `radial-gradient(closest-side, ${colors.brand}30, ${colors.brand}00)`, ...loopVars(k * 0.7, 3.6) }} />
              <span data-fk="tile" style={{ position: 'absolute', inset: 0, borderRadius: 13, background: TILE_BG, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, ...ring(false) }}>
                {c.marks.slice(0, 2).map((m) => <img key={m} src={src(m)} alt="" aria-hidden draggable={false} style={{ width: 33, height: 33, objectFit: 'contain', display: 'block' }} />)}
              </span>
            </Show>
            <Show on={on('fan')} delay={300 + k * 130} style={{ ...box(x - 70, CY + CL / 2 + 6, 140, 18), ...tag(15) }}>{c.label}</Show>

            {/* the settings tray: this platform's own settings, in its own tint */}
            {settings && (
              <>
                <Show on={on('settings')} delay={k * 130} style={{ ...box(x - 71, TRAY_Y - TRAY_H / 2, 142, TRAY_H), zIndex: 4 }}>
                  <span style={{ position: 'absolute', inset: 0, borderRadius: 12, background: c.tint ?? colors.surface2, boxShadow: isLit('settings') ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : 'inset 0 0 0 1.5px #C4D4F4', transition: instant ? 'none' : `box-shadow 420ms ${EASE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    {settings.icons.slice(0, 4).map((n, i) => (
                      <Plinth key={i} size={TILE}><Ico3D name={ic(n)} size={22} loop="bob" d={k * 0.5 + i * 0.35} /></Plinth>
                    ))}
                  </span>
                </Show>
                {settings.label && <Show on={on('settings')} delay={k * 130} style={{ ...box(x - 70, TRAY_Y + TRAY_H / 2 + 5, 140, 18), ...tag(14) }}>{settings.label}</Show>}
              </>
            )}

            {/* the platform's own store */}
            {c.store && (
              <Node x={x} y={STORE_Y} mark={c.store.mark} label={c.store.label} size={STORE} w={140} tagSize={14} on={on('store')} lit={isLit('store')} delay={k * 130} />
            )}
          </div>
        )
      })}
    </Frame>
  )
}

export const css = K.css()
