import type { CSSProperties } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName, type Loop } from '../icons3d'
import { EASE, MarkTile, ORANGE, Plinth, Show, Token, heading, keyframes, tag, type Pt } from '../figkit'
import { box, src, useIg, type P } from './common'

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare name */
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

/**
 * ig-temple · PILLARS UNDER ONE ROOF (original). A classical front: a foundation that every pillar stands on, 3 to 5
 * pillars that rise one per press (each with its icon on a plinth and its name on the shaft), and a pediment that
 * the pillars hold up, faint until every pillar stands, then solid. For content the slide itself calls pillars: equal
 * parts that together carry one whole, all resting on one shared base. Built for a full-width `lead` frame: canvas
 * 1110 x `h` (figH, 340-400), >= 20 px from every stage edge.
 *
 * Props (all the words and icons are the slide's):
 *   items   [{ label, icon }] x 3-5   the pillars, left to right; press k raises and lights items[k-1]
 *   roof    { label, icon }           what the pillars hold up (in the pediment)
 *   base    { label, icon | mark }    what every pillar stands on (in the foundation; `mark` an `img:` official mark)
 * Lit: the slide's lit point (`litAt`, `pointsLoop`) lights its pillar, one at a time.
 * Loop: a dot runs from the foundation's centre to the foot of every standing pillar, icons bob.
 * Held (`?still`): everything built, nothing lit, nothing moving.
 *
 * First deck: Session 17 Security Practices & Compliance (T08, review 2026-12-08).
 */

type Item = { label: string; icon?: string; mark?: string }

const W = 1110
const PW = 176 // pillar shaft width
const CAP = 18 // capital and pillar-base slab heights
const LOOPS: Loop[] = ['bob', 'tilt', 'swing', 'pulse', 'bob']

function geo(h: number, n: number) {
  const roofT = 20
  const roofB = 96
  const beamB = 116
  const step2T = h - 20 - 50 // the foundation's lower step: 50 tall, 20 px above the stage edge
  const step1T = step2T - 16
  const colB = step1T // pillars stand on the upper step
  const span = 820
  const x0 = (W - span) / 2
  const gap = (span - n * PW) / (n - 1)
  const cx = Array.from({ length: n }, (_, k) => Math.round(x0 + PW / 2 + k * (PW + gap)))
  const runY = step1T + 8 // the dots run inside the upper step
  const runs: Pt[][] = cx.map((x) => [[W / 2, runY], [x, runY]])
  return { roofT, roofB, beamB, step1T, step2T, colB, cx, runY, runs }
}

const K = keyframes('igtp')
const RIDES: Record<string, string[]> = {}
function rides(h: number, n: number) {
  const key = `${h}-${n}`
  if (!RIDES[key]) {
    const g = geo(h, n)
    RIDES[key] = g.runs.map((pts, k) => K.ride(`r${h}n${n}k${k}`, pts, 0.1 + k * 0.25, 1.2 + k * 0.25, 3.0))
  }
  return RIDES[key]
}
for (const h of [340, 350, 360, 370, 380, 390, 400]) for (const n of [3, 4, 5]) rides(h, n)

const STONE = 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)'
const STONE_RIM = 'inset 0 0 0 1.5px #D3DEF6, 0 10px 20px -12px rgba(31,64,140,0.45)'
/** fluting: soft vertical grooves on the shaft, painted once (no animation) */
const FLUTES = 'repeating-linear-gradient(90deg, rgba(45,99,251,0.00) 0px, rgba(45,99,251,0.00) 18px, rgba(45,99,251,0.07) 18px, rgba(45,99,251,0.07) 22px)'

/** a two-or-more-word label on two lines (the words are untouched) */
const twoLines = (s: string) => {
  const w = s.split(' ')
  if (w.length < 2) return s
  const cut = Math.ceil(w.length / 2)
  return w.slice(0, cut).join(' ') + '\n' + w.slice(cut).join(' ')
}

