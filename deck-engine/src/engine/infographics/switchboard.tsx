import type { CSSProperties, ReactNode } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, MarkTile, ORANGE, Panel, Plinth, Show, Token, Wire, keyframes, tag, type Pt } from '../figkit'
import { box, src, useIg, type P } from './common'

/** a 3D icon name from deck.json (`i3d:<name>`, the validator's form; a bare name also works) */
const ico = (n: string) => n.replace(/^i3d:/, '') as Ico3DName

/**
 * ig-switchboard · PARALLEL ITEMS (original: an electrical panel of feature switches).
 * First deck: Session 26 (T13, T13-B, Feature Flags). Canvas 566 x 380.
 *
 *   ┌ panel ─────────────────────────────────────────────┐   four switch modules: a feature icon over a rocker
 *   │  [icon]      [icon]      [icon]      [icon]          │   (on: green track, knob right; off: grey, knob left)
 *   │  (o==)       (==o)       (o==)       (o==)           │
 *   └────┬─────────────────────────┬────────────┬─────────┘
 *   ┌ app ─────────┐ ┌ targets ────┐ ┌ store ─┐            app: the running application, one slot per feature,
 *   │ Application  │ │ Users       │ │  mark  │            bright when its switch is on (no redeploy: the box
 *   │ ▢ ▢ ▢ ▢      │ │ Regions     │ │ label  │            never changes, only the slots)
 *   └──────────────┘ │ Percentage  │ └────────┘
 *                    └─────────────┘
 * Props
 *   toggles  [{ icon: Ico3DName, on: boolean }] × 4      the feature switches, as icons (no invented feature names)
 *   app      { label, icon? }                             the application card's tag (TR word)
 *   targets  { at: module, items: [{ icon, label }] }     the targeting card, wired up into module `at`
 *   store    { at: module, mark: 'img:…', label }         the flag store (an official mark), wired up into module `at`
 *   staff    { at: module, icon }                         a trial for one group: that switch turns on, a badge on it
 *   stale    { at: module }                               a stale flag: greyed in its slot, an orange warn mark and a bin on it
 *   parts    ['targets' | 'store' | 'staff' | 'stale']    what each press adds, in order (press k lights parts[k-1])
 *   base     the same names, shown built and unlit from the start (a split frame's B opens on A's figure)
 */

type Tog = { icon: Ico3DName; on: boolean }
type Item = { icon: Ico3DName; label: string }
const W = 566, H = 380
const PX = 20, PY = 20, PW = 526, PH = 146 // the panel
const MW = PW / 4
const mx = (i: number) => PX + MW * (i + 0.5)
const ICON_Y = 62, TOG_Y = 126
const ROW_Y = 196, ROW_H = 164 // the bottom row of cards
const APP = { x: 20, w: 206 }, TGT = { x: 246, w: 160 }, STO = { x: 426, w: 120 }
const PB = PY + PH // panel bottom 166

const K = keyframes('igsw')
const RIDE_APP = K.ride('app', [[APP.x + APP.w / 2, PB], [APP.x + APP.w / 2, ROW_Y]], 0.2, 1.2, 2.4)
const RIDE_TGT = (x: number) => K.ride(`tgt${Math.round(x)}`, [[x, ROW_Y], [x, PB]], 0.2, 1.2, 2.4)
const RIDE_STO = (x: number) => K.ride(`sto${Math.round(x)}`, [[x, ROW_Y], [x, PB]], 0.2, 1.2, 2.4)

/* the lit switch's knob flips on and off (transform only, an HTML element) */
const KF = `
@keyframes igsw-flip { 0%, 40% { transform: translateX(0) } 50%, 90% { transform: translateX(var(--igsw-d)) } 100% { transform: translateX(0) } }
.igsw-flip { animation: igsw-flip 2.4s cubic-bezier(0.45,0,0.55,1) infinite; }
@keyframes igsw-glow { 0%, 40% { opacity: 0 } 50%, 90% { opacity: 1 } 100% { opacity: 0 } }
.igsw-glow { animation: igsw-glow 2.4s cubic-bezier(0.45,0,0.55,1) infinite; }
.cc-still .igsw-flip, .deck-thumb .igsw-flip, .cc-still .igsw-glow, .deck-thumb .igsw-glow { animation: none; }
@media (prefers-reduced-motion: reduce) { .igsw-flip, .igsw-glow { animation: none; } }
`

const GREEN = '#16A34A'
const TRACK_W = 60, TRACK_H = 28, KNOB = 22

