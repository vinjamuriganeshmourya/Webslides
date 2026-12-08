import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, ORANGE, Panel, Plinth, Show, TILE_BG, Token, Wire, heading, keyframes, loopCls, loopVars, tag, type Pt } from '../figkit'
import { box, useIg, type P } from './common'

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare name */
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

/**
 * ig-converge · THREE INTO ONE (original). Three driver tiles on a wide arc over one large centre medallion, each
 * sending a stream of flow dots down an orthogonal elbow wire into it; once all three streams have arrived a padlock
 * tile beside the medallion springs open (the problem the centre counters). Built for a full-width `lead` frame:
 * canvas 1110 x `h` (the slide's figH, default 320), everything placed from the constants below, >= 20 px from every stage edge.
 *
 * Props (all the words and icons are the slide's, from gen.py):
 *   items   [{ label, icon }] x 3   the drivers: left, top, right on the arc (press k builds and lights items[k-1])
 *   centre  { label, icon }         the medallion every stream flows into (built from the start)
 *   lockin  { label, icon }         the padlock tile beside the medallion: closed until press `openAt`, then open
 *   openAt  press that opens the padlock (default 3, the last stream); it stays open in the loop and on held frames
 * Lit: the slide's lit point (`litAt`, `pointsLoop`) lights its tile, its wire and its flow dots, one at a time.
 * Loop: two dots ride each built stream, the medallion's halo breathes and a ripple leaves its rim, icons bob.
 * Held (`?still`): everything built, the padlock open, nothing lit, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T01).
 */

type Item = { label: string; icon?: string }

const W = 1110
const CW = 250 // driver card
const CH = 88
const R = 72 // medallion radius
const RING = 88 // the pale ring plate round it
const LOCK = 56 // padlock tile

/** geometry for a canvas height (the stage's figH) */
function geo(h: number) {
  const mx = W / 2
  const my = h - 20 - RING // medallion centre: the ring plate's foot keeps 20 px to the stage edge
  const top = { x: mx, y: 20 + CH / 2 } // the top card sits 20 px under the stage edge
  const sideY = Math.round(top.y + (my - top.y) * 0.45) // the side cards lower on the arc
  const left = { x: 40 + CW / 2, y: sideY }
  const right = { x: W - 40 - CW / 2, y: sideY }
  const cards = [left, top, right]
  const wires: Pt[][] = [
    [[left.x, left.y + CH / 2], [left.x, my], [mx - R, my]],
    [[mx, top.y + CH / 2], [mx, my - R]],
    [[right.x, right.y + CH / 2], [right.x, my], [mx + R, my]],
  ]
  const lock = { x: Math.round(mx + RING + 58), y: Math.round(my + 44) }
  return { mx, my, cards, wires, lock }
}

/* flow dots, keyframed once per canvas height used by a deck (module level, so the css exists before render) */
const K = keyframes('igcv')
const RIDES: Record<number, string[][]> = {}
function rides(h: number) {
  if (!RIDES[h]) {
    const g = geo(h)
    RIDES[h] = g.wires.map((pts, k) => [K.ride(`r${h}${k}a`, pts, 0.1 + k * 0.35, 1.5 + k * 0.35, 3.2), K.ride(`r${h}${k}b`, pts, 1.7 + k * 0.35, 3.1 + k * 0.35, 3.2)])
  }
  return RIDES[h]
}
for (const h of [300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400]) rides(h)

const LOOP = `
@keyframes igcv-pop { 0% { transform: scale(0.82) rotate(-10deg) } 55% { transform: scale(1.12) rotate(6deg) } 100% { transform: scale(1) rotate(0deg) } }
.igcv-pop { animation: igcv-pop 620ms cubic-bezier(0.34,1.56,0.64,1) both }
.cc-still .igcv-pop, .deck-thumb .igcv-pop { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igcv-pop { animation: none !important } }
`

/** a two-word label on two lines, so the three cards keep one rhythm (the words are untouched) */
const twoLines = (s: string) => (s.includes(' ') ? s.slice(0, s.lastIndexOf(' ')) + '\n' + s.slice(s.lastIndexOf(' ') + 1) : s)

