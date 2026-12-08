import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, ORANGE, Show, Token, Wire, body, heading, keyframes, loopCls, loopVars, type Pt } from '../figkit'
import { box, useIg, type P } from './common'
import { MW, MiniTwin } from './twin-cloud'

/**
 * ig-mirror · TWO-WAY COMPARISON ON A SPINE (original). Two answer columns face each other like the pages of an open book;
 * the spine between them carries the aspects being compared, one tile per aspect, under a Vs medallion, and each side's
 * answer sits on the same row as its aspect, so a row reads straight across: left answer, aspect, right answer. Each
 * side's head holds its name and a small picture of it (`MiniTwin` from twin-cloud: both providers live, or A live and B greyed
 * on standby with a dashed arrow tagged `sides[1].arrow`).
 *
 * First deck: Session 27 Multi-Cloud Deployment (T14, active-active against active-passive). Canvas: the lead
 * layout's figure box, `w` x `h` (1110 x figH; drawn for 1110 x 340, the most a two-line lead leaves above the
 * safe bottom).
 *
 * Props (all the words are the slide's):
 *   sides      [{ label }, { label, arrow? }]   the two panel heads; `arrow` tags the standby side's dashed arrow
 *   rows       [{ aspect, icon, cells: [left, right] }]   one per press (2-5); the lit point lights rows[lit]: its spine
 *              tile, its two answers and the two arms between them
 *   providers  [labelA, labelB]                 the small drawings' tags (Provider A / Provider B)
 *   router     { icon, label }                  the small drawings' router (globe / DNS)
 *   modes      ['both', 'standby']              which small picture each side shows (default as written)
 *   vs         the medallion's word (default Vs, the slide title's own word; '' for none)
 * Held frames: every row built, nothing lit, nothing moving.
 */

const ic = (v: unknown, d: Ico3DName) => (v ? String(v).replace(/^i3d:/, '') : d) as Ico3DName
type Row = { aspect: string; icon?: string; cells: [string, string] }

const PAD = 20
const PILL_W = 188
const CW = 400 // each side's answer column
const HEAD = 114 // the heads: the side's name, then its small drawing
const GAP = 8
const VS = 56 // the Vs medallion at the top of the spine
const K = keyframes('igmr')
/* every canvas size the decks use is registered at module level, so the arms' flow-dot keyframes exist before the first render */
const geo = (W: number, H: number, n: number) => {
  const arm = (W - 2 * PAD - 2 * CW - PILL_W) / 2
  const RX = W - PAD - CW
  const top = PAD + HEAD
  const rh = (H - PAD - top - (n - 1) * GAP) / n
  const cy = Array.from({ length: n }, (_, k) => top + k * (rh + GAP) + rh / 2)
  return { arm, RX, rh, cy, sx: W / 2 }
}
const rideCache: Record<string, [string, string]> = {}
function rides(y: number, sx: number, arm: number) {
  const key = `${Math.round(y)}-${Math.round(sx)}-${Math.round(arm)}`
  if (!rideCache[key]) {
    const l: Pt[] = [[sx - PILL_W / 2, y], [sx - PILL_W / 2 - arm, y]]
    const r: Pt[] = [[sx + PILL_W / 2, y], [sx + PILL_W / 2 + arm, y]]
    rideCache[key] = [K.ride(`l${key}`, l, 0.1, 0.9, 1.8), K.ride(`r${key}`, r, 0.1, 0.9, 1.8)]
  }
  return rideCache[key]
}
for (let H = 320; H <= 460; H += 2) for (const n of [2, 3, 4, 5]) { const g = geo(1110, H, n); g.cy.forEach((y) => rides(y, g.sx, g.arm)) }

