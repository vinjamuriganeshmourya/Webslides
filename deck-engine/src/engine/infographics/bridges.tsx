import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { Rich } from '../icon'
import { EASE, MarkTile, ORANGE, Plinth, Show, Token, Wire, heading, keyframes, tag, useHeld } from '../figkit'
import { box, src, useIg, type P } from './common'

/**
 * ig-bridges · A SEQUENCE ACROSS TWO SIDES (original, infographics skill §1 rule 5). Two side bands (e.g. AWS on the
 * left, Azure on the right), each a column of official marks, joined by numbered bridges, one per step and one per
 * row. Each bridge carries its step's words above its deck and an object (a 3D icon on its plinth) that crosses it
 * whole on its press; a `broken` bridge is snapped in the middle with the TR's red break icon, its object halting at
 * the gap and the far half dashed. The number tabs are the shape library's `brand/tab-badges-4.svg` (tab + drop
 * badge in the four blue tints, the number DOM text in its circle).
 *
 * Full-width canvas 1110 x 352 (a `lead` slide: set `figH` 352). 2-4 rows. DOM text only (words with backtick code
 * spans go through the engine's `Rich`, so they become code chips). Loops: flow tokens on the decks, icon bobs, a
 * bump of the halted object; all transform / opacity on HTML elements. Held frames: every bridge built, every object
 * across (the broken one at its gap), nothing lit or moving.
 *
 * Props (all words are the slide's, from gen.py):
 *   sides   [{ label, mark }, { label, mark }]   the two band heads (mark `img:images/x`)
 *   items   [{ text, from, to, icon, broken? }]  one bridge each, in order: `from` / `to` the marks at its two ends,
 *           `icon` the object that crosses (`i3d:<name>`), `broken` true for the bridge that does not hold
 *   tags    [[fromTag, toTag], …]               one-word tags over the end marks (correction 16), per item
 * Build: press k = bridge k; the lit point lights bridge k (its number tab and its object turn orange).
 *
 * First deck: Session 27 Multi-Cloud Deployment (T09).
 */

type Item = { text: string; from: string; to: string; icon: string; broken?: boolean }
type Side = { label: string; mark: string }
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

export const W = 1110
export const H = 352

/* the two side bands */
const BW = 120
const BAND = [20, W - 20 - BW] // 20, 970
const BC = BAND.map((x) => x + BW / 2) // 80, 1030
const BTOP = 20
const BH = H - 40
const HEAD_Y = BTOP + 36 // the band head's centre
/* the rows */
const ROW_T = 84
const ROW_H = 52
const ROW_GAP = 6
const rowTop = (k: number) => ROW_T + k * (ROW_H + ROW_GAP)
const DECK = 38 // the deck line, below the words, from the row's top
const MK = 30 // end mark tile
/* the number tab (tab-badges-4, one badge: 60 x 57) */
const TAB_K = 44 / 60
const TAB_W = 44
const TAB_H = 57 * TAB_K
const TAB_X = BAND[0] + BW + 12 // 152
const TAB_IN = TAB_X + 21.5 * TAB_K // the badge body's left edge at the deck's height
const TAB_OUT = TAB_X + 58.6 * TAB_K // its right edge there
const TEXT_X = TAB_X + TAB_W + 10 // 206
const TEXT_W = BAND[1] - 20 - TEXT_X
const END = BC[1] - MK / 2 // the deck's tip, on the far mark's edge
const OBJ = 30 // the crossing object's tile
const OBJ_END = BAND[1] - 20 - OBJ / 2 // where a whole crossing comes to rest
const OBJ_START = TAB_OUT + 10 + OBJ / 2
const GAP_X = Math.round((TAB_OUT + END) / 2) // the break, in the middle of a broken bridge
const GAP = 30 // half the gap
const OBJ_HALT = GAP_X - GAP - 6 - OBJ / 2

