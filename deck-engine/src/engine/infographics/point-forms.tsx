import type { CSSProperties, ReactNode } from 'react'
import * as Lucide from 'lucide-react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { TILE_SKIN } from '@/decks/figures/card'
import { STILL } from '@/decks/figures/scene'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, FONT, MarkTile, Plinth, Wire, useHeld, type Pt } from '../figkit'
import { Rich } from '../icon'
import type { Point } from '../types'

/*
 * POINT FORMS: the points column of a `points` slide drawn as an infographic instead of a list
 * (Session 16 review, 2026-12-08: "keep only the point name ... redesign the left-side layout so the short point
 * names are presented as an infographic instead of a plain bullet list ... fill the space left by the removed
 * descriptions"). A slide opts in from deck.json with `pointsForm`; without it the column is the usual lit list.
 *
 *   converge   the first points are causes, the LAST one is what they lead to: cause cards in a row, wires that
 *              merge and one arrow into the result card (2 or 3 causes). Only where the content really has that shape.
 *   badges     parallel items the title counts ("Three Common Mistakes"): numbered icon cards, one under the other
 *   tiles      parallel items, unordered: a two-column grid of labelled icon tiles, each under a header band
 *
 * What stays exactly as the lit list does it: the words are the points' own `text` (through `Rich`, "\n" kept),
 * the icon is the point's own `icon`, every item is on the slide from the start, and the item of the current press
 * lights (blue ring, as a lit point) while the figure beside it lights its own part. The column keeps `pointsW` and
 * takes the figure's height, so the figure is where and what it was.
 *
 * Loops: the icons' own micro-loops, and on `converge` one flow dot per cause, transform / opacity on a span only.
 */

export type PointFormKind = 'converge' | 'badges' | 'tiles'

const LIT_BG = 'linear-gradient(180deg, #F4F8FF 0%, #E3ECFD 100%)'
const LIT_RING = `inset 0 0 0 2px ${colors.brand}, 0 14px 26px -14px ${colors.brand}`
const BAND = 'linear-gradient(180deg, #DCE7FF 0%, #EEF3FF 100%)'
const BAND_LIT = `linear-gradient(180deg, ${colors.brand} 0%, #4C7AFD 100%)`
const NUM = `linear-gradient(180deg, #4C7AFD 0%, ${colors.brand} 100%)`
const NUM_LIT = `linear-gradient(180deg, ${colors.brand} 0%, ${colors.brandDark} 100%)`

const label = (size: number): CSSProperties => ({ fontFamily: FONT, fontWeight: 600, fontSize: size, lineHeight: 1.25, color: colors.ink })

/** the point's own icon on a white plinth: a 3D icon, an official mark (never moved, rule 54), or a line icon */
function PointIcon({ name, size, d }: { name?: string; size: number; d: number }) {
  if (!name) return null
  if (name.startsWith('img:')) return <MarkTile src={name.slice(4)} size={size} />
  if (name.startsWith('i3d:')) {
    return (
      <Plinth size={size}>
        <Ico3D name={name.slice(4) as Ico3DName} size={Math.round(size * 0.74)} loop="bob" d={d} />
      </Plinth>
    )
  }
  const L = (Lucide as unknown as Record<string, (p: { size?: number; color?: string; 'aria-hidden'?: boolean }) => ReactNode>)[name]
  return <Plinth size={size}>{L ? <L size={Math.round(size * 0.5)} color={colors.brand} aria-hidden /> : null}</Plinth>
}

const words = (p: Point) => (p.text.includes('\n') ? <span style={{ whiteSpace: 'pre-line' }}><Rich text={p.text} /></span> : <Rich text={p.text} />)

