import type { CSSProperties, ReactNode } from 'react'
import { colors } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Ico3DName } from '../icons3d'
import { EASE, Frame, MarkTile, ORANGE, Plinth, Show, Token, Wire, keyframes, loopCls, loopVars, tag, type Pt } from '../figkit'
import { src, useIg, type P } from './common'

/*
 * ig-price-bars · TWO-WAY QUANTITY without numbers (infographics skill §1: quantities / two-way comparison).
 * Two renewal-price bars on one baseline: `Locked-In` (tall, a padlock in its top) and `Portable` (noticeably lower,
 * an open lock), a contract on the baseline between them. Around them, the parts a press adds:
 *   offers   the provider marks lined up above the Portable bar, their wires joining one bus that drops a discount
 *            tag and an SLA shield onto the bar (competing for a customer who can leave)
 *   exit     the exit-price stack beside the Locked-In bar, built bottom-up from its tiles (rebuild, transfer, retrain)
 *   meter    the customer's leverage meter at the right, standing full
 *   hike     a price-hike arrow lifts the Locked-In bar; the exit stack grows past the hike's level (a dashed level
 *            line marks it); the leverage meter drops
 *   open     an open-standards badge (an Ico3D + a mark) under the Portable bar, strapped to the baseline: it holds
 *            the bar low
 * No numbers anywhere: the heights only say "taller / lower" (the TR gives no values).
 *
 * Canvas 566 x 380 (a points frame with pointsW 520). Columns: stack x 20..150, Locked-In bar 166..262, the gap
 * (hike arrow, contract) 262..352, Portable bar 352..448, meter 496..524. Baseline y 296, labels row y 304,
 * open-standards badge y 326..360.
 *
 * Props (every word is a prop; the slide's props file holds them):
 *   labels     { locked, portable, contract, exit, discount, sla, hike, leverage, open }   the one-word tags
 *   exitTiles  [{ icon, label }] x3       the stack's tiles, bottom first (e.g. i3d:wrench Rebuild)
 *   providers  [{ label, mark }] x3       marks lined up above the Portable bar (`img:images/…`)
 *   openIcon   'i3d:<name>'               the open-standards badge's icon (e.g. i3d:container)
 *   openMark   'img:images/…'             the open-standards badge's mark (e.g. tech-kubernetes.svg)
 *   icons      { locked, portable, contract, discount, sla, leverage }  optional icon overrides (`i3d:` names)
 *   base       parts built when the frame opens (a split frame's B half lists the A half's parts here)
 *   adds       parts, one per press, in order; the lit point i lights adds[i]
 * Held frames: base + adds built, nothing lit, nothing moving.
 *
 * First deck: Session 27 Multi-Cloud Deployment (T02, T02-B).
 */

const W = 566
const H = 380
const BASE = 296
const LBL = 304
/* exit-price stack */
const SX = 20
const SW = 130
const BH = 48
const BH_GROWN = 70
const BG = 6
/* bars */
const BW = 96
const LX = 166
const LC = LX + BW / 2 // 214
const L_TOP = 140
const HIKE = 52
const PX = 352
const PC = PX + BW / 2 // 400
const P_TOP = 212
/* the gap between the bars */
const AX = 273 // hike arrow
const CC = Math.round((LX + BW + PX) / 2) // 307, the contract
/* offers */
const MY = 50 // mark centres
const MX = [PC - 76, PC + 4, PC + 84] // the wider gap on the right keeps the two long tags apart
const BUS = 126
const TAGX = PC - 22 // discount tag on the bar top
const SLAX = PC + 22
const DROP_Y = P_TOP - 38 // top edge of the dropped tiles (36 px, 2 px above the bar)
/* meter */
const MC = 510
const MTW = 28
const M_TOP = 190
/* open-standards badge */
const OY = 326
const OH = 34
const OW = 212

const K = keyframes('igpb')
const OFFER: Pt[][] = [
  [[MX[0], 98], [MX[0], BUS], [TAGX, BUS], [TAGX, DROP_Y]],
  [[MX[1], 98], [MX[1], BUS], [TAGX, BUS], [TAGX, DROP_Y]],
  [[MX[2], 98], [MX[2], BUS], [SLAX, BUS], [SLAX, DROP_Y]],
]
const RIDES = OFFER.map((pts, k) => K.ride(`o${k}`, pts, 0.2 + k * 0.7, 1.5 + k * 0.7, 3.6))
const HIKE_PTS: Pt[] = [[AX, L_TOP], [AX, L_TOP - HIKE + 4]]
const HIKE_RIDE = K.ride('h', HIKE_PTS, 0.3, 1.3, 2.6)

