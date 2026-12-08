import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, MarkTile, ORANGE, Pair, Panel, Plinth, Show, Token, Wire, body, heading, keyframes, type Pt } from '../figkit'
import { box, src, useIg, type P } from './common'

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare name */
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

/**
 * ig-trident · THREE INTO ONE, column form (original). Three provider columns side by side (the tines), each headed
 * by its official mark, its name and a 3D tile of what that provider attaches access to, with its point's words
 * under them; from each column's foot an orthogonal wire drops straight onto the top edge of one gate that spans the
 * three at the foot of the stage (the shaft). The gate holds a padlock: a request dot arrives, stops at the shut lock,
 * a grant key turns it, and only then does the dot pass. Built for a full-width `lead` frame: canvas 1110 x `h` (the
 * slide's figH, default 320; the gate keeps 20 px to the stage's foot, the columns 20 px to its top and sides).
 *
 * Props (all the words, marks and icons are the slide's, from gen.py; decoration from props/<x>.json):
 *   items   [{ mark, name, text, icon }] x 3   the columns, left to right (press k builds and lights items[k-1]);
 *           `mark` an official mark `img:images/…`, `icon` the 3D tile at the head row's right (`i3d:<name>`)
 *   overs   [icon | null] x 3                  optional second 3D icon laid on that tile's corner (a `Pair`): e.g. a
 *           group with its RBAC shield, a resource cube with its role card
 *   gate    { label, text, icon }              the shared decision (press `gateAt` shows its words and lights it)
 *   gateAt  press that builds the gate's words (default 4). The gate's frame, lock and label are there from the
 *           start, so the column wires always land on something.
 * Text: 17 px words in the columns (three lines at most), 19 px in the gate on one line; a hyphenated word never
 * breaks at its hyphen (rule 36).
 * Lit: the slide's lit point (`litAt`, `pointsLoop`) lights its column, tiles, wire and dots, or the gate.
 * Loop: a dot rides each built wire into the gate; once the gate is built, the request / key / lock beat repeats.
 * Held (`?still`): everything built, nothing lit, the lock shut, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T04).
 */

type Item = { mark?: string; name: string; text: string; icon?: string }
type Gate = { label: string; text: string; icon?: string }

const W = 1110
const GAP = 22
const CW = (W - 40 - 2 * GAP) / 3 // column (342)
const CT = 20 // column top
const CHH = 166 // column height: 20 + the head row (44) + 12 + three lines of 17 px words (70) + 20
const TILE = 44 // mark and icon tiles in the head row
const GH = 84 // gate: 20 + lock 44 + 20
const LOCK = 44
const REQ = 46 // the lock's left edge inside the gate: the request dot's lane is the 26 px before it
const GX = 60 // the gate spans under all three columns, so each wire drops straight onto its top edge
const GW = W - 2 * GX

const colX = (k: number) => 20 + k * (CW + GAP)
const colC = (k: number) => colX(k) + CW / 2

function geo(h: number) {
  const gt = h - 20 - GH // gate top: 20 px above the stage's foot
  const cb = CT + CHH // column bottom
  const wires: Pt[][] = [0, 1, 2].map((k) => [[colC(k), cb], [colC(k), gt]])
  return { gt, cb, wires }
}

const K = keyframes('igtr')
const RIDES: Record<number, string[]> = {}
function rides(h: number) {
  if (!RIDES[h]) RIDES[h] = geo(h).wires.map((pts, k) => K.ride(`w${h}${k}`, pts, 0.2 + k * 0.45, 1.5 + k * 0.45, 3.4))
  return RIDES[h]
}
for (const h of [300, 310, 320, 330, 340, 350, 360, 370, 380, 390, 400]) rides(h)

/* the gate's beat, 4.4 s: a request dot slides in from the left and STOPS at the shut lock (its lane is inside the gate, left of the lock); the key slides in and
   turns; the lock opens; the dot passes through and fades; the lock shuts again. Transform / opacity on HTML only. */
const BEAT = `
@keyframes igtr-req { 0% { transform: translateX(-22px) scale(0.6); opacity: 0 } 8% { opacity: 1 } 24%, 54% { transform: translateX(0) scale(1); opacity: 1 } 68% { transform: translateX(34px) scale(0.7); opacity: 1 } 76%, 100% { transform: translateX(38px) scale(0.3); opacity: 0 } }
@keyframes igtr-key { 0%, 28% { transform: translate(12px, 8px) rotate(0deg); opacity: 0 } 36% { transform: translate(0, 0) rotate(0deg); opacity: 1 } 46%, 56% { transform: translate(0, 0) rotate(-90deg); opacity: 1 } 64%, 100% { transform: translate(6px, 4px) rotate(-90deg); opacity: 0 } }
@keyframes igtr-shut { 0%, 46% { opacity: 1 } 50%, 82% { opacity: 0 } 88%, 100% { opacity: 1 } }
@keyframes igtr-open { 0%, 46% { opacity: 0 } 50%, 82% { opacity: 1 } 88%, 100% { opacity: 0 } }
.igtr { animation-duration: 4.4s; animation-iteration-count: infinite; animation-timing-function: cubic-bezier(0.45,0,0.55,1) }
.igtr-req { animation-name: igtr-req } .igtr-key { animation-name: igtr-key } .igtr-shut { animation-name: igtr-shut } .igtr-open { animation-name: igtr-open }
.cc-still .igtr, .deck-thumb .igtr { animation: none !important }
@media (prefers-reduced-motion: reduce) { .igtr { animation: none !important } }
`