export function Converge(p: P) {
  const { lit, held, s } = useIg(p)
  const instant = useInstant()
  const h = Math.max(300, Math.min(400, Math.round(Number(p.h ?? 320) / 10) * 10))
  const g = geo(h)
  const r = rides(h)
  const items = ((p.items ?? []) as Item[]).slice(0, 3)
  const centre = (p.centre ?? { label: '', icon: 'i3d:container' }) as Item
  const lockin = p.lockin as Item | undefined
  const open = s(Number(p.openAt ?? 3))
  const live = !held

  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
      <div style={{ position: 'relative', width: W, height: h }}>
        <style>{LOOP}</style>

        {/* the ring plate round the medallion: the pull every stream falls into */}
        <span aria-hidden style={{ ...box(g.mx - RING, g.my - RING, RING * 2, RING * 2), borderRadius: 999, background: `radial-gradient(closest-side, ${colors.brand}1c 0%, ${colors.brand}10 62%, ${colors.brand}00 100%)`, boxShadow: 'inset 0 0 0 1.5px #DCE6FA' }} />
        {live && <span aria-hidden className={loopCls('ripple')} style={{ ...box(g.mx - R - 6, g.my - R - 6, (R + 6) * 2, (R + 6) * 2), borderRadius: 999, boxShadow: `0 0 0 2px ${colors.brand}40`, ...loopVars(0, 3.2) }} />}

        {/* the three streams */}
        {g.wires.map((pts, k) => (
          <Wire key={k} pts={pts} on={s(k + 1)} lit={lit === k} width={3} head={11} delay={260} />
        ))}
        {live && g.wires.map((_, k) => s(k + 1) && r[k].map((c) => <Token key={c} cls={c} size={11} tone={lit === k ? ORANGE : colors.brand} />))}

        {/* the drivers on the arc */}
        {items.map((it, k) => {
          const c = g.cards[k]
          return (
            <Panel key={k} x={c.x - CW / 2} y={c.y - CH / 2} w={CW} h={CH} on={s(k + 1)} lit={lit === k} radius={20}>
              <div style={{ position: 'absolute', inset: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
                <Plinth size={48} lit={lit === k}>
                  <Ico3D name={ic(it.icon)} size={36} loop={k === 1 ? 'swing' : 'bob'} d={k * 0.5} />
                </Plinth>
                <span style={{ ...heading(20, lit === k ? colors.brandDark : colors.ink), transition: instant ? 'none' : `color 420ms ${EASE}`, whiteSpace: 'pre-line' }}>{twoLines(it.label)}</span>
              </div>
            </Panel>
          )
        })}

        {/* the centre medallion */}
        <Show on style={{ ...box(g.mx - R, g.my - R, R * 2, R * 2), zIndex: 4 }}>
          <span aria-hidden className={live ? loopCls('halo') : undefined} style={{ position: 'absolute', inset: -14, borderRadius: 999, background: `radial-gradient(closest-side, ${colors.brand}38, ${colors.brand}00)`, ...loopVars(0, 3.6) }} />
          <span style={{ position: 'absolute', inset: 0, borderRadius: 999, background: TILE_BG, boxShadow: `inset 0 0 0 2px #C9D8F7, inset 0 0 0 9px #FFFFFF, inset 0 0 0 10.5px #E3EBFB, 0 18px 30px -16px rgba(31,64,140,0.55)` }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Ico3D name={ic(centre.icon)} size={50} loop="float" />
            <span style={{ ...heading(20, colors.brandDark) }}>{centre.label}</span>
          </div>
        </Show>

        {/* the padlock beside it: shut until every stream has arrived, then it springs open */}
        {lockin && (
          <Show on style={{ ...box(g.lock.x - LOCK / 2, g.lock.y - LOCK / 2, LOCK + 110, LOCK), zIndex: 4, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Plinth size={LOCK}>
              <span key={open ? 'open' : 'shut'} className={open && !instant ? 'igcv-pop' : undefined} style={{ display: 'grid', placeItems: 'center' }}>
                <Ico3D name={open ? 'unlock' : ic(lockin.icon || 'lock')} size={44} loop="bob" t={3} />
              </span>
            </Plinth>
            <span style={{ ...tag(18, colors.ink) } as CSSProperties}>{lockin.label}</span>
          </Show>
        )}
      </div>
    </div>
  )
}

export const css = K.css()