const LOOP = `
@keyframes igpb-sway { 0%, 100% { transform: scaleY(1) } 50% { transform: scaleY(0.94) } }
.igpb-sway { animation: igpb-sway 2.8s cubic-bezier(0.45,0,0.55,1) infinite; transform-origin: 50% 100%; }
.cc-still .igpb-sway, .deck-thumb .igpb-sway { animation: none !important; }
@media (prefers-reduced-motion: reduce) { .igpb-sway { animation: none !important; } }
`

const ic = (v: unknown, d: Ico3DName) => (v ? String(v).replace(/^i3d:/, '') : d) as Ico3DName
type Tile = { icon: string; label: string }
type Prov = { label: string; mark: string }

/** a one-word tag centred on x, its top at y */
const Lbl = ({ x, y, text, w = 130, size = 16, on = true, color, align = 'center', delay = 0 }: { x: number; y: number; text?: string; w?: number; size?: number; on?: boolean; color?: string; align?: 'center' | 'right' | 'left'; delay?: number }) =>
  text ? (
    <Show on={on} delay={delay} style={{ position: 'absolute', top: y, left: align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, width: w, zIndex: 4, ...tag(size, color), textAlign: align }}>
      {text}
    </Show>
  ) : null

const litShadow = (lit: boolean, base: string) => (lit ? `inset 0 0 0 2.5px ${ORANGE}, 0 10px 22px -12px rgba(255,138,61,0.7)` : base)