/** a hyphenated word never breaks at its hyphen, so no line ends on a punctuation mark (rule 36); words untouched */
const keepHyphens = (s: string) => s.split(/(\S*-\S*)/).map((part, i) => (i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{part}</span> : part))

export function Trident(p: P) {
  const { lit, held, s } = useIg(p)
  const instant = useInstant()
  const h = Math.max(300, Math.min(400, Math.round(Number(p.h ?? 320) / 10) * 10))
  const g = geo(h)
  const r = rides(h)
  const items = ((p.items ?? []) as Item[]).slice(0, 3)
  const overs = (p.overs ?? []) as (string | null)[]
  const gate = (p.gate ?? { label: '', text: '' }) as Gate
  const gateAt = Number(p.gateAt ?? 4)
  const gateOn = s(gateAt)
  const gateLit = lit === gateAt - 1
  const live = !held
  const tone = (l: boolean) => (l ? colors.brandDark : colors.ink)
  const fade = instant ? 'none' : `color 420ms ${EASE}`

  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', height: '100%' }}>
      <div style={{ position: 'relative', width: W, height: h }}>
        <style>{BEAT}</style>

        {/* the three wires into the gate, and their dots */}
        {g.wires.map((pts, k) => <Wire key={k} pts={pts} on={s(k + 1)} lit={lit === k} width={3} head={11} delay={300} />)}
        {live && r.map((c, k) => s(k + 1) && <Token key={c} cls={c} size={11} tone={lit === k ? ORANGE : colors.brand} />)}

        {/* the provider columns: mark + name, what access is attached to, the point's words */}
        {items.map((it, k) => {
          const l = lit === k
          const ov = overs[k] ? ic(overs[k]) : null
          return (
            <Panel key={k} x={colX(k)} y={CT} w={CW} h={CHH} on={s(k + 1)} lit={l} radius={20}>
              <div style={{ ...box(20, 20, CW - 40, TILE), display: 'flex', alignItems: 'center', gap: 12 }}>
                {it.mark && <MarkTile src={src(it.mark)} size={TILE} lit={l} />}
                <span style={{ ...heading(20, tone(l)), transition: fade, flex: 1, whiteSpace: 'nowrap' }}>{it.name}</span>
                <Plinth size={TILE} lit={l}>
                  {ov ? <Pair main={ic(it.icon)} over={ov} size={30} k={0.55} d={k * 0.4} /> : <Ico3D name={ic(it.icon)} size={32} loop="bob" d={k * 0.4} />}
                </Plinth>
              </div>
              <p style={{ ...box(20, 20 + TILE + 12, CW - 40, CHH - 52 - TILE), ...body(17), margin: 0 }}>{keepHyphens(it.text)}</p>
            </Panel>
          )
        })}

        {/* the gate: its frame and lock from the start (the wires land on it), its words at press `gateAt` */}
        <Panel x={GX} y={g.gt} w={GW} h={GH} lit={gateLit} radius={22} tint={gateOn ? undefined : '#F7F9FE'}>
          <div style={{ ...box(REQ, 20, GW - 20 - REQ, LOCK), display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ position: 'relative', width: LOCK, height: LOCK, flexShrink: 0 }}>
              <Plinth size={LOCK} lit={gateLit}>
                <span style={{ position: 'relative', width: 32, height: 32, display: 'block' }}>
                  <span className={live && gateOn ? 'igtr igtr-shut' : undefined} style={{ position: 'absolute', inset: 0 }}><Ico3D name={ic(gate.icon || 'lock')} size={32} loop="bob" /></span>
                  {live && gateOn && <span className="igtr igtr-open" style={{ position: 'absolute', inset: 0, opacity: 0 }}><Ico3D name="unlock" size={32} loop="bob" /></span>}
                </span>
              </Plinth>
              {/* the request dot (it stops at the shut lock) and the grant key that turns it */}
              {live && gateOn && (
                <>
                  <span aria-hidden style={{ ...box(-17, LOCK / 2 - 6, 12, 12), zIndex: 3 }}>
                    <span className="igtr igtr-req" style={{ display: 'block', width: 12, height: 12, borderRadius: 99, background: gateLit ? ORANGE : colors.brand, boxShadow: `0 0 0 4px ${gateLit ? ORANGE : colors.brand}2e`, opacity: 0 }} />
                  </span>
                  <span aria-hidden style={{ ...box(LOCK - 18, LOCK - 20, 28, 28), zIndex: 4 }}>
                    <span className="igtr igtr-key" style={{ display: 'block', width: 28, height: 28, opacity: 0, transformOrigin: '30% 50%' }}><Ico3D name="key" size={28} loop="none" /></span>
                  </span>
                </>
              )}
            </span>
            <span style={{ ...heading(20, gateLit ? colors.brandDark : colors.ink), transition: fade, whiteSpace: 'nowrap' }}>{gate.label}</span>
            <Show on={gateOn} lift={4} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span aria-hidden style={{ width: 1.5, height: 28, background: '#D3DEF6', flexShrink: 0 }} />
              <span style={{ ...body(19), whiteSpace: 'nowrap' }}>{gate.text}</span>
            </Show>
          </div>
        </Panel>
      </div>
    </div>
  )
}

export const css = K.css()