/** a white card that takes the lit point's look while its point is the one being explained */
function Cell({ on, style, move, children }: { on: boolean; style: CSSProperties; move: string; children: ReactNode }) {
  const instant = useInstant()
  return (
    <div
      data-pf="item"
      style={{
        position: 'absolute',
        borderRadius: 22,
        ...TILE_SKIN,
        ...(on ? { background: LIT_BG, boxShadow: LIT_RING, transform: move } : {}),
        transition: instant ? 'none' : `box-shadow 420ms ${EASE}, transform 420ms ${EASE}`,
        zIndex: 2,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ converge */

function Converge({ points, on, w, h }: { points: Point[]; on: (i: number) => boolean; w: number; h: number }) {
  const held = useHeld()
  const causes = points.slice(0, -1)
  const result = points[points.length - 1]
  const n = causes.length
  const gap = 14
  const cw = (w - gap * (n - 1)) / n
  const ch = Math.round(h * 0.385)
  const rh = Math.round(h * 0.34)
  const ry = h - rh
  const midY = Math.round(ch + (ry - ch) * 0.46)
  const cx = (i: number) => i * (cw + gap) + cw / 2
  const hub: Pt = [w / 2, midY]
  const tip: Pt = [w / 2, ry - 3]
  const icon = Math.min(60, Math.round(ch * 0.47))
  const period = 2.2 * n
  return (
    <>
      {causes.map((p, i) => (
        <Cell key={i} on={on(i)} move="translateY(-3px)" style={{ left: i * (cw + gap), top: 0, width: cw, height: ch, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '0 16px', textAlign: 'center' }}>
          <PointIcon name={p.icon} size={icon} d={i * 0.5} />
          <span style={label(20)}>{words(p)}</span>
        </Cell>
      ))}
      {causes.map((_, i) => (
        <Wire key={`w${i}`} pts={Math.abs(cx(i) - hub[0]) < 1 ? [[cx(i), ch + 2], hub] : [[cx(i), ch + 2], [cx(i), midY], hub]} head={0} />
      ))}
      <Wire pts={[hub, tip]} head={11} />
      <span aria-hidden style={{ position: 'absolute', left: hub[0] - 5, top: hub[1] - 5, width: 10, height: 10, borderRadius: 99, background: colors.brand, boxShadow: '0 0 0 3px #FFFFFF', zIndex: 1 }} />
      {!held &&
        causes.map((_, i) => (
          <span key={`t${i}`} aria-hidden style={{ position: 'absolute', left: -5, top: -5, width: 10, height: 10, zIndex: 1, pointerEvents: 'none' }}>
            <span
              className="pf-ride"
              style={{ display: 'block', width: 10, height: 10, borderRadius: 99, background: colors.brand, boxShadow: `0 0 0 4px ${colors.brand}2e, 0 4px 10px -4px ${colors.brand}`, opacity: 0, animationDuration: `${period}s`, animationDelay: `${(i * period) / n}s`, ['--pf-x0' as string]: `${cx(i)}px`, ['--pf-y0' as string]: `${ch + 2}px`, ['--pf-x1' as string]: `${hub[0]}px`, ['--pf-y1' as string]: `${midY}px`, ['--pf-y2' as string]: `${tip[1] - 8}px` } as CSSProperties}
            />
          </span>
        ))}
      <Cell on={on(points.length - 1)} move="translateY(3px)" style={{ left: 0, top: ry, width: w, height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '0 20px' }}>
        <PointIcon name={result.icon} size={icon} d={n * 0.5} />
        <span style={label(20)}>{words(result)}</span>
      </Cell>
    </>
  )
}

/* ------------------------------------------------------------------ badges */

function Badges({ points, on, w, h }: { points: Point[]; on: (i: number) => boolean; w: number; h: number }) {
  const instant = useInstant()
  const n = points.length
  const gap = 14
  const ch = (h - gap * (n - 1)) / n
  const band = 66
  const icon = Math.min(64, Math.round(ch * 0.64))
  return (
    <>
      {points.map((p, i) => (
        <Cell key={i} on={on(i)} move="translateX(4px)" style={{ left: 0, top: i * (ch + gap), width: w, height: ch, display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
          <span style={{ alignSelf: 'stretch', width: band, flexShrink: 0, display: 'grid', placeItems: 'center', background: on(i) ? NUM_LIT : NUM, transition: instant ? 'none' : `background 420ms ${EASE}`, fontFamily: FONT, fontWeight: 700, fontSize: 30, lineHeight: 1, color: colors.white }}>{i + 1}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '0 20px 0 18px', minWidth: 0 }}>
            <PointIcon name={p.icon} size={icon} d={i * 0.5} />
            <span style={{ ...label(22), minWidth: 0 }}>{words(p)}</span>
          </span>
        </Cell>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ tiles */

function Tiles({ points, on, w, h }: { points: Point[]; on: (i: number) => boolean; w: number; h: number }) {
  const instant = useInstant()
  const n = points.length
  const cols = 2
  const rows = Math.ceil(n / cols)
  const gap = 14
  const tw = (w - gap * (cols - 1)) / cols
  const th = (h - gap * (rows - 1)) / rows
  const band = Math.round(th * 0.33)
  const icon = Math.min(64, Math.round(th * 0.4))
  return (
    <>
      {points.map((p, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        /* a last tile alone in its row sits centred under the others */
        const alone = i === n - 1 && n % cols === 1
        return (
          <Cell key={i} on={on(i)} move="translateY(-3px)" style={{ left: alone ? (w - tw) / 2 : col * (tw + gap), top: row * (th + gap), width: tw, height: th, overflow: 'hidden' }}>
            <span aria-hidden style={{ position: 'absolute', left: 0, top: 0, right: 0, height: band, background: on(i) ? BAND_LIT : BAND, transition: instant ? 'none' : `background 420ms ${EASE}` }} />
            <span style={{ position: 'absolute', left: 0, right: 0, top: band - icon / 2, display: 'grid', placeItems: 'center' }}>
              <PointIcon name={p.icon} size={icon} d={i * 0.5} />
            </span>
            <span style={{ position: 'absolute', left: 14, right: 14, top: band + icon / 2 + 6, bottom: 10, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
              <span style={label(19)}>{words(p)}</span>
            </span>
          </Cell>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ the column */

const FORMS = { converge: Converge, badges: Badges, tiles: Tiles }

/**
 * The points column as an infographic. `w` is the slide's `pointsW`, `h` its figure height; `lit` is what the lit
 * list takes (an index, or every index sharing the current press; -1 for none).
 */
export function PointForm({ form, points, lit, w, h }: { form: PointFormKind; points: Point[]; lit: number | number[]; w: number; h: number }) {
  const Form = FORMS[form] ?? Badges
  const on = (i: number) => !STILL && (Array.isArray(lit) ? lit.includes(i) : i === lit)
  return (
    <div data-pf={form} className="shrink-0" style={{ position: 'relative', width: w, height: h }}>
      <Form points={points} on={on} w={w} h={h} />
    </div>
  )
}

/* the flow dot of `converge`: down its cause's wire, along to the hub, down the arrow; positions are the item's own
   custom properties, so one keyframe set serves any column size */
export const css = `
@keyframes pf-ride {
  0% { transform: translate(var(--pf-x0), var(--pf-y0)) scale(0.6); opacity: 0 }
  5% { transform: translate(var(--pf-x0), var(--pf-y0)) scale(1); opacity: 1 }
  16% { transform: translate(var(--pf-x0), var(--pf-y1)) scale(1); opacity: 1 }
  30% { transform: translate(var(--pf-x1), var(--pf-y1)) scale(1); opacity: 1 }
  40% { transform: translate(var(--pf-x1), var(--pf-y2)) scale(1); opacity: 1 }
  45%, 100% { transform: translate(var(--pf-x1), var(--pf-y2)) scale(0.7); opacity: 0 }
}
.pf-ride { animation: pf-ride 4.4s ease-in-out infinite; }
.cc-still .pf-ride, .deck-thumb .pf-ride { animation: none !important; opacity: 0 !important; }
@media (prefers-reduced-motion: reduce) { .pf-ride { animation: none !important; opacity: 0 !important; } }
`
