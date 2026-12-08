import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName, type Loop } from '../icons3d'
import { EASE, ORANGE, Panel, Plinth, Show, Token, Wire, heading, keyframes, type Pt } from '../figkit'
import { Node, box, useIg, type P } from './common'

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare name */
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

/**
 * ig-launch-loop · SET AT LAUNCH, THEN KEPT (original). A launch tile on the left starts one road; the first items
 * sit on that road as one-time stations, and the road then enters a racetrack loop that never ends, with the last
 * items riding its top and bottom straights and a turning refresh medallion in its middle. For content where some
 * items are done once at the start and the rest run continuously from then on ("from launch onward and keeps it
 * that way"). Built for a full-width `lead` frame: canvas 1110 x `h` (figH, 300-380), >= 20 px from every edge.
 *
 * Props (all the words and icons are the slide's):
 *   items   [{ label, icon }] x 4   press k builds and lights items[k-1]; items 1-2 on the road, 3 on the loop's
 *                                   top straight, 4 on its bottom straight
 *   start   { label, icon }         the launch tile (built from the start)
 *   centre  { label, icon }         the medallion inside the loop (built with item 3)
 * Lit: the slide's lit point (`litAt`, `pointsLoop`) lights its card, one at a time.
 * Loop: a dot runs each road segment in turn, three dots circle the loop once it is closed, icons bob, the
 * medallion turns. Held (`?still`): everything built, nothing lit, nothing moving.
 *
 * First deck: Session 17 Security Practices & Compliance (T03, review 2026-12-08).
 */

type Item = { label: string; icon?: string }

const W = 1110
const CW = 236 // card
const CH = 92
const ST = 64 // launch tile
const SX = 20 + ST / 2 // launch tile centre x
const C1 = 132 // road card 1 left
const C2 = 408 // road card 2 left
const LX = 684 // loop's left apex
const RX = W - 20 // loop's right apex

function geo(h: number) {
  const cy = Math.round(h / 2)
  const R = cy - 20 - CH / 2 // loop radius: the straights pass through the loop cards' centres
  const cxL = LX + R
  const cxR = RX - R
  const mid = Math.round((LX + RX) / 2)
  const road: Pt[][] = [
    [[SX + ST / 2, cy], [C1, cy]],
    [[C1 + CW, cy], [C2, cy]],
    [[C2 + CW, cy], [LX, cy]],
  ]
  // the racetrack, clockwise from the left apex, as a polyline for the riding dots
  const arc = (cx: number, a0: number, a1: number) => {
    const out: Pt[] = []
    for (let k = 0; k <= 12; k++) {
      const a = ((a0 + ((a1 - a0) * k) / 12) * Math.PI) / 180
      out.push([Math.round(cx + R * Math.cos(a)), Math.round(cy + R * Math.sin(a))])
    }
    return out
  }
  const ring: Pt[] = [...arc(cxL, 180, 270), ...arc(cxR, -90, 90), ...arc(cxL, 90, 180)]
  const d = `M ${cxL} ${cy - R} L ${cxR} ${cy - R} A ${R} ${R} 0 0 1 ${cxR} ${cy + R} L ${cxL} ${cy + R} A ${R} ${R} 0 0 1 ${cxL} ${cy - R} Z`
  return { cy, R, cxL, cxR, mid, road, ring, d }
}

const K = keyframes('igll')
const RIDES: Record<number, { road: string[]; ring: string[] }> = {}
function rides(h: number) {
  if (!RIDES[h]) {
    const g = geo(h)
    const road = g.road.map((pts, k) => K.ride(`r${h}${k}`, pts, 0.1 + k * 0.7, 0.6 + k * 0.7, 3.2))
    // three dots a third of the loop apart: each rides the whole ring from a rotated start
    const n = g.ring.length - 1
    const ring = [0, 1, 2].map((j) => {
      const off = Math.round((n * j) / 3)
      const pts = [...g.ring.slice(off, n), ...g.ring.slice(0, off + 1)]
      return K.ride(`l${h}${j}`, pts, 0, 5.8, 6, 1)
    })
    RIDES[h] = { road, ring }
  }
  return RIDES[h]
}
for (const h of [300, 310, 320, 330, 340, 350, 360, 370, 380]) rides(h)