export function Temple(p: P) {
  const items = ((p.items ?? []) as Item[]).slice(0, 5)
  const n = Math.max(3, items.length)
  const { lit, held, s } = useIg(p)
  const instant = useInstant()
  const h = Math.max(340, Math.min(400, Math.round(Number(p.h ?? 360) / 10) * 10))
  const g = geo(h, n)
  const r = rides(h, n)
  const roof = (p.roof ?? { label: '', icon: 'i3d:shield' }) as Item
  const base = (p.base ?? { label: '' }) as Item
  const whole = s(n)
  const live = !held
  const fade = (on: boolean): CSSProperties => ({ opacity: on ? 1 : 0.34, transition: instant ? 'none' : `opacity 620ms ${EASE}` })
  const roofL = 150
  const roofR = W - 150

  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
      <div style={{ position: 'relative', width: W, height: h }}>
        {/* the pediment and the beam: what the pillars hold up, solid once all of them stand */}
        <div style={{ ...box(0, 0, W, g.beamB), ...fade(whole), zIndex: 2 }}>
          <svg width={W} height={g.beamB} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden>
            <defs>
              <linearGradient id="igtp-roof" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#EAF1FF" />
                <stop offset="1" stopColor="#D6E3FF" />
              </linearGradient>
              <linearGradient id="igtp-beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4C7AFD" />
                <stop offset="1" stopColor={colors.brand} />
              </linearGradient>
            </defs>
            <path d={`M ${roofL} ${g.roofB} L ${W / 2 - 40} ${g.roofT + 4} Q ${W / 2} ${g.roofT - 6} ${W / 2 + 40} ${g.roofT + 4} L ${roofR} ${g.roofB} Z`} fill="url(#igtp-roof)" stroke="#C9D8F7" strokeWidth={2} strokeLinejoin="round" />
            <rect x={roofL - 20} y={g.roofB} width={roofR - roofL + 40} height={g.beamB - g.roofB} rx={7} fill="url(#igtp-beam)" />
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: g.roofT + 22, height: g.roofB - g.roofT - 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <Ico3D name={ic(roof.icon)} size={40} loop={whole && live ? 'pulse' : 'none'} />
            <span style={heading(21, colors.brandDark)}>{roof.label}</span>
          </div>
        </div>

        {/* the foundation: two steps, the lower one carrying what every pillar stands on */}
        <span style={{ ...box(110, g.step1T, W - 220, g.step2T - g.step1T), borderRadius: 8, background: STONE, boxShadow: STONE_RIM, zIndex: 1 }} />
        <div style={{ ...box(70, g.step2T, W - 140, 50), borderRadius: 12, background: 'linear-gradient(180deg, #E8F0FF 0%, #D9E5FF 100%)', boxShadow: 'inset 0 0 0 1.5px #C9D8F7, 0 14px 24px -16px rgba(31,64,140,0.5)', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          {base.mark ? <MarkTile src={src(base.mark)} size={36} /> : base.icon ? <Plinth size={36}><Ico3D name={ic(base.icon)} size={26} loop="bob" /></Plinth> : null}
          <span style={tag(18, colors.brandDark)}>{base.label}</span>
        </div>
        {live && items.map((_, k) => s(k + 1) && <Token key={k} cls={r[k]} size={10} tone={lit === k ? ORANGE : colors.brand} />)}

        {/* the pillars */}
        {items.map((it, k) => {
          const on = lit === k
          const x = g.cx[k] - PW / 2
          const top = g.beamB
          return (
            <Show key={k} on={s(k + 1)} lift={14} style={{ ...box(x - 10, top, PW + 20, g.colB - top), zIndex: 3 }}>
              {/* capital */}
              <span style={{ ...box(0, 0, PW + 20, CAP), borderRadius: 6, background: STONE, boxShadow: STONE_RIM }} />
              {/* shaft */}
              <div
                style={{
                  ...box(10, CAP, PW, g.colB - top - 2 * CAP),
                  background: `${FLUTES}, ${on ? 'linear-gradient(180deg, #FFFFFF 0%, #FFF4EC 100%)' : STONE}`,
                  borderRadius: 4,
                  boxShadow: on ? `inset 0 0 0 2.5px ${ORANGE}, 0 14px 26px -14px ${ORANGE}` : 'inset 0 0 0 1.5px #D3DEF6',
                  transition: instant ? 'none' : `box-shadow 420ms ${EASE}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  padding: '0 12px',
                }}
              >
                <Plinth size={56} lit={on}>
                  <Ico3D name={ic(it.icon)} size={42} loop={LOOPS[k]} d={k * 0.45} />
                </Plinth>
                <span style={{ ...heading(19, on ? colors.brandDark : colors.ink), textAlign: 'center', whiteSpace: 'pre-line', transition: instant ? 'none' : `color 420ms ${EASE}` }}>{twoLines(it.label)}</span>
              </div>
              {/* pillar base */}
              <span style={{ ...box(0, g.colB - top - CAP, PW + 20, CAP), borderRadius: 6, background: STONE, boxShadow: STONE_RIM }} />
            </Show>
          )
        })}
      </div>
    </div>
  )
}

export const css = K.css()