const TAB_FILL = [['#6A90F0', '#8AABFD'], ['#335FE0', '#4C7AFD'], ['#1A4FD6', '#2D63FB'], ['#013A9E', '#0146C7']]
const TAB_EAR = 'M44 0H14.5C6.49187 0 0 6.49187 0 14.5H44V0Z'
const TAB_BODY = 'M19.596 36.798V6.47727C19.596 2.89997 16.696 0 13.1187 0H47.7584C54.5192 0 60 5.48076 60 12.2416V36.798C60 47.9552 50.9552 57 39.798 57C28.6407 57 19.596 47.9552 19.596 36.798Z'

/* the flow tokens, one per row (module-level keyframes) */
const K = keyframes('igbr')
const RIDE = [0, 1, 2, 3].map((k) => K.ride(`w${k}`, [[OBJ_START, rowTop(k) + DECK], [OBJ_END - OBJ / 2 - 4, rowTop(k) + DECK]], 0.2 + k * 0.35, 2.0 + k * 0.35, 3.4, 0.8))
const RIDE_BROKEN = [0, 1, 2, 3].map((k) => K.ride(`b${k}`, [[OBJ_START, rowTop(k) + DECK], [OBJ_HALT - OBJ / 2 - 4, rowTop(k) + DECK]], 0.2, 1.4, 3.0, 0.4))
const LOOP = `
@keyframes igbr-bump { 0%, 55%, 100% { transform: translateX(0) } 70% { transform: translateX(5px) } 82% { transform: translateX(-1px) } }
.igbr-bump { animation: igbr-bump 2.4s cubic-bezier(0.45,0,0.55,1) infinite }
.cc-still .igbr-bump, .deck-thumb .igbr-bump { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igbr-bump { animation: none !important } }
`

