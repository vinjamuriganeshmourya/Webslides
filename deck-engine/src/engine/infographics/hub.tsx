import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName, type Loop } from '../icons3d'
import { EASE, ORANGE, Panel, Plinth, Show, TILE_BG, Token, Wire, heading, keyframes, loopCls, loopVars, type Pt } from '../figkit'
import { Node, box, useIg, type P } from './common'

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare name */
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

/**
 * ig-hub · EVERYTHING THAT APPLIES TO ONE THING (hub and spokes). One medallion in the middle (the thing they all
 * apply to, with an optional row of official marks under it: where it may run), up to three item cards on each side
 * wired into it. For a slide whose items are equal parts that all bear on one centre, and that a deck may split over
 * two frames: a frame builds the items from `from` for `steps` presses and shows the earlier ones already built
 * (unlit); a later frame's items wait as dashed empty slots, so the whole count is seen from the first frame.
 * Built for a full-width `lead` frame: canvas 1110 x `h` (figH, 300-380), >= 20 px from every stage edge.
 *
 * Props (all the words and icons are the slide's):
 *   items   [{ label, icon }] x 2-6   the first `left` go down the left side, the rest down the right
 *   left    how many items sit on the left (default: half, rounded up)
 *   from    the first item this frame builds (0-based, default 0); press k builds and lights items[from + k - 1]
 *   centre  { label, icon }           the medallion (built from the start)
 *   marks   [{ label, mark }]         official marks in a row under the medallion (`img:` paths), optional
 * Lit: the slide's lit point (`litAt`, `pointsLoop`) lights its card, its wire and its dots, one at a time.
 * Loop: two dots ride every built wire into the medallion, the medallion breathes, icons bob.
 * Held (`?still`): this frame's items all built, nothing lit, nothing moving.
 *
 * First deck: Session 17 Security Practices & Compliance (T16, T16-B, review 2026-12-08).
 */

type Item = { label: string; icon?: string; mark?: string }

const W = 1110
const CW = 300
const CH = 88
const R = 76 // medallion radius
const BUS = 96 // the vertical bus's distance from a card's inner edge

function geo(h: number, nL: number, nR: number, marks: number) {
  const my = marks ? Math.round((h - 20 - 64) / 2 + 10) : Math.round(h / 2) // leave room under it for the marks row
  const mx = W / 2
  const col = (n: number) => {
    const gap = n > 1 ? (h - 40 - n * CH) / (n - 1) : 0
    const used = n * CH + (n - 1) * Math.min(gap, 40)
    const top0 = (h - used) / 2
    return Array.from({ length: n }, (_, k) => Math.round(top0 + k * (CH + Math.min(gap, 40)) + CH / 2))
  }
  const ly = col(nL)
  const ry = col(nR)
  const lx = 20 + CW // left cards' inner edge
  const rx = W - 20 - CW // right cards' inner edge
  const wires: Pt[][] = [
    ...ly.map((y): Pt[] => [[lx, y], [lx + BUS, y], [lx + BUS, my], [mx - R, my]]),
    ...ry.map((y): Pt[] => [[rx, y], [rx - BUS, y], [rx - BUS, my], [mx + R, my]]),
  ]
  const cards = [...ly.map((y) => ({ x: 20, y: y - CH / 2 })), ...ry.map((y) => ({ x: rx, y: y - CH / 2 }))]
  return { mx, my, wires, cards }
}

const K = keyframes('ighb')
const RIDES: Record<string, string[][]> = {}
function rides(h: number, nL: number, nR: number, marks: number) {
  const key = `${h}-${nL}-${nR}-${marks}`
  if (!RIDES[key]) {
    const g = geo(h, nL, nR, marks)
    RIDES[key] = g.wires.map((pts, k) => [K.ride(`r${key}k${k}a`, pts, 0.1 + k * 0.3, 1.5 + k * 0.3, 3.4), K.ride(`r${key}k${k}b`, pts, 1.8 + k * 0.3, 3.2 + k * 0.3, 3.4)])
  }
  return RIDES[key]
}
for (const h of [300, 310, 320, 330, 340, 350, 360, 370, 380]) for (const [l, r] of [[3, 2], [2, 2], [3, 3], [2, 1], [1, 1]]) for (const m of [0, 3]) rides(h, l, r, m)