/** a two-word label on two lines, so the cards keep one rhythm (the words are untouched) */
const twoLines = (s: string) => (s.includes(' ') ? s.slice(0, s.lastIndexOf(' ')) + '\n' + s.slice(s.lastIndexOf(' ') + 1) : s)
const LOOPS: Loop[] = ['bob', 'tilt', 'pulse', 'bob']

export function LaunchLoop(p: P) {
  const { lit, held, s } = useIg(p)
  const instant = useInstant()
  const h = Math.max(300, Math.min(380, Math.round(Number(p.h ?? 330) / 10) * 10))
  const g = geo(h)
  const r = rides(h)
  const items = ((p.items ?? []) as Item[]).slice(0, 4)
  const start = (p.start ?? { label: '', icon: 'i3d:rocket' }) as Item
  const centre = (p.centre ?? { label: '', icon: 'i3d:refresh' }) as Item
  const live = !held
  const closed = s(3)
  const cards = [
    { x: C1, y: g.cy - CH / 2 },
    { x: C2, y: g.cy - CH / 2 },
    { x: g.mid - CW / 2, y: g.cy - g.R - CH / 2 },
    { x: g.mid - CW / 2, y: g.cy + g.R - CH / 2 },
  ]

  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
      <div style={{ position: 'relative', width: W, height: h }}>
        {/* the loop: a pale plate inside the racetrack, the track itself, a direction chevron on the far bend (the near one is where the road arrives) */}
        <Show on={closed} style={{ ...box(0, 0, W, h), zIndex: 1 }}>
          <svg width={W} height={h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden>
            <path d={g.d} fill={`${colors.brand}0d`} stroke="#DCE6FA" strokeWidth={14} />
            <path d={g.d} fill="none" stroke={colors.brand} strokeWidth={3} />
            <path d={`M ${g.cxR + g.R - 8} ${g.cy - 6} L ${g.cxR + g.R} ${g.cy + 6} L ${g.cxR + g.R + 8} ${g.cy - 6}`} fill="none" stroke={colors.brand} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Show>

        {/* the road from launch into the loop */}
        {g.road.map((pts, k) => (
          <Wire key={k} pts={pts} on={s(k + 1)} lit={lit === k} width={3} head={11} delay={200} />
        ))}
        {live && g.road.map((_, k) => s(k + 1) && <Token key={k} cls={r.road[k]} size={11} tone={lit === k ? ORANGE : colors.brand} />)}
        {live && s(4) && r.ring.map((c) => <Token key={c} cls={c} size={11} tone={lit >= 2 ? ORANGE : colors.brand} />)}

        {/* the launch tile */}
        <Node x={SX} y={g.cy} size={ST} icon={ic(start.icon)} label={start.label} loop="float" tagSize={16} w={110} />

        {/* the turning medallion inside the loop */}
        <Node x={g.mid} y={g.cy - 10} size={56} icon={ic(centre.icon)} label={centre.label} loop="spin" t={8} on={closed} tagSize={16} w={130} />

        {/* the four cards */}
        {items.map((it, k) => {
          const c = cards[k]
          const on = lit === k
          return (
            <Panel key={k} x={c.x} y={c.y} w={CW} h={CH} on={s(k + 1)} lit={on} radius={20} style={{ zIndex: 3 }}>
              <div style={{ position: 'absolute', inset: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
                <Plinth size={52} lit={on}>
                  <Ico3D name={ic(it.icon)} size={38} loop={LOOPS[k]} d={k * 0.5} />
                </Plinth>
                <span style={{ ...heading(20, on ? colors.brandDark : colors.ink), transition: instant ? 'none' : `color 420ms ${EASE}`, whiteSpace: 'pre-line' }}>{twoLines(it.label)}</span>
              </div>
            </Panel>
          )
        })}
      </div>
    </div>
  )
}

export const css = K.css()