function Tab({ x, y, k, lit, on, delay }: { x: number; y: number; k: number; lit: boolean; on: boolean; delay: number }) {
  const instant = useInstant()
  const [ear, body] = TAB_FILL[k % 4]
  const tr: CSSProperties = { transition: instant ? 'none' : `fill 420ms ${EASE}` }
  return (
    <Show on={on} delay={delay} style={{ ...box(x, y, TAB_W, TAB_H), zIndex: 5 }}>
      <svg viewBox="0 0 60 57" width={TAB_W} height={TAB_H} style={{ position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(0 6px 8px rgba(31,64,140,0.22))' }} aria-hidden>
        <path d={TAB_EAR} fill={lit ? '#E8642A' : ear} style={tr} />
        <path d={TAB_BODY} fill={lit ? ORANGE : body} style={tr} />
        <circle cx={40} cy={37} r={17} fill="#F5F8FF" />
      </svg>
      <span style={{ ...box(40 * TAB_K - 13, 37 * TAB_K - 11, 26, 22), ...heading(16, lit ? '#B4461A' : colors.ink), textAlign: 'center', lineHeight: '22px', transition: instant ? 'none' : `color 420ms ${EASE}` }}>{k + 1}</span>
    </Show>
  )
}

/** the object crossing its bridge: appears at the near end, then slides to its rest (one-shot, a transform) */
function Crossing({ y, icon, on, lit, to, delay, halted, live, d }: { y: number; icon: Ico3DName; on: boolean; lit: boolean; to: number; delay: number; halted: boolean; live: boolean; d: number }) {
  const instant = useInstant()
  return (
    <Show on={on} delay={delay} lift={0} style={{ ...box(OBJ_START - OBJ / 2, y - OBJ / 2, OBJ, OBJ), zIndex: 6 }}>
      <div style={{ transform: `translateX(${on ? to - OBJ_START : 0}px)`, transition: instant ? 'none' : `transform 1500ms ${EASE} ${on ? delay + 520 : 0}ms` }}>
        <div className={halted && live ? 'igbr-bump' : undefined}>
          <Plinth size={OBJ} lit={lit}><Ico3D name={icon} size={23} loop="bob" d={d} /></Plinth>
        </div>
      </div>
    </Show>
  )
}

/** an end mark in its band, its one-word tag above it on the words' line */
function End({ x, y, mark, label, on, delay }: { x: number; y: number; mark: string; label?: string; on: boolean; delay: number }) {
  return (
    <Show on={on} delay={delay} style={{ ...box(x - BW / 2 + 8, y - DECK, BW - 16, DECK + MK / 2), zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <span style={{ ...tag(13), height: 18, lineHeight: '18px' }}>{label ?? ''}</span>
      <span style={{ marginTop: DECK - 18 - MK / 2 }}><MarkTile src={src(mark)} size={MK} /></span>
    </Show>
  )
}

export function Bridges(p: P) {
  const { lit, s } = useIg(p)
  const held = useHeld()
  const live = !held
  const items = ((p.items ?? []) as Item[]).slice(0, 4)
  const sides = ((p.sides ?? []) as Side[]).slice(0, 2)
  const tags = (p.tags ?? []) as string[][]

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <style>{LOOP}</style>
      {/* the two sides: a soft band each, its mark and name at the head */}
      {sides.map((sd, k) => (
        <div key={k} style={{ ...box(BAND[k], BTOP, BW, BH), zIndex: 1 }}>
          <span style={{ position: 'absolute', inset: 0, borderRadius: 18, background: 'linear-gradient(180deg, #F3F7FF 0%, #E6EEFF 100%)', boxShadow: 'inset 0 0 0 1.5px #D3DEF6' }} />
          <div style={{ ...box(0, HEAD_Y - BTOP - 15, BW, 30), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <MarkTile src={src(sd.mark)} size={30} scale={0.66} />
            <span style={heading(18, colors.brandDark)}>{sd.label}</span>
          </div>
        </div>
      ))}

      {items.map((it, k) => {
        const top = rowTop(k)
        const y = top + DECK
        const on = s(k + 1)
        const isLit = lit === k
        const t = tags[k] ?? []
        return (
          <div key={k}>
            <End x={BC[0]} y={y} mark={it.from} label={t[0]} on={on} delay={0} />
            <End x={BC[1]} y={y} mark={it.to} label={t[1]} on={on} delay={260} />
            {/* near mark → number tab, then the deck to the far mark (or snapped in the middle) */}
            <Wire pts={[[BC[0] + MK / 2 + 2, y], [TAB_IN, y]]} on={on} head={0} width={3} delay={120} />
            <Tab x={TAB_X} y={top + 26 - TAB_H / 2} k={k} lit={isLit} on={on} delay={160} />
            {it.broken ? (
              <>
                <Wire pts={[[TAB_OUT, y], [GAP_X - GAP, y]]} on={on} head={0} width={5} delay={300} />
                <Wire pts={[[GAP_X + GAP, y], [END, y]]} on={on} head={9} width={2.4} dash="6 6" color={colors.brandDark} delay={300} />
                <Show on={on} delay={700} style={{ ...box(GAP_X - 17, y - 17, 34, 34), zIndex: 5, display: 'grid', placeItems: 'center' }}>
                  <Ico3D name="unlink" size={34} loop="pulse" t={2.4} />
                </Show>
              </>
            ) : (
              <Wire pts={[[TAB_OUT, y], [END, y]]} on={on} head={10} width={5} delay={300} />
            )}
            {/* the words, above the deck */}
            <Show on={on} delay={220} style={{ ...box(TEXT_X, top - 1, TEXT_W, 24), zIndex: 4 }}>
              <span style={{ fontFamily: "'DM Sans', system-ui, sans-serif", fontWeight: 500, fontSize: 17, lineHeight: '24px', color: colors.ink, whiteSpace: 'nowrap' }}><Rich text={it.text} /></span>
            </Show>
            <Crossing y={y} icon={ic(it.icon)} on={on} lit={isLit} to={it.broken ? OBJ_HALT : OBJ_END} delay={300} halted={!!it.broken} live={live} d={k * 0.4} />
            {live && on && <Token cls={it.broken ? RIDE_BROKEN[k] : RIDE[k]} size={8} />}
          </div>
        )
      })}
    </div>
  )
}

export const css = K.css()