export function Mirror(p: P) {
  const { step, lit, held } = useIg(p)
  const instant = useInstant()
  const W = Number(p.w ?? 1110)
  const H = Number(p.h ?? 340)
  const sides = (p.sides as { label: string; arrow?: string }[]) ?? []
  const rows = ((p.rows ?? []) as Row[]).slice(0, 5)
  const n = Math.max(1, rows.length)
  const { arm, RX, rh, cy, sx } = geo(W, H, n)
  const providers = ((p.providers as string[]) ?? ['Provider A', 'Provider B']) as [string, string]
  const r0 = (p.router ?? {}) as { icon?: string; label?: string }
  const router = { icon: ic(r0.icon, 'globe'), label: r0.label ?? 'DNS' }
  const modes = (p.modes as ('both' | 'standby')[]) ?? ['both', 'standby']
  const vs = p.vs === undefined ? 'Vs' : String(p.vs)
  const tr = instant ? 'none' : `box-shadow 420ms ${EASE}, background 420ms ${EASE}, color 420ms ${EASE}`

  const head = (k: 0 | 1) => {
    const x = k === 0 ? PAD : RX
    return (
      <div key={`h${k}`}>
        <span style={{ ...box(x, PAD, CW, 26), ...heading(20, colors.brandDeep), textAlign: 'center' }}>{sides[k]?.label}</span>
        <MiniTwin x={x + (CW - MW) / 2} y={PAD + 36} mode={modes[k] ?? 'both'} labels={providers} router={router} arrow={sides[k]?.arrow} />
      </div>
    )
  }
  const my = PAD + 36 + 28 // the small drawings' tile row

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      {head(0)}
      {head(1)}
      {/* the spine: the Vs medallion, a soft track down through the aspect tiles */}
      <span aria-hidden style={{ position: 'absolute', left: sx - 3, width: 6, top: my, height: cy[n - 1] - my, borderRadius: 3, background: '#DCE6FA', zIndex: 1, transformOrigin: '50% 0', transform: `scaleY(${held ? 1 : (cy[Math.max(0, Math.min(n, step) - 1)] - my) / (cy[n - 1] - my) * (step >= 1 ? 1 : 0.4)})`, transition: instant ? 'none' : `transform 520ms ${EASE}` }} />
      {vs && (
        <div style={{ ...box(sx - VS / 2, my - VS / 2, VS, VS), zIndex: 5, borderRadius: 99, display: 'grid', placeItems: 'center', background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)', boxShadow: 'inset 0 0 0 1.5px #D3DEF6, 0 10px 20px -12px rgba(31,64,140,0.5)' }}>
          <span className={held ? undefined : loopCls('halo')} aria-hidden style={{ position: 'absolute', inset: -6, borderRadius: 99, background: `radial-gradient(closest-side, ${colors.brand}30, ${colors.brand}00)`, ...loopVars(0, 3.6) }} />
          <span style={{ ...heading(20, colors.brand), position: 'relative' }}>{vs}</span>
        </div>
      )}
      {rows.map((r, k) => {
        const on = held || step >= k + 1
        const hot = lit === k
        const y = cy[k]
        const [rl, rr] = rides(y, sx, arm)
        const cell = (s: 0 | 1) => (
          <Show key={`c${s}`} on={on} delay={s * 130} style={{ position: 'absolute', left: s === 0 ? PAD : RX, top: y - rh / 2, width: CW, height: rh, zIndex: 4 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 12, display: 'grid', placeItems: 'center', padding: '0 18px', background: hot ? '#FFFFFF' : 'linear-gradient(180deg, #F7FAFF 0%, #EDF3FF 100%)', boxShadow: hot ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -14px rgba(255,138,61,0.7)` : 'inset 0 0 0 1.5px #D9E4F8', transition: tr }}>
              <span style={{ ...body(17), textAlign: 'center', whiteSpace: 'nowrap' }}>{r.cells[s]}</span>
            </div>
          </Show>
        )
        return (
          <div key={k}>
            {cell(0)}
            {cell(1)}
            <Wire pts={[[sx - PILL_W / 2, y], [sx - PILL_W / 2 - arm, y]]} head={0} width={2.4} on={on} lit={hot} delay={260} />
            <Wire pts={[[sx + PILL_W / 2, y], [sx + PILL_W / 2 + arm, y]]} head={0} width={2.4} on={on} lit={hot} delay={260} />
            {!held && on && <Token cls={rl} size={8} tone={hot ? ORANGE : colors.brand} />}
            {!held && on && <Token cls={rr} size={8} tone={hot ? ORANGE : colors.brand} />}
            <Show on={on} style={{ position: 'absolute', left: sx - PILL_W / 2, top: y - rh / 2, width: PILL_W, height: rh, zIndex: 5 }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)', boxShadow: hot ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : 'inset 0 0 0 1.5px #D3DEF6, 0 10px 20px -12px rgba(31,64,140,0.5)', transition: tr }}>
                <Ico3D name={ic(r.icon, 'gear')} size={30} loop="bob" d={k * 0.45} />
                <span style={{ ...heading(17, hot ? colors.accentDark : colors.brandDeep), whiteSpace: 'nowrap', textTransform: 'capitalize', transition: tr }}>{r.aspect}</span>
              </div>
            </Show>
          </div>
        )
      })}
    </div>
  )
}

export const css = K.css()
