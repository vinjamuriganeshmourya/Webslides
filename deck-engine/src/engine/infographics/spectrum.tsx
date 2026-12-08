import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, ORANGE, Plinth, Show, body, heading } from '../figkit'
import { box, useIg, type P } from './common'

/**
 * ig-spectrum · QUANTITY ON ONE AXIS. One long meter bar from a low end to a high end (light blue segments deepening
 * along the bar, the last few warming to gold: the meaning "higher risk"), each end carrying its label and its icons;
 * under it, the criteria the position is judged by, as tracks of the SAME length aligned to the bar (the shape library's
 * `drafts/progress-tracks-4`: a rounded rail, a fill, a knob in the fill's end). The lit track's knob sweeps from the
 * low end to the high end and back (a loop on transform only); the lit orange stays for the lit track.
 *
 * Canvas: the slide's figure box (`w` x `h`; a full-width `lead` frame: 1110 x figH, about 360 under a two-line lead).
 *
 * Props (all the words and icons are the slide's):
 *   ends    [{ label, icons }, { label, icons }]   the low end and the high end (icons `i3d:<name>`, 1-2 each)
 *   items   [{ head, text, icon }] (2-5)           the criteria, one per press; the lit point lights items[lit]
 *   segs    meter segments (default 20), `warm` how many of the last ones are gold (default 4)
 *   rowH    one criterion row's height (default 50), `gap` between rows (default 8)
 * Held frames: everything built, nothing lit, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T10).
 */

type End = { label: string; icons?: string[] }
type Item = { head: string; text: string; icon?: string }
const ic = (v: unknown) => String(v ?? 'doc').replace(/^i3d:/, '') as Ico3DName