const LOOPS: Loop[] = ['bob', 'tilt', 'swing', 'pulse', 'bob', 'tilt']

export function Hub(p: P) {
  const items = ((p.items ?? []) as Item[]).slice(0, 6)
  const nL = Math.min(3, Number(p.left ?? Math.ceil(items.length / 2)))
  const nR = items.length - nL
  const from = Number(p.from ?? 0)
  const { lit: litRel, held, s } = useIg(p)
  const instant = useInstant()
  const h = Math.max(300, Math.min(380, Math.round(Number(p.h ?? 330) / 10) * 10))
  const marks = ((p.marks ?? []) as Item[]).slice(0, 4)
  const g = geo(h, nL, nR, marks.length ? 3 : 0)
  const r = rides(h, nL, nR, marks.length ? 3 : 0)
  const centre = (p.centre ?? { label: '', icon: 'i3d:cloud' }) as Item
  const live = !held
  const lit = litRel >= 0 ? from + litRel : -1
  const n = Number(p.steps ?? 1)
  /** 'built' an earlier frame's item or this frame's after its press; 'wait' this frame's before it; 'slot' a later frame's */
  const state = (k: number) => (k < from ? 'built' : k < from + n ? (s(k - from + 1) ? 'built' : 'wait') : 'slot')

  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
      <div style={{ position: 'relative', width: W, height: h }}>
        {/* the wires into the medallion */}
        {g.wires.map((pts, k) => (state(k) === 'slot' ? null : <Wire key={k} pts={pts} on={state(k) === 'built'} lit={lit === k} width={3} head={11} delay={100} />))}
        {live && g.wires.map((_, k) => state(k) === 'built' && r[k].map((c) => <Token key={c} cls={c} size={11} tone={lit === k ? ORANGE : colors.brand} />))}

        {/* the item cards, and the dashed slots of a later frame's items */}
        {items.map((it, k) => {
          const c = g.cards[k]
          const st = state(k)
          if (st === 'slot') {
            return <span key={k} aria-hidden style={{ ...box(c.x, c.y, CW, CH), borderRadius: 20, border: '2px dashed #C9D8F7', background: 'rgba(255,255,255,0.35)' }} />
          }
          const on = lit === k
          return (
            <Panel key={k} x={c.x} y={c.y} w={CW} h={CH} on={st === 'built'} lit={on} radius={20} style={{ zIndex: 3 }}>
              <div style={{ position: 'absolute', inset: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
                <Plinth size={52} lit={on}>
                  <Ico3D name={ic(it.icon)} size={38} loop={LOOPS[k]} d={k * 0.45} />
                </Plinth>
                <span style={{ ...heading(20, on ? colors.brandDark : colors.ink), transition: instant ? 'none' : `color 420ms ${EASE}` }}>{it.label}</span>
              </div>
            </Panel>
          )
        })}

        {/* the medallion */}
        <Show on style={{ ...box(g.mx - R, g.my - R, R * 2, R * 2), zIndex: 4 }}>
          <span aria-hidden className={live ? loopCls('halo') : undefined} style={{ position: 'absolute', inset: -16, borderRadius: 999, background: `radial-gradient(closest-side, ${colors.brand}38, ${colors.brand}00)`, ...loopVars(0, 3.6) }} />
          <span style={{ position: 'absolute', inset: 0, borderRadius: 999, background: TILE_BG, boxShadow: `inset 0 0 0 2px #C9D8F7, inset 0 0 0 9px #FFFFFF, inset 0 0 0 10.5px #E3EBFB, 0 18px 30px -16px rgba(31,64,140,0.55)` }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Ico3D name={ic(centre.icon)} size={52} loop="float" />
            <span style={heading(20, colors.brandDark)}>{centre.label}</span>
          </div>
        </Show>

        {/* where it may run: the official marks under the medallion */}
        {marks.map((m, k) => (
          <Node key={k} x={g.mx + (k - (marks.length - 1) / 2) * 76} y={g.my + R + 34} size={44} mark={m.mark} label={m.label} w={76} tagSize={14} />
        ))}
      </div>
    </div>
  )
}

export const css = K.css()