export function PriceBars(p: P) {
  const { lit, held, step } = useIg(p)
  const instant = useInstant()
  const T = (p.labels ?? {}) as Record<string, string>
  const I = (p.icons ?? {}) as Record<string, string>
  const tiles = ((p.exitTiles ?? []) as Tile[]).slice(0, 3)
  const provs = ((p.providers ?? []) as Prov[]).slice(0, 3)
  const base = (p.base ?? []) as string[]
  const adds = (p.adds ?? []) as string[]
  const on = (part: string) => base.includes(part) || (adds.indexOf(part) >= 0 && step >= adds.indexOf(part) + 1)
  const isLit = (part: string) => adds.indexOf(part) >= 0 && adds.indexOf(part) === lit
  const live = !held
  const tr = (props: string) => (instant ? 'none' : props.split(',').map((x) => `${x.trim()} 620ms ${EASE}`).join(', '))

  const hike = on('hike')
  const lTop = hike ? L_TOP - HIKE : L_TOP
  const bh = hike ? BH_GROWN : BH

  const offersOn = on('offers')
  const offersLit = isLit('offers')
  const exitOn = on('exit')
  const exitLit = isLit('exit')
  const hikeLit = isLit('hike')
  const openOn = on('open')
  const openLit = isLit('open')
  const meterOn = on('meter') || hike

  const bar = (x: number, top: number, fill: string, children?: ReactNode, extra?: CSSProperties) => (
    <div style={{ position: 'absolute', left: x, top, width: BW, height: BASE - top, borderRadius: '16px 16px 4px 4px', background: fill, boxShadow: '0 14px 26px -16px rgba(1,70,199,0.6), inset 0 1.5px 0 rgba(255,255,255,0.35)', zIndex: 2, transition: tr('top, height'), ...extra }}>
      {children}
    </div>
  )

  return (
    <Frame w={W} h={H}>
      {/* the baseline the bars and the stack stand on */}
      <div aria-hidden style={{ position: 'absolute', left: SX, top: BASE, width: MC + MTW / 2 + 6 - SX, height: 2, borderRadius: 2, background: colors.line, zIndex: 1 }} />

      {/* ── the exit-price stack: three tiles, bottom first ── */}
      {tiles.map((t, k) => {
        const top = BASE - (k + 1) * bh - k * BG
        return (
          <Show key={k} on={exitOn} delay={k * 130} lift={-14} style={{ position: 'absolute', left: SX, top: 0, width: SW, height: H, zIndex: 3, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', left: 0, top, width: SW, height: bh, borderRadius: 12, background: 'linear-gradient(180deg, #F5F8FF 0%, #E3ECFF 100%)', boxShadow: litShadow(exitLit, 'inset 0 0 0 1.5px #CFDCF5, 0 8px 16px -12px rgba(31,64,140,0.45)'), display: 'flex', alignItems: 'center', gap: 6, padding: '0 6px', boxSizing: 'border-box', transition: tr('top, height, box-shadow') }}>
              <Plinth size={32}><Ico3D name={ic(t.icon, 'wrench')} size={24} loop="bob" d={k * 0.5} /></Plinth>
              <span style={{ ...tag(16, colors.ink), textAlign: 'left' }}>{t.label}</span>
            </div>
          </Show>
        )
      })}
      {/* the hike's level, carried across to the stack (it passes it) */}
      <div aria-hidden style={{ position: 'absolute', left: SX, top: L_TOP - HIKE - 1, width: LX - SX, height: 0, borderTop: `2px dashed ${hikeLit ? ORANGE : '#9DB4E8'}`, opacity: hike && exitOn ? 1 : 0, transition: tr('opacity'), zIndex: 4 }} />
      <Lbl x={SX + SW / 2} y={LBL} text={T.exit} on={exitOn} />

      {/* ── the Locked-In bar, its hike segment and padlock ── */}
      {bar(LX, lTop, 'linear-gradient(180deg, #2D63FB 0%, #0146C7 100%)', (
        <>
          {/* the hike: the top HIKE px of the lifted bar */}
          <div aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: BW, height: HIKE, borderRadius: '16px 16px 0 0', background: hikeLit ? 'linear-gradient(180deg, #FFB27A 0%, #FF8A3D 100%)' : 'linear-gradient(180deg, #8DB0FF 0%, #5F8BFF 100%)', borderBottom: '2px dashed rgba(255,255,255,0.8)', opacity: hike ? 1 : 0, transition: tr('opacity, background') }} />
          <div style={{ position: 'absolute', left: BW / 2 - 19, top: 8, zIndex: 2 }}>
            <Plinth size={38}><Ico3D name={ic(I.locked, 'lock')} size={28} loop="swing" /></Plinth>
          </div>
        </>
      ))}
      <Lbl x={LC} y={LBL} text={T.locked} />

      {/* the hike arrow beside the lifted segment */}
      <Wire pts={HIKE_PTS} on={hike} lit={hikeLit} head={9} />
      {live && hike && <Token cls={HIKE_RIDE} size={8} tone={hikeLit ? ORANGE : colors.brand} />}
      <Lbl x={AX + 8} y={L_TOP - HIKE / 2 - 9} text={T.hike} on={hike} align="left" w={60} color={hikeLit ? colors.brand : colors.brandDark} />

      {/* the contract, standing on the baseline between the bars */}
      <div style={{ position: 'absolute', left: CC - 20, top: BASE - 42, zIndex: 3 }}>
        <Plinth size={40}><Ico3D name={ic(I.contract, 'doc')} size={30} loop="float" d={0.6} /></Plinth>
      </div>
      <Lbl x={CC} y={LBL} text={T.contract} size={15} />

      {/* ── the Portable bar and its open lock ── */}
      {bar(PX, P_TOP, 'linear-gradient(180deg, #8DB0FF 0%, #2D63FB 100%)', (
        <div style={{ position: 'absolute', left: BW / 2 - 18, top: 22 }}>
          <Plinth size={36}><Ico3D name={ic(I.portable, 'unlock')} size={26} loop="tilt" d={0.3} /></Plinth>
        </div>
      ))}
      <Lbl x={PC} y={LBL} text={T.portable} />

      {/* ── offers: the providers line up, one bus, a discount tag and an SLA shield drop onto the bar ── */}
      {provs.map((m, k) => (
        <Show key={m.label} on={offersOn} delay={k * 130} style={{ position: 'absolute', left: MX[k] - 55, top: MY - 20, width: 110, zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <MarkTile src={src(m.mark)} size={40} />
          <span style={tag(15)}>{m.label}</span>
        </Show>
      ))}
      {OFFER.map((pts, k) => <Wire key={k} pts={pts} on={offersOn} lit={offersLit} head={k === 1 ? 0 : 8} delay={300 + k * 130} width={2.4} />)}
      {live && offersOn && RIDES.map((c, k) => <Token key={k} cls={c} size={8} tone={offersLit ? ORANGE : colors.brand} />)}
      <Show on={offersOn} delay={700} lift={-22} style={{ position: 'absolute', left: TAGX - 18, top: DROP_Y, zIndex: 4 }}>
        <Plinth size={36} lit={offersLit}><Ico3D name={ic(I.discount, 'tag')} size={26} loop="swing" d={0.2} /></Plinth>
      </Show>
      <Show on={offersOn} delay={830} lift={-22} style={{ position: 'absolute', left: SLAX - 18, top: DROP_Y, zIndex: 4 }}>
        <Plinth size={36} lit={offersLit}><Ico3D name={ic(I.sla, 'shield')} size={26} loop="pulse" d={0.5} /></Plinth>
      </Show>
      <Lbl x={TAGX - 24} y={DROP_Y + 9} text={T.discount} align="right" w={80} on={offersOn} delay={700} size={15} />
      <Lbl x={SLAX + 24} y={DROP_Y + 9} text={T.sla} align="left" w={50} on={offersOn} delay={830} size={15} />

      {/* ── the customer's leverage meter ── */}
      <Show on={meterOn} style={{ position: 'absolute', left: MC - 20, top: M_TOP - 50, zIndex: 3 }}>
        <Plinth size={40} lit={hikeLit}><Ico3D name={ic(I.leverage, 'gauge')} size={30} loop="pulse" d={0.4} /></Plinth>
      </Show>
      <Show on={meterOn} style={{ position: 'absolute', left: MC - MTW / 2, top: M_TOP, width: MTW, height: BASE - M_TOP, zIndex: 3 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '14px 14px 4px 4px', background: '#EEF3FF', boxShadow: 'inset 0 0 0 1.5px #CFDCF5' }} />
        <div style={{ position: 'absolute', left: 4, right: 4, bottom: 4, top: 4, transformOrigin: '50% 100%', transform: `scaleY(${hike ? 0.24 : 0.9})`, transition: instant ? 'none' : `transform 860ms ${EASE}` }}>
          <div className={live && meterOn ? 'igpb igpb-sway' : undefined} style={{ position: 'absolute', inset: 0, borderRadius: 10, background: hikeLit ? 'linear-gradient(180deg, #FFB27A 0%, #FF8A3D 100%)' : 'linear-gradient(180deg, #5F8BFF 0%, #2D63FB 100%)', transition: tr('background') }} />
        </div>
      </Show>
      <Lbl x={MC} y={LBL} text={T.leverage} on={meterOn} w={80} />

      {/* ── open standards: a badge under the Portable bar, strapped to the baseline, holding it low ── */}
      {[PC - 44, PC + 44].map((x, k) => (
        <div key={k} aria-hidden style={{ position: 'absolute', left: x - 2, top: BASE + 2, width: 4, height: OY - BASE - 2, borderRadius: 2, background: openLit ? ORANGE : colors.brand, opacity: openOn ? 1 : 0, transformOrigin: '50% 0', transform: openOn ? 'none' : 'scaleY(0.2)', transition: tr('opacity, transform, background'), zIndex: 2 }} />
      ))}
      <Show on={openOn} delay={120} lift={10} style={{ position: 'absolute', left: PC - OW / 2, top: OY, width: OW, height: OH, zIndex: 3 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: 'linear-gradient(180deg, #FFFFFF 0%, #EAF1FF 100%)', boxShadow: litShadow(openLit, 'inset 0 0 0 1.5px #CFDCF5, 0 10px 20px -14px rgba(31,64,140,0.5)'), transition: tr('box-shadow') }} />
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Ico3D name={ic(p.openIcon, 'container')} size={28} loop="bob" />
          {typeof p.openMark === 'string' && <img src={src(p.openMark)} alt="" aria-hidden draggable={false} style={{ width: 26, height: 26, objectFit: 'contain' }} />}
          <span style={{ ...tag(16, openLit ? colors.brand : colors.brandDark), marginLeft: 2 }}>{T.open}</span>
        </div>
      </Show>
      {/* a quiet halo under the badge while it holds the bar */}
      {live && openOn && <span aria-hidden className={loopCls('halo')} style={{ position: 'absolute', left: PC - OW / 2 - 4, top: OY - 4, width: OW + 8, height: OH + 8, borderRadius: 18, background: `radial-gradient(closest-side, ${colors.brand}22, ${colors.brand}00)`, zIndex: 2, ...loopVars(0.4, 3.6) }} />}
    </Frame>
  )
}

export const css = K.css() + LOOP
