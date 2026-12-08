import type { ReactNode } from 'react'
import { colors, fonts } from '@/design/tokens'
import { useInstant } from '@/motion/instant'
import { Ico3D, type Badge, type Ico3DName } from '../icons3d'
import { EASE, Frame, ORANGE, Pair, Plinth, Token, Wire, keyframes, useHeld, type Pt } from '../figkit'
import { Node, useIg, type P } from './common'

/** an icon prop: `i3d:<name>` (the deck validator's form) or a bare name */
const ic = (v: unknown) => String(v ?? '').replace(/^i3d:/, '') as Ico3DName

/**
 * ig-conveyor · ONE OBJECT THROUGH A SEQUENCE (original: a sealed crate on a conveyor belt). The same item, carrying
 * one immutable tag, rides a belt past 2-4 stations and arrives unchanged at each; optional registry above it, a
 * refused side path (the item rebuilt into a different, untagged one), and a rollback (the previous item, its tag an
 * icon only, comes down from the registry into one station).
 *
 * Canvas 566 x 380 (a points frame with pointsW 520). Top: the registry tile (283, 44) with one bus (y 108) dropping
 * to each station's tag spot. Middle: the item (tag pill over a crate) on the belt (y 236..256). Under the belt: the
 * station tiles with their tags; the side path runs between two stations along the station row.
 *
 * Props (the words, icons and marks are the slide's):
 *   item      { icon, tag }               the item and its immutable tag (e.g. package / `app:2.4.0`)
 *   stations  [{ icon, label }] (2-4)     the stations it passes (e.g. laptop Dev, flask Staging, server Production)
 *   registry  { mark, label }             the registry that keeps the tag (a session image, `img:images/…`)
 *   rebuild   { from, to, icon, over }    the refused side path between station `from` and `to`: the item rebuilt
 *                                         into a different one (`icon` with `over` on its corner), dashed, stopped
 *   rollback  { at, tag? }                the previous item comes down from the registry into station `at`; its pill
 *                                         shows a tag icon and the lock, then `tag` (the previous version) if given
 *   base      parts built from the start  parts: 'tag' | 'registry' | 'rebuild' | 'rollback'
 *   adds      parts, one per press; the lit item i (the slide's lit point) lights adds[i]
 * Before its tag is built the item rides bare. Live: the item rides station to station and the belt runs; held
 * frames: the item standing at every station, everything built, nothing lit or moving.
 *
 * First deck: Session 26 Deployment Strategies & Rollback (T21, T21-B).
 */

type Item = { icon: Ico3DName; label?: string; tag?: string; prevTag?: string }
const W = 566
const H = 380
const REG = { x: 283, y: 44 }
const BUS_Y = 108
const PILL_T = 146
const PILL_H = 24
const CRATE_Y = 204
const CRATE = 56
const BELT_T = 236
const BELT_H = 20
const ST_Y = 296
const ST = 44
const GW = 124 // the item group's width (pill + crate)

const xsOf = (n: number) => Array.from({ length: n }, (_, k) => 20 + ((W - 40) * (k + 0.5)) / n)

/* per station count: the registry drops, the item's ride keyframes, flow dots */
const K = keyframes('igconv')
const RIDE: Record<number, string> = {}
const DROPS: Record<number, Pt[][]> = {}
const DROP_RIDES: Record<number, string[]> = {}
const KF: string[] = []
for (const n of [2, 3, 4]) {
  const xs = xsOf(n)
  DROPS[n] = xs.map((x) => (Math.abs(x - REG.x) < 1 ? [[REG.x, REG.y + 50], [x, PILL_T]] : [[REG.x, REG.y + 50], [REG.x, BUS_Y], [x, BUS_Y], [x, PILL_T]]))
  DROP_RIDES[n] = DROPS[n].map((pts, k) => K.ride(`d${n}${k}`, pts, 0.2 + k * 0.5, 1.4 + k * 0.5, 3.4))
  /* the ride: hold at each station, glide between; the last fade and the first fade-in take under 0.3 s together */
  const per = 2.4 * n
  const seg = 100 / n
  const fr: string[] = [`0% { transform: translateX(${xs[0] - GW / 2}px); opacity: 0 }`, `2% { opacity: 1 }`]
  xs.forEach((x, k) => {
    const a = k * seg
    if (k > 0) fr.push(`${(a + seg * 0.42).toFixed(2)}% { transform: translateX(${x - GW / 2}px) }`)
    fr.push(`${(a + seg * (k === 0 ? 0.55 : 0.97)).toFixed(2)}% { transform: translateX(${x - GW / 2}px) }`)
  })
  fr.push(`97% { opacity: 1 }`, `99% { transform: translateX(${xs[n - 1] - GW / 2}px); opacity: 0 }`, `100% { transform: translateX(${xs[n - 1] - GW / 2}px); opacity: 0 }`)
  RIDE[n] = `igconv-ride${n}`
  KF.push(`@keyframes ${RIDE[n]} { ${fr.join(' ')} }\n.${RIDE[n]} { animation: ${RIDE[n]} ${per}s cubic-bezier(0.45,0,0.55,1) infinite; }`)
}
KF.push(`@keyframes igconv-belt { from { transform: translateX(0) } to { transform: translateX(-20px) } }\n.igconv-belt { animation: igconv-belt 0.9s linear infinite; }`)
/* the refused side path's dot (S26: Staging → Production on 3 stations) */
const sideOf = (n: number, from: number, to: number) => {
  const xs = xsOf(n)
  const a = xs[from] + ST / 2
  const b = xs[to] - ST / 2
  const mid = (a + b) / 2 - 8
  return { a, b, mid }
}
const SIDE_RIDE: Record<string, string> = {}
for (const n of [2, 3, 4]) for (let f = 0; f < n - 1; f++) {
  const { a, mid } = sideOf(n, f, f + 1)
  SIDE_RIDE[`${n}${f}`] = K.ride(`r${n}${f}`, [[a, ST_Y], [mid - 20, ST_Y]], 0.2, 1.0, 2.8)
}