/** a rocker switch; `flip` animates it (on the lit module), `on` is its resting state */
function Rocker({ x, y, on, flip, held }: { x: number; y: number; on: boolean; flip: boolean; held: boolean }) {
  const instant = useInstant()
  const tr = instant ? 'none' : `background 420ms ${EASE}, transform 420ms ${EASE}`
  const offX = 3, onX = TRACK_W - KNOB - 3
  const moving = flip && !held
  const track = (lit: boolean): CSSProperties => ({ position: 'absolute', inset: 0, borderRadius: 99, background: lit ? `linear-gradient(180deg, #34C46A 0%, ${GREEN} 100%)` : 'linear-gradient(180deg, #E3E8F0 0%, #CBD3DF 100%)', boxShadow: 'inset 0 2px 4px rgba(0,42,75,0.18)', transition: tr })
  return (
    <div style={{ ...box(x - TRACK_W / 2, y - TRACK_H / 2, TRACK_W, TRACK_H), zIndex: 4 }}>
      <span style={track(on)} />
      {/* on the lit module the track's other colour fades in and out with the knob */}
      {moving && <span className="igsw-glow" style={{ ...track(!on), opacity: 0 }} />}
      <span
        className={moving ? 'igsw-flip' : undefined}
        style={{ position: 'absolute', top: 3, left: on ? onX : offX, width: KNOB, height: KNOB, borderRadius: 99, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)', boxShadow: '0 3px 6px -2px rgba(0,42,75,0.45), inset 0 0 0 1px #D3DEF6', transition: instant ? 'none' : `left 420ms ${EASE}`, ['--igsw-d' as string]: `${(on ? -1 : 1) * (onX - offX)}px` } as CSSProperties}
      />
    </div>
  )
}

/** a small round badge on a tile's lower-right corner */
const Badge = ({ children, size = 26 }: { children: ReactNode; size?: number }) => (
  <span style={{ position: 'absolute', right: -size * 0.35, bottom: -size * 0.3, width: size, height: size, borderRadius: 99, background: '#FFFFFF', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #D3DEF6', display: 'grid', placeItems: 'center', zIndex: 5 }}>{children}</span>
)

export function Switchboard(p: P) {
  const { step, lit, held } = useIg(p)
  const instant = useInstant()
  const toggles = (p.toggles as Tog[]) ?? []
  const app = (p.app as { label: string; icon?: Ico3DName }) ?? { label: 'Application' }
  const targets = p.targets as { at: number; items: Item[] } | undefined
  const store = p.store as { at: number; mark: string; label: string } | undefined
  const staff = p.staff as { at: number; icon: Ico3DName } | undefined
  const stale = p.stale as { at: number } | undefined
  const parts = (p.parts as string[]) ?? []
  const base = (p.base as string[]) ?? []
  /** a part is shown when it is in the base or its press has come; lit when it is the lit press */
  const shown = (name: string) => base.includes(name) || (parts.indexOf(name) >= 0 && step > parts.indexOf(name))
  const isLit = (name: string) => parts.indexOf(name) >= 0 && lit === parts.indexOf(name)

  const staffOn = staff && shown('staff')
  const staleOn = stale && shown('stale')
  /* the module a lit part belongs to */
  const litModule = isLit('targets') ? targets?.at : isLit('store') ? store?.at : isLit('staff') ? staff?.at : isLit('stale') ? stale?.at : undefined
  const fade = (o: number): CSSProperties => ({ opacity: o, transition: instant ? 'none' : `opacity 520ms ${EASE}` })
  /* the resting state of switch i: staff turns its switch on; a removed stale switch is gone */
  const onOf = (i: number) => (staffOn && staff!.at === i ? true : toggles[i]?.on)
  /* the stale switch is never taken away (an empty slot read as a rendering bug, lead review 2026-12-02): it stays in
     its slot, greyed, with the orange warn mark and a bin on its icon */
  const removed = (_i: number) => false

  return (
    <Frame w={W} h={H}>
      {/* the panel */}
      <Panel x={PX} y={PY} w={PW} h={PH} />
      {toggles.map((t, i) => {
        const x = mx(i)
        const gone = removed(i)
        const dusty = !!staleOn && stale!.at === i
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
            {/* the module's socket: a soft inset well, lit while it is the part being explained */}
            <span style={{ ...box(x - 50, PY + 14, 100, PH - 28), borderRadius: 14, background: gone ? 'transparent' : '#F5F8FF', boxShadow: litModule === i ? `inset 0 0 0 2.5px ${ORANGE}` : gone ? 'inset 0 0 0 1.5px #CFDCF5' : 'inset 0 0 0 1px #E2EAF8', borderStyle: 'none', transition: instant ? 'none' : `box-shadow 420ms ${EASE}, background 420ms ${EASE}` }} />
            {gone && <span style={{ ...box(x - 50, PY + 14, 100, PH - 28), borderRadius: 14, border: '1.5px dashed #CFDCF5' }} />}
            <div style={{ ...box(x - 23, ICON_Y - 23, 46, 46), display: 'grid', placeItems: 'center', ...fade(gone ? 0 : dusty ? 0.55 : onOf(i) ? 1 : 0.72) }}>
              <Plinth size={46}><Ico3D name={ico(t.icon)} size={34} loop={onOf(i) ? 'bob' : 'none'} d={i * 0.4} /></Plinth>
              {staffOn && staff!.at === i && <Badge><Ico3D name={ico(staff!.icon)} size={18} loop="pulse" /></Badge>}
              {dusty && <Badge><Ico3D name="warn" size={18} loop="pulse" /></Badge>}
              {dusty && (
                <span style={{ position: 'absolute', left: -26 * 0.35, bottom: -26 * 0.3, width: 26, height: 26, borderRadius: 99, background: '#FFF6EE', boxShadow: '0 4px 10px -5px rgba(31,64,140,0.6), inset 0 0 0 1px #FFD2B0', display: 'grid', placeItems: 'center', zIndex: 5 }}>
                  <Ico3D name="trash" size={18} loop={isLit('stale') ? 'swing' : 'none'} />
                </span>
              )}
            </div>
            {!gone && (
              <div style={fade(dusty ? 0.5 : 1)}>
                <Rocker x={x} y={TOG_Y} on={!!onOf(i)} flip={litModule === i && !dusty} held={held} />
              </div>
            )}
          </div>
        )
      })}

      {/* the application: one slot per feature, bright while its switch is on */}
      <Panel x={APP.x} y={ROW_Y} w={APP.w} h={ROW_H} />
      <div style={{ ...box(APP.x, ROW_Y + 22, APP.w, 20), zIndex: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
        {app.icon && <Ico3D name={ico(app.icon)} size={22} loop="none" />}
        <span style={tag(15)}>{app.label}</span>
      </div>
      {toggles.map((t, i) => {
        const sx = APP.x + 20 + ((APP.w - 40) / 4) * (i + 0.5)
        const gone = removed(i)
        return (
          <div key={i} style={{ ...box(sx - 19, ROW_Y + 72, 38, 38), zIndex: 4, display: 'grid', placeItems: 'center', ...fade(gone ? 0.18 : onOf(i) ? 1 : 0.32) }}>
            <Plinth size={38}><Ico3D name={ico(t.icon)} size={27} loop="none" /></Plinth>
          </div>
        )
      })}
      <div style={{ ...box(APP.x + 20, ROW_Y + 124, APP.w - 40, 16), zIndex: 4, display: 'flex', justifyContent: 'center', gap: 6 }}>
        {toggles.map((_, i) => (
          <span key={i} style={{ width: 8, height: 8, borderRadius: 99, background: removed(i) ? '#E2EAF8' : onOf(i) ? GREEN : '#CBD3DF', marginTop: 4, transition: instant ? 'none' : `background 420ms ${EASE}` }} />
        ))}
      </div>
      <Wire pts={[[APP.x + APP.w / 2, PB], [APP.x + APP.w / 2, ROW_Y]] as Pt[]} />
      <Token cls={RIDE_APP} />

      {/* the targeting card, wired up into its switch */}
      {targets && (() => {
        const on = shown('targets')
        const wx = Math.max(TGT.x + 24, Math.min(TGT.x + TGT.w - 24, mx(targets.at)))
        return (
          <>
            <Panel x={TGT.x} y={ROW_Y} w={TGT.w} h={ROW_H} on={on} lit={isLit('targets')} />
            {targets.items.map((it, k) => (
              <Show key={it.label} on={on} delay={130 * k} style={{ ...box(TGT.x + 20, ROW_Y + 22 + k * 42, TGT.w - 40, 36), zIndex: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Plinth size={34}><Ico3D name={ico(it.icon)} size={24} loop="bob" d={k * 0.5} /></Plinth>
                <span style={{ ...tag(14), textAlign: 'left' }}>{it.label}</span>
              </Show>
            ))}
            <Wire pts={[[wx, ROW_Y], [wx, PB]] as Pt[]} on={on} lit={isLit('targets')} />
            <Token cls={RIDE_TGT(wx)} on={on} />
          </>
        )
      })()}

      {/* the flag store (an official mark), delivering a value up into its switch */}
      {store && (() => {
        const on = shown('store')
        const wx = Math.max(STO.x + 24, Math.min(STO.x + STO.w - 24, mx(store.at)))
        return (
          <>
            <Panel x={STO.x} y={ROW_Y} w={STO.w} h={ROW_H} on={on} lit={isLit('store')} />
            <Show on={on} style={{ ...box(STO.x, ROW_Y + 40, STO.w, 90), zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <MarkTile src={src(store.mark)} size={54} lit={isLit('store')} />
              <span style={tag(14)}>{store.label}</span>
            </Show>
            <Wire pts={[[wx, ROW_Y], [wx, PB]] as Pt[]} on={on} lit={isLit('store')} />
            <Token cls={RIDE_STO(wx)} on={on} tone={ORANGE} square />
          </>
        )
      })()}
    </Frame>
  )
}

export const css = KF + K.css()
// colors is imported for parity with the other patterns' palette use
void colors