/* the meter's colours: tints of our blue, then gold at the high end (gold = "important", never the lit orange) */
const RAMP = ['#DCE7FF', '#0146C7']
const GOLD = ['#F7D27A', '#F2B544', '#EBA23A', '#E59433']
const mix = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join(',')})`
}

const RAIL = '#E8F0FF'
/** a track's fill mirrors the meter: the blue ramp, then gold from where the meter's gold segments start */
const fill = (warmFrom: number) => `linear-gradient(90deg, #DCE7FF 0%, #8FB0FE ${Math.round(warmFrom * 0.38)}%, ${colors.brand} ${Math.round(warmFrom * 0.72)}%, ${colors.brandDeep} ${warmFrom - 1}%, ${GOLD[1]} ${warmFrom + 1}%, ${GOLD[3]} 100%)`
const SWEEP_S = 3.6

export const css = `
@keyframes igsp-sweep { 0% { transform: translateX(5%) } 46%, 54% { transform: translateX(100%) } 100% { transform: translateX(5%) } }
.igsp-sweep { animation: igsp-sweep ${SWEEP_S}s cubic-bezier(0.45,0,0.55,1) infinite }
.cc-still .igsp, .deck-thumb .igsp { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igsp { animation: none !important } }
`

export function Spectrum(p: P) {
  const { lit, held, s } = useIg(p)
  const instant = useInstant()
  const W = Number(p.w ?? 1110)
  const H = Number(p.h ?? 360)
  const ends = (p.ends ?? []) as End[]
  const items = ((p.items ?? []) as Item[]).slice(0, 5)
  const segs = Number(p.segs ?? 20)
  const warm = Math.min(GOLD.length, Number(p.warm ?? 4))
  const rowH = Number(p.rowH ?? 50)
  const gap = Number(p.gap ?? 8)

  const ICX = 20 // the criteria icons' column
  const ICW = 44
  const X0 = ICX + ICW + 20 // the bar and the tracks start here
  const X1 = W - 20
  const L = X1 - X0
  const END_Y = 20
  const END_H = 40
  const BAR_Y = END_Y + END_H + 12
  const BAR_H = 22
  const rowsH = items.length * rowH + (items.length - 1) * gap
  /* the rows sit in the space under the bar, centred in what is left above the bottom padding */
  const ROW0 = BAR_Y + BAR_H + Math.max(18, Math.round((H - 20 - (BAR_Y + BAR_H) - rowsH) / 2))
  const RAIL_H = 20
  const segW = (L - (segs - 1) * 4) / segs
  const tr = instant ? 'none' : `opacity 420ms ${EASE}, box-shadow 420ms ${EASE}`

  const endBlock = (e: End | undefined, side: 0 | 1) => {
    if (!e) return null
    const icons = (e.icons ?? []).slice(0, 2)
    const row: CSSProperties = { position: 'absolute', top: END_Y, height: END_H, display: 'flex', alignItems: 'center', gap: 12, flexDirection: side === 0 ? 'row' : 'row-reverse', ...(side === 0 ? { left: X0 } : { right: 20 }) }
    return (
      <div style={row}>
        <div style={{ display: 'flex', gap: 8, flexDirection: side === 0 ? 'row' : 'row-reverse' }}>
          {icons.map((n, i) => (
            <Plinth key={i} size={40}>
              <Ico3D name={ic(n)} size={29} loop="bob" d={side * 0.8 + i * 0.5} />
            </Plinth>
          ))}
        </div>
        <span style={{ ...heading(18, colors.ink), whiteSpace: 'nowrap' }}>{e.label}</span>
      </div>
    )
  }

  return (
    <Frame w={W} h={H}>
      {/* the two ends, over the ends of the meter */}
      {endBlock(ends[0], 0)}
      {endBlock(ends[1], 1)}

      {/* the meter: one long bar of segments, light blue to deep blue, the last ones gold */}
      {Array.from({ length: segs }, (_, i) => {
        const w = i >= segs - warm
        const t = segs - warm > 1 ? i / (segs - warm - 1) : 0
        const bg = w ? GOLD[i - (segs - warm)] : mix(RAMP[0], RAMP[1], t)
        const r = i === 0 ? '11px 4px 4px 11px' : i === segs - 1 ? '4px 11px 11px 4px' : '4px'
        return <span key={i} aria-hidden style={{ ...box(X0 + i * (segW + 4), BAR_Y, segW, BAR_H), borderRadius: r, background: bg, boxShadow: 'inset 0 -3px 0 rgba(0,42,75,0.10), 0 6px 12px -10px rgba(31,64,140,0.6)' }} />
      })}

      {/* the criteria: one track each, the same length as the meter */}
      {items.map((it, k) => {
        const y = ROW0 + k * (rowH + gap)
        const isLit = lit === k
        const on = s(k + 1)
        return (
          <Show key={k} on={on} delay={0} style={{ position: 'absolute', left: 0, top: y, width: W, height: rowH }}>
            <span style={{ ...box(ICX, (rowH - ICW) / 2, ICW, ICW), display: 'grid', placeItems: 'center' }}>
              <Plinth size={ICW} lit={isLit}>
                <Ico3D name={ic(it.icon)} size={32} loop="bob" d={k * 0.5} />
              </Plinth>
            </span>
            <div style={{ ...box(X0, 0, L, 24), display: 'flex', alignItems: 'baseline', gap: 14, whiteSpace: 'nowrap' }}>
              <span style={heading(18, colors.ink)}>{it.head}</span>
              <span style={body(17, colors.ink)}>{it.text}</span>
            </div>
            {/* the track: rail, fill, and a cover that slides off the fill with the knob riding its edge */}
            <div style={{ ...box(X0, rowH - RAIL_H, L, RAIL_H), borderRadius: RAIL_H / 2, overflow: 'hidden', background: fill(Math.round(((segs - warm) / segs) * 100)), boxShadow: isLit ? `0 0 0 2px ${ORANGE}55` : 'none', transition: tr }}>
              <div className={isLit && !held ? 'igsp igsp-sweep' : undefined} style={{ position: 'absolute', inset: 0, background: RAIL, willChange: isLit ? 'transform' : undefined }}>
                <span style={{ position: 'absolute', left: -RAIL_H + 3, top: 3, width: RAIL_H - 6, height: RAIL_H - 6, borderRadius: 99, background: '#FFFFFF', boxShadow: `0 0 0 3px ${ORANGE}`, opacity: isLit ? 1 : 0, transition: tr }} />
              </div>
              {/* unlit: the same scale as a thin line inside the empty rail (no fill implies no value) */}
              <span aria-hidden style={{ position: 'absolute', left: 10, right: 10, top: RAIL_H / 2 - 2, height: 4, borderRadius: 2, background: fill(Math.round(((segs - warm) / segs) * 100)), opacity: isLit ? 0 : 0.7, transition: tr }} />
            </div>
          </Show>
        )
      })}
    </Frame>
  )
}