function TagPill({ text, lit, icon }: { text?: string; lit: boolean; icon?: boolean }) {
  const instant = useInstant()
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: PILL_H, padding: '0 10px', borderRadius: 12, background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF3FF 100%)', boxShadow: lit ? `inset 0 0 0 2.5px ${ORANGE}, 0 8px 18px -10px rgba(255,138,61,0.7)` : 'inset 0 0 0 1.5px #C5D5F5, 0 6px 14px -10px rgba(31,64,140,0.5)', transition: instant ? 'none' : `box-shadow 420ms ${EASE}`, whiteSpace: 'nowrap' }}>
      <Ico3D name={icon ? 'tag' : 'lock'} size={16} loop="none" />
      {icon && <Ico3D name="lock" size={16} loop="none" />}
      {text && <span style={{ fontFamily: fonts.mono, fontVariantLigatures: 'none', fontSize: 13, fontWeight: 600, color: colors.brandDark }}>{text}</span>}
    </span>
  )
}

/** the item: its tag pill over the crate, a group GW wide whose top-left is (0, PILL_T) */
function ItemGroup({ item, tagOn, lit, prev = false }: { item: Item; tagOn: boolean; lit: boolean; prev?: boolean }) {
  const instant = useInstant()
  const badge: Badge | undefined = prev ? 'clock' : undefined
  return (
    <div style={{ position: 'relative', width: GW, height: CRATE_Y + CRATE / 2 - PILL_T }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: GW, display: 'flex', justifyContent: 'center', opacity: tagOn ? 1 : 0, transition: instant ? 'none' : `opacity 520ms ${EASE}` }}>
        <TagPill text={prev ? item.prevTag : item.tag} icon={prev} lit={lit} />
      </div>
      <div style={{ position: 'absolute', left: (GW - CRATE) / 2, top: CRATE_Y - CRATE / 2 - PILL_T, width: CRATE, height: CRATE, display: 'grid', placeItems: 'center' }}>
        <Ico3D name={ic(item.icon)} size={CRATE} loop="bob" t={2.8} badge={badge} />
      </div>
    </div>
  )
}

