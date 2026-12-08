import { colors } from '@/design/tokens'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, ORANGE, Show, Token, Wire, keyframes, tag, useHeld, type Pt } from '../figkit'
import { box, src, useIg, type P } from './common'

/**
 * ig-fan-rows · PARALLEL ITEMS, EACH ONE TO MANY: one row per point, each row the same three-way rake from one
 * source tile (two icons or marks, each with its word beside it, on one wide white plinth) into three generic clouds
 * in a line (light, mid, deep): the near one straight on, the middle one over the top, the far one underneath, so no
 * branch crosses a cloud and a row is only ~50 px tall (the points beside it sit ~80 px apart).
 * The repeated identical rake is the message: whatever the cloud, the same artifact lands there unchanged.
 *
 * Canvas 566 x 380 (a points frame with pointsW 520). Each row sits on its own axis `rowY[k]` (the tile centre and the
 * trunk), set in props to the vertical centre of the k-th point on the left, measured on a screenshot, so the eye runs
 * straight from a point into its row. Row k is built by press k + 1; the lit row (the slide's lit point, `litAt`)
 * rings its tile, turns its branches orange and sends its dots orange along all three (built rows' dots ride blue).
 *
 * Props (the tags are the slide's words, product names or one TR word each):
 *   rows    [{ items: [{ icon?: 'i3d:<name>', mark?: 'img:images/<file>', label }] (1-2) }]  one per point, in order
 *   rowY    [number]  the axis of each row in canvas px (default: three rows spread evenly)
 *   clouds  [icon, icon, icon]  the three generic clouds, default i3d:cloud-sky, i3d:cloud, i3d:cloud-navy
 *   head    one tag over the clouds' column naming them (the TR's words, e.g. Any Provider)
 *   an item's `label` may be left out for a mark that is itself a wordmark (gRPC), then `w` sets the mark's width
 * Held frames: every row built, nothing lit, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T11).
 */

type Item = { icon?: string; mark?: string; label?: string; w?: number }
type Row = { items: Item[] }

const W = 566
const H = 380
const SRC_L = 20 // the source tile's left edge
const SRC_W = 252
const SRC_H = 52
const FORK = 318 // where the trunk splits
const CX = [386, 454, 522] // the three clouds, on the row's axis
const CT = 36 // cloud tile size
const RISE = 28 // the over / under branches' offset from the axis

const ic = (v?: string) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName
const DEFAULT_Y = [70, 190, 310]

/* the fork for a row whose axis is y: a rake. The near cloud straight on, the middle one over the top into its top
   edge, the far one underneath into its bottom edge, so no branch crosses a cloud and the row stays 50 px tall */
const branches = (y: number): Pt[][] => [
  [[SRC_L + SRC_W, y], [CX[0] - CT / 2, y]],
  [[SRC_L + SRC_W, y], [FORK, y], [FORK, y - RISE], [CX[1], y - RISE], [CX[1], y - CT / 2]],
  [[SRC_L + SRC_W, y], [FORK, y], [FORK, y + RISE], [CX[2], y + RISE], [CX[2], y + CT / 2]],
]

/* the flow dots ride the fork of an axis at y = 0; each row's dots sit in a box moved down to its axis */
const K = keyframes('igfr')
const RIDES = branches(0).map((pts, i) => K.ride(`b${i}`, pts, 0.15 + i * 0.12, 1.35 + i * 0.12, 2.6))

export function FanRows(p: P) {
  const { lit, s } = useIg(p)
  const held = useHeld()
  const rows = ((p.rows ?? []) as Row[]).slice(0, 4)
  const ys = (p.rowY as number[]) ?? DEFAULT_Y
  const clouds = ((p.clouds as string[]) ?? ['i3d:cloud-sky', 'i3d:cloud', 'i3d:cloud-navy']).map(ic)
  const head = p.head as string | undefined

  return (
    <Frame w={W} h={H}>
      {/* one tag naming the three clouds, over their column */}
      {head && <Show on={s(1)} delay={520} style={{ ...box(CX[0] - 30, (ys[0] ?? DEFAULT_Y[0]) - RISE - 44, CX[2] - CX[0] + 60, 20), ...tag(15) }}>{head}</Show>}
      {rows.map((r, k) => {
        const y = ys[k] ?? DEFAULT_Y[k]
        const on = s(k + 1)
        const isLit = lit === k
        const tone = isLit ? ORANGE : colors.brand
        return (
          <div key={k}>
            {/* the source: one wide white plinth, each icon or mark with its word beside it */}
            <Show on={on} style={{ ...box(SRC_L, y - SRC_H / 2, SRC_W, SRC_H), zIndex: 4 }}>
              {!held && <span aria-hidden className="fk fk-halo" style={{ position: 'absolute', inset: -5, borderRadius: 20, background: `radial-gradient(closest-side, ${colors.brand}22, ${colors.brand}00)`, ['--fk-d' as string]: `${-k * 0.8}s` }} />}
              <span
                data-fk="tile"
                style={{
                  position: 'absolute', inset: 0, borderRadius: 15, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)',
                  boxShadow: isLit ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : 'inset 0 0 0 1.5px #D3DEF6, 0 10px 20px -12px rgba(31,64,140,0.5)',
                  transition: `box-shadow 420ms ${EASE}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-evenly',
                }}
              >
                {r.items.slice(0, 2).map((it, i) => (
                  <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ width: Math.max(32, it.w ?? 0), height: 32, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      {it.mark ? (
                        <img src={src(it.mark)} alt="" aria-hidden draggable={false} style={{ width: it.w ?? 30, height: 30, objectFit: 'contain', display: 'block' }} />
                      ) : (
                        <Ico3D name={ic(it.icon)} size={32} loop="bob" d={k * 0.5 + i * 0.3} />
                      )}
                    </span>
                    {it.label && <span style={{ ...tag(15) }}>{it.label}</span>}
                  </span>
                ))}
              </span>
            </Show>

            {/* the rake: three branches, one per cloud */}
            {branches(y).map((pts, i) => (
              <Wire key={i} pts={pts} on={on} lit={isLit} head={9} width={2.4} delay={240 + i * 130} />
            ))}
            {on && !held && (
              <div style={{ position: 'absolute', left: 0, top: y, width: 0, height: 0, zIndex: 5 }}>
                {RIDES.map((c) => <Token key={`${c}${isLit}`} cls={c} size={isLit ? 10 : 8} tone={tone} />)}
              </div>
            )}

            {/* the three generic clouds, light / mid / deep */}
            {CX.map((cx, i) => (
              <Show key={i} on={on} delay={520 + i * 130} style={{ ...box(cx - CT / 2, y - CT / 2, CT, CT), zIndex: 4 }}>
                <span data-fk="tile" style={{ display: 'grid', placeItems: 'center', width: CT, height: CT, borderRadius: 10, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)', boxShadow: 'inset 0 0 0 1.5px #D3DEF6, 0 8px 16px -10px rgba(31,64,140,0.5)' }}>
                  <Ico3D name={clouds[i]} size={30} loop="bob" d={k * 0.4 + i * 0.5} />
                </span>
              </Show>
            ))}
          </div>
        )
      })}
    </Frame>
  )
}

export const css = K.css()