export function Conveyor(p: P) {
  const { lit, step } = useIg(p)
  const held = useHeld()
  const instant = useInstant()
  const item = (p.item ?? { icon: 'package', tag: '' }) as Item
  const stations = ((p.stations ?? []) as Item[]).slice(0, 4)
  const registry = p.registry as { mark: string; label: string } | undefined
  const rebuild = p.rebuild as { from: number; to: number; icon: Ico3DName; over: Ico3DName } | undefined
  const rollback = p.rollback as { at: number; tag?: string } | undefined
  const base = (p.base ?? []) as string[]
  const adds = (p.adds ?? []) as string[]
  const n = Math.max(2, stations.length)
  const xs = xsOf(n)
  const on = (part: string) => base.includes(part) || (adds.indexOf(part) >= 0 && step >= adds.indexOf(part) + 1)
  const isLit = (part: string) => adds.indexOf(part) >= 0 && adds.indexOf(part) === lit
  const back = !!rollback && on('rollback')
  const staticItems = held || back

  return (
    <Frame w={W} h={H}>
      {/* the registry and its drops onto each station's tag spot */}
      {registry && (
        <>
          <Node x={REG.x} y={REG.y} mark={registry.mark} label={registry.label} size={48} w={140} on={on('registry')} lit={isLit('registry')} />
          {DROPS[n].map((pts, k) => <Wire key={k} pts={pts} on={on('registry')} lit={isLit('registry')} delay={300 + k * 130} />)}
          {!held && on('registry') && DROP_RIDES[n].map((c, k) => <Token key={k} cls={c} size={9} tone={isLit('registry') ? ORANGE : colors.brand} />)}
        </>
      )}

      {/* the belt */}
      <div style={{ position: 'absolute', left: 20, top: BELT_T, width: W - 40, height: BELT_H, borderRadius: 10, overflow: 'hidden', background: 'linear-gradient(180deg, #E3EBFB 0%, #BCCDF0 100%)', boxShadow: 'inset 0 0 0 1.5px #C5D5F5, 0 10px 18px -12px rgba(31,64,140,0.55)', zIndex: 2 }}>
        <div className={held ? undefined : 'igconv-belt'} style={{ position: 'absolute', left: 0, top: 3, width: W, height: BELT_H - 6, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0) 0 16px, rgba(255,255,255,0.75) 16px 19px, rgba(255,255,255,0) 19px 20px)' }} />
      </div>

      {/* the stations under the belt */}
      {stations.map((s, k) => <Node key={s.label} x={xs[k]} y={ST_Y} icon={ic(s.icon)} label={s.label} size={ST} w={100} d={k * 0.5} z={4} />)}

      {/* the item: riding live, standing at every station on held frames or once rolled back */}
      {!staticItems && (
        <div className={RIDE[n]} style={{ position: 'absolute', left: 0, top: PILL_T, zIndex: 4, opacity: 0 }}>
          <ItemGroup item={item} tagOn={on('tag')} lit={isLit('tag')} />
        </div>
      )}
      {staticItems && xs.map((x, k) => {
        const prev = back && rollback?.at === k
        return (
          <div key={k} style={{ position: 'absolute', left: x - GW / 2, top: PILL_T, zIndex: 4 }}>
            {prev ? <Descend><ItemGroup item={{ ...item, prevTag: rollback?.tag }} tagOn prev lit={isLit('rollback')} /></Descend> : <ItemGroup item={item} tagOn={on('tag')} lit={isLit('tag')} />}
          </div>
        )
      })}

      {/* the refused side path: rebuilt into a different item, stopped before the next station */}
      {rebuild && (() => {
        const { a, b, mid } = sideOf(n, rebuild.from, rebuild.to)
        const show = on('rebuild')
        const l = isLit('rebuild')
        return (
          <>
            <Wire pts={[[a, ST_Y], [mid - 20, ST_Y]]} on={show} dash="5 5" head={0} lit={l} color={colors.brandDark} />
            <Wire pts={[[mid + 20, ST_Y], [b, ST_Y]]} on={show} dash="5 5" head={8} lit={l} color={colors.brandDark} delay={200} />
            <div style={{ position: 'absolute', left: mid - 20, top: ST_Y - 20, width: 40, height: 40, zIndex: 5, opacity: show ? 1 : 0, transition: instant ? 'none' : `opacity 520ms ${EASE}` }}>
              <Plinth size={40} lit={l}><Pair main={ic(rebuild.icon)} over={ic(rebuild.over)} size={26} k={0.55} /></Plinth>
            </div>
            <div style={{ position: 'absolute', left: (mid + 20 + b) / 2 - 11, top: ST_Y - 11, width: 22, height: 22, zIndex: 6, opacity: show ? 1 : 0, transition: instant ? 'none' : `opacity 520ms ${EASE} 400ms` }}>
              <Ico3D name="stop" size={22} loop="pulse" />
            </div>
            {!held && show && <Token cls={SIDE_RIDE[`${n}${rebuild.from}`]} size={8} tone={l ? ORANGE : colors.brandDark} />}
          </>
        )
      })()}
    </Frame>
  )
}

/** the previous item comes down from the registry once, then stands */
function Descend({ children }: { children: ReactNode }) {
  const instant = useInstant()
  const held = useHeld()
  return (
    <div style={{ animation: instant || held ? 'none' : `igconv-down 900ms ${EASE} both` }}>{children}</div>
  )
}
KF.push(`@keyframes igconv-down { from { transform: translateY(-46px); opacity: 0 } to { transform: none; opacity: 1 } }`)

export const css = K.css() + '\n' + KF.join('\n')
